# REM Cockpit — Lease Intelligence Engine (P0)

A trusted work cockpit for a commercial Real Estate Manager. One engine turns a messy chain of
scanned leases + handwritten amendments into a single, **source-cited "current truth"** record,
and three features sit on top of it. Demo tenant: **Grüne Erde @ Breite Straße 2, Stuttgart**.

## What's here

```
momeni_docs/                 # source PDFs (base Mietvertrag + NT01–NT05 + Anlage)
pipeline/                    # offline Lease Intelligence Engine (Python + Claude vision)
  rasterize.py  extract.py  resolve.py  run.py  docs_config.py
web/                         # Next.js app (the cockpit)
  data/records/grune_erde.json   # ← the single source of truth (hand-verified)
  data/manifest.json             # portfolio + mock tenants + data-quirks
  data/emails/elevator.json      # sample email for the agent
  public/pages/<id>/p##.png      # rasterized pages (clickable citations)
  public/docs/<id>.pdf           # cleaned PDFs (open-document)
```

## Features
- **F1 — Leases & Renewals** (`/`): portfolio ranked by *next actionable date* (option/notice/review),
  not lease-end. Grüne Erde is real & clickable; other tenants are mock data.
- **F4 — Cockpit to-dos** (`/`): upcoming lease actions + inbox, deep-linking into F2/F3.
- **F2 — Dossier** (`/leases/grune_erde`): resolved current terms, each with a clickable source
  citation (opens the exact page image); an "AI caught" panel for the struck elevator/antenna costs;
  a chat panel to ask questions against the verified JSON; underlying PDFs openable.
- **F3 — Email agent** (`/email/elevator`): a watchable agentic flow (read → identify → query record
  → responsible party + citation → draft) with an editable reply and a `mailto:` send.

## Run

### 1. Engine (offline, once)
```bash
brew install poppler                 # pdftoppm / pdfinfo
pip install -r pipeline/requirements.txt
cd pipeline && python run.py         # rasterize + resolve (skips paid vision)
# python run.py --extract            # also run Claude vision extraction (needs ANTHROPIC_API_KEY)
```
The app reads the hand-verified `web/data/records/grune_erde.json`. `resolve.py` writes
`grune_erde.generated.json` for comparison — diff it, then promote any corrections.

### 2. App
```bash
cd web && npm install && npm run dev      # http://localhost:3000
```

### LLM key (optional)
F2 chat and the F3 agent use Claude. Set `ANTHROPIC_API_KEY` (and optionally `ANTHROPIC_MODEL`)
to enable live tool-use. **Without a key the app still works**: F3 runs a scripted-but-realistic
agent trace and F2 chat falls back to a keyword lookup — so the demo never breaks on stage.

## Key data quirks the engine handles (verified against the scans)
- **NT05 filename year is wrong** (says 2021 — signed 31.07.2023). Use the in-document date.
- NT05 has a **byte-identical duplicate** (`..._signed`) → de-duplicated.
- Only **NT01–NT05** exist (no NT06). The "Geländer" file is contractually **Anlage NV5.1 to NT05**.
- Term end **30.06.2028** comes from **NT02**, not the base lease's 2009 → chain resolution is essential.
- Current rent is the **€17.800** staffel step (NT02), not NT04's €16.200 (the step at its 2019 signing).
- **Demo-critical:** elevator + antenna operating-cost lines (MV §3.2) are **handwritten strikethroughs** —
  plain OCR would read them as valid; the engine catches them and the dossier cites them.
