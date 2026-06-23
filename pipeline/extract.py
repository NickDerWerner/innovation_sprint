"""Step 1 — per-document vision extraction with Claude.

Sends each document's rasterized page PNGs to a vision-capable Claude model and
forces a structured result via tool use. Writes web/data/raw/<id>.json.

The prompt stresses handwritten strikethroughs/margin edits — plain OCR reads
struck text as valid and returns the wrong answer (the elevator-cost trap).

Usage:
    export ANTHROPIC_API_KEY=...
    python extract.py                # all docs
    python extract.py mv nt01        # subset by id
Run rasterize.py first.
"""
from __future__ import annotations
import base64
import json
import os
import sys

import docs_config as cfg

MODEL = "claude-opus-4-8"  # vision accuracy matters most here
MAX_TOKENS = 8000

DOC_SCHEMA = {
    "type": "object",
    "required": ["doc_id", "doc_type", "in_document_date", "date_evidence",
                 "parties", "property", "clauses", "handwritten_or_struck",
                 "actionable_dates", "supersedes_language", "confidence"],
    "properties": {
        "doc_id": {"type": "string"},
        "doc_type": {"type": "string", "enum": ["lease", "amendment", "anlage", "other"]},
        "nt_number": {"type": ["integer", "null"]},
        "in_document_date": {"type": "string",
            "description": "Date written INSIDE the doc (latest signature). NOT the file/scan date."},
        "date_evidence": {"type": "string", "description": "page + exact text where the date was found"},
        "parties": {"type": "object", "properties": {
            "tenant": {"type": "string"}, "landlord": {"type": "string"},
            "guarantor": {"type": "string"}}},
        "property": {"type": "string"},
        "topics_addressed": {"type": "array", "items": {"type": "string", "enum": cfg.TOPICS}},
        "clauses": {"type": "array", "items": {"type": "object",
            "required": ["topic", "clause_ref", "page", "summary", "governing_excerpt"],
            "properties": {
                "topic": {"type": "string"}, "clause_ref": {"type": "string"},
                "page": {"type": "integer"}, "summary": {"type": "string"},
                "governing_excerpt": {"type": "string"}}}},
        "handwritten_or_struck": {"type": "array",
            "description": "EVERY strikethrough/margin note/initialed edit.",
            "items": {"type": "object", "required": ["page", "description", "effect"],
                "properties": {"page": {"type": "integer"},
                    "description": {"type": "string"}, "effect": {"type": "string"}}}},
        "actionable_dates": {"type": "array", "items": {"type": "object",
            "required": ["date_or_rule", "kind", "description", "source_page"],
            "properties": {
                "date_or_rule": {"type": "string"},
                "kind": {"type": "string", "enum": ["term_end", "option_deadline",
                    "notice_window", "rent_review", "indexation", "other"]},
                "description": {"type": "string"}, "source_page": {"type": "integer"}}}},
        "supersedes_language": {"type": "string"},
        "notable_or_ambiguous": {"type": "array", "items": {"type": "string"}},
        "confidence": {"type": "string", "enum": ["high", "medium", "low"]},
    },
}

PROMPT = """You are a German commercial real-estate lease analyst doing VISION extraction \
(not plain OCR) of one scanned document, provided as page images in order.

This is document id "{doc_id}" — likely: {hint}.

Extract a structured "current truth" view:
1. Identify it: lease vs amendment vs anlage; its Nachtrag number; and the date WRITTEN INSIDE \
the document (latest signature) — never a file/scan date. Quote where you found it.
2. Parties (Mieter/tenant, Vermieter/landlord, Bürge/guarantor), property (which units, m²).
3. Clauses by topic ({topics}). Give §, page, a short summary, and a SHORT verbatim German excerpt.
4. CRITICAL: find every handwritten mark, margin note, initialed edit, and especially \
STRIKETHROUGHS (Streichungen). Plain OCR treats struck text as valid and gives the wrong answer. \
Look hard for any struck operating-cost line (e.g. Aufzug/elevator, Antenne/Kabel).
5. Any actionable dates: term end, option deadlines, notice windows, rent reviews, indexation.
6. Any "supersedes" language (e.g. 'alle übrigen Bestimmungen bleiben unverändert').

Be precise and conservative; if something is illegible, say so. Emit via the emit_extraction tool."""


def _image_blocks(doc_id: str):
    import glob
    pngs = sorted(glob.glob(os.path.join(cfg.pages_dir_for(doc_id), "p*.png")))
    if not pngs:
        raise FileNotFoundError(f"No page images for {doc_id}; run rasterize.py first.")
    blocks = []
    for p in pngs:
        with open(p, "rb") as f:
            b64 = base64.standard_b64encode(f.read()).decode()
        blocks.append({"type": "image",
                       "source": {"type": "base64", "media_type": "image/png", "data": b64}})
    return blocks


def extract_doc(client, doc) -> dict:
    hint = f'{doc["title"]} ({doc["type"]})'
    text = PROMPT.format(doc_id=doc["id"], hint=hint, topics=", ".join(cfg.TOPICS))
    content = [{"type": "text", "text": text}] + _image_blocks(doc["id"])
    msg = client.messages.create(
        model=MODEL, max_tokens=MAX_TOKENS,
        tools=[{"name": "emit_extraction",
                "description": "Return the structured lease extraction.",
                "input_schema": DOC_SCHEMA}],
        tool_choice={"type": "tool", "name": "emit_extraction"},
        messages=[{"role": "user", "content": content}],
    )
    for block in msg.content:
        if block.type == "tool_use":
            data = dict(block.input)
            data["doc_id"] = doc["id"]
            return data
    raise RuntimeError(f"No tool_use returned for {doc['id']}")


def main(ids: list[str]):
    import anthropic
    cfg.ensure_dirs()
    client = anthropic.Anthropic()
    docs = [cfg.doc_by_id(i) for i in ids] if ids else cfg.DOCS
    for doc in docs:
        print(f"Extracting {doc['id']} ...", flush=True)
        data = extract_doc(client, doc)
        out = os.path.join(cfg.RAW_DIR, f"{doc['id']}.json")
        with open(out, "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
        print(f"  -> {out}  (confidence={data.get('confidence')})")


if __name__ == "__main__":
    main(sys.argv[1:])
