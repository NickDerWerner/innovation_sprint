"""Step 2 — chain resolution.

Reads web/data/raw/*.json and produces a resolved "current truth" record:
order the chain by NT number + in-document date; for each topic the governing
clause = the latest document that addresses it; intra-document strikethroughs
modify the base. Honors 'alle übrigen Bestimmungen bleiben unverändert'.

Writes web/data/records/grune_erde.generated.json. The app reads the
hand-VERIFIED grune_erde.json — diff the two to validate the engine, then
promote corrections into the verified file.
"""
from __future__ import annotations
import glob
import json
import os

import docs_config as cfg

# Topics surfaced in the dossier, in display order.
RESOLVED_TOPICS = [
    "term_mietzeit", "rent_miete", "betriebskosten",
    "instandhaltung_repair", "options_termination",
    "security_deposit_kaution", "indexation_wertsicherung", "baukostenzuschuss",
]


def _load_raw() -> list[dict]:
    raws = []
    for doc in cfg.DOCS:
        path = os.path.join(cfg.RAW_DIR, f"{doc['id']}.json")
        if os.path.exists(path):
            with open(path, encoding="utf-8") as f:
                raws.append({**json.load(f), "_id": doc["id"], "_nt": doc["nt"],
                             "_date": doc["date"], "_title": doc["title"]})
    return raws


def _chain_order(raws: list[dict]) -> list[dict]:
    # NT -1 (lease) first, then by NT number, tie-break by in-document date.
    return sorted(raws, key=lambda r: ((r["_nt"] if r["_nt"] is not None else 999), r["_date"]))


def _latest_for_topic(ordered: list[dict], topic: str):
    """Return (clause, doc) from the latest document that addresses `topic`."""
    hit = None
    for r in ordered:  # ascending -> last match wins
        for c in r.get("clauses", []):
            if c.get("topic") == topic:
                hit = (c, r)
    return hit


def _source(doc_id: str, clause: dict | None, note: str = "") -> dict:
    page = clause.get("page") if clause else None
    src = {"doc": doc_id, "clause": clause.get("clause_ref") if clause else None,
           "page": page}
    if page:
        src["image"] = f"/pages/{doc_id}/p{int(page):02d}.png"
    if note:
        src["note"] = note
    return src


def resolve(raws: list[dict]) -> dict:
    ordered = _chain_order(raws)
    by_id = {r["_id"]: r for r in ordered}

    record = {
        "tenant": (by_id.get("nt05") or by_id.get("mv") or {}).get("parties", {}).get("tenant"),
        "landlord_current": (ordered[-1].get("parties", {}) if ordered else {}).get("landlord"),
        "property": (by_id.get("nt04") or by_id.get("mv") or {}).get("property"),
        "base_lease_date": by_id.get("mv", {}).get("in_document_date"),
        "documents": [
            {"id": r["_id"], "type": r.get("doc_type"), "date": r["_date"],
             "title": r["_title"], "file": f"/docs/{r['_id']}.pdf"}
            for r in ordered
        ],
        "resolved": {},
        "strikethroughs": [],
        "actionable_dates": [],
    }

    for topic in RESOLVED_TOPICS:
        hit = _latest_for_topic(ordered, topic)
        if hit:
            clause, r = hit
            record["resolved"][topic] = {
                "value": clause.get("summary"),
                "excerpt": clause.get("governing_excerpt"),
                "source": _source(r["_id"], clause),
            }

    for r in ordered:
        for s in r.get("handwritten_or_struck", []):
            record["strikethroughs"].append({**s, "doc": r["_id"],
                                             "image": f"/pages/{r['_id']}/p{int(s['page']):02d}.png"})
        for d in r.get("actionable_dates", []):
            record["actionable_dates"].append({**d, "doc": r["_id"]})

    return record


def main():
    cfg.ensure_dirs()
    raws = _load_raw()
    if not raws:
        print("No raw extractions found. Run extract.py first.")
        return
    record = resolve(raws)
    out = os.path.join(cfg.RECORDS_DIR, "grune_erde.generated.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(record, f, ensure_ascii=False, indent=2)
    print(f"Resolved {len(raws)} docs -> {out}")
    print("Chain order:", " -> ".join(r["_id"] for r in _chain_order(raws)))
    print("Next: diff against the hand-verified records/grune_erde.json before the demo.")


if __name__ == "__main__":
    main()
