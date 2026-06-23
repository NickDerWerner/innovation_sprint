# Product Requirements — Real Estate Manager Cockpit (MVP)
### MOMENI × UnternehmerTUM Hackathon · working title: *REM Cockpit*

## 1. Goal & core bet

Build a **trusted work cockpit (not a chatbot)** for a commercial Real Estate Manager: one dashboard that surfaces what needs attention and answers lease questions reliably, **with sources**.

The core bet: a single capability powers two high-value features. That capability is a **Lease Intelligence Engine** that turns a messy chain of scanned leases + handwritten amendments into a structured, source-cited "current truth" record. On top of it sit (a) a lease-renewal overview and (b) email responsibility-routing. **One engine, two payoffs.**

Demo target: property **Breite Straße 2**, tenant **Grüne Erde** (base Mietvertrag 2003 + NT01–NT06).

---

## 2. Scope

| In scope — MVP (P0) | Stretch (P1) | Out of scope |
|---|---|---|
| Lease Intelligence Engine | AI-drafted replies (general) | Financials, budgets, costs, reporting |
| Lease & Renewal Overview | Multi-asset / colleague-cover view | Letting strategy & market intelligence |
| Per-Lease Dossier | More tenants beyond Grüne Erde | Live Outlook / SharePoint sync |
| Email Responsibility-Routing (agentic) | | Auth, security, multi-user permissions |
| To-Do Home / Cockpit | | Full 9 GB ingestion; mobile; pixel-perfect UI |

**Build order:** the engine first (everything depends on it), then the dossier, then the overview + home, then the agentic email flow.

---

## 3. Core capability — Lease Intelligence Engine *(P0, build first)*

**Job:** ingest one tenant's document chain → produce a single resolved, cited lease record.

**Inputs:** base Mietvertrag + all Nachträge (NT01…NTn) as scanned PDFs (20+ MB), plus relevant Anlagen (floor plans).

**Processing steps:**
1. **Identify each document** — classify as lease vs. amendment; extract its NT number and the **in-document date**. Do *not* trust file metadata / SharePoint "Geändert" (it's the scan date, not the document date).
2. **Order the chain** by NT number + document date.
3. **Vision extraction** — read each doc with a vision-capable model (Claude). Must catch **handwritten strikethroughs and margin edits**, not just printed text — plain OCR reads struck text as valid and returns the wrong answer.
4. **Clause tagging** — tag clauses by topic: term/Mietzeit, rent/Miete, service charges/Betriebskosten, maintenance & repair responsibility/Instandhaltung, options & termination/Optionen & Kündigung.
5. **Chain resolution** — for each topic, the governing text = the latest document that addresses it (a Nachtrag overrides the lease; a later NT overrides an earlier one). Intra-document edits (strikethroughs) modify the base lease. This is literally what the contracts state ("alle übrigen Bestimmungen bleiben unverändert").
6. **Emit the resolved record** with a **source pointer (document + clause/page) on every field.**

**Output schema (resolved lease record):**
```json
{
  "tenant": "Grüne Erde Wohnstudio GmbH",
  "property": "Breite Straße 2, Stuttgart",
  "landlord": "Hallesche KV (vertr. Alte Leipziger)",
  "base_lease_date": "2003-09-04",
  "documents": [
    { "id": "MV",   "type": "lease",     "date": "2003-09-04", "file": "..." },
    { "id": "NT01", "type": "amendment", "date": "2008-12-09", "file": "..." }
  ],
  "term":                 { "value": "...", "source": { "doc": "NT0x", "clause": "§..", "page": 0 } },
  "next_actionable_date": { "date": "YYYY-MM-DD", "kind": "option_deadline|notice|rent_review", "source": {} },
  "rent":                 { "base": "...", "source": {} },
  "betriebskosten":       { "included": ["..."], "excluded": ["Aufzug", "Antenne/Kabel"], "source": {} },
  "responsibilities": [
    { "topic": "storage Instandsetzung",  "party": "tenant",          "source": { "doc": "NT01", "clause": "§III" } },
    { "topic": "elevator operating cost", "party": "landlord",        "source": { "doc": "MV", "note": "struck at signing" } },
    { "topic": "general Instandhaltung",  "party": "...",             "source": {} }
  ]
}
```

**Acceptance criteria:**
- For Grüne Erde the engine returns the correct term & next actionable date, the Betriebskosten list with the struck elevator/antenna lines removed, and at least the storage Instandsetzung responsibility — each with a working source link.
- A reviewer can click any field and see the exact document/clause it came from.

**Build note:** precompute this **offline as a one-time batch run**; persist records as JSON. The live app reads the JSON — it never re-runs extraction at request time. (Accuracy of the *shown* record matters more than full automation; hand-correct the Grüne Erde record if extraction is imperfect.)

---

## 4. Features

### F1 — Lease & Renewal Overview *(P0)*
The entry view. Leases ranked by **next actionable date** (notice window / option deadline / rent review) — not lease-end. Each row: tenant, property, next actionable date + what it is, days remaining, status. Flag items ~12 months out (the manager checks roughly a year ahead).
*Acceptance:* Grüne Erde appears with the correct next actionable date and links into its dossier.

### F2 — Per-Lease Dossier *(P0)*
Click a lease → one screen showing the **resolved current terms** (term, rent, Betriebskosten, responsibilities), each **with its source citation**, plus the underlying documents (MV + NTs) openable. This is the trust moment — it shows the AI's work.
*Acceptance:* resolved terms display with sources; the struck elevator cost is visibly reflected; documents open.

### F3 — Email Responsibility-Routing *(P0 — the wow moment, agentic)*
An incoming email (a "something's broken" / cost question) triggers an **agentic flow the viewer can watch**:
`read email → identify property + tenant + issue type → query the resolved record → return responsible party + citation → draft a reply`.
Show the steps visibly so it's clearly *doing something*, but each step queries the precomputed record — keep heavy work out of the live path. Pick an issue whose responsibility the chain states **unambiguously** (e.g., elevator *operating cost* → not the tenant, struck at signing). Distinguish operating-cost vs. repair so the answer is defensible.
*Acceptance:* from a sample email the flow outputs the correct responsible party with a source link and a draft reply.

### F4 — To-Do Home / Cockpit *(P0)*
The Monday-morning landing view that ties it together: prioritized to-dos from (a) upcoming lease actions and (b) incoming emails needing a decision. Keep it simple — a prioritized list with deep-links into F1/F2/F3.
*Acceptance:* home shows the Grüne Erde renewal item and the incoming-email item, each deep-linking to the right view.

### F5 — Multi-asset / colleague-cover access *(P1)*
Switch between assets / "view a colleague's portfolio" — supports the key-person-on-vacation story. MVP: a simple asset/owner switcher, no real auth.

### F6 — AI-drafted replies *(P1)*
Generalize the F3 draft into a reusable "draft a reply from the lease + thread" action on any email.

### F7 — Renewal decision support *(P2 / stretch)*
On a renewal item, a panel of decision inputs (current vs. market rent, remaining term, payment history, vacancy risk). **Decision support, not a recommendation** — the manager decides. Needs external/market data the sandbox lacks → the most demo-risky piece; build only if everything else is solid.

---

## 5. Architecture *(suggested, not prescriptive)*

- **Pipeline (offline):** Python; Claude API (vision) for extraction; outputs JSON records + a manifest. Run once on the Grüne Erde folder.
- **Store:** JSON files (records) + the original PDFs served for the dossier viewer. No database needed for the MVP.
- **App:** lightweight web frontend (React/Next, or Streamlit if you want speed over polish) reading the JSON.
- **Agent (F3):** Claude with tool use — tools = `{ lookup_resolved_record, find_clause, draft_reply }`; render the tool-call trace as the visible "agentic" steps.
- **Email source:** one fixed sample email (or 2–3) for the demo; no live Outlook integration.

---

## 6. Demo script the build must support

1. Open the cockpit → to-do list shows a Grüne Erde lease action (next actionable date) + a new email.
2. Click the lease → dossier shows resolved terms + sources; point out the **struck elevator cost the AI caught**.
3. Open the email ("…elevator…") → watch the agent identify tenant/issue, query the record, answer "landlord's cost — here's the clause," draft the reply.
4. One line on the cover-for-a-colleague angle (F5) if built.

---

## 7. Risks & mitigations

- **Vision extraction misses or oversteps on bad scans** → citations let a human verify in one click; hand-curate the Grüne Erde record if needed.
- **Scope creep** → P0 is the engine + four features; everything else only if P0 is demo-solid.
- **Legal misread (cost vs. repair)** → only demo clauses the chain states unambiguously, with the source on screen.
- **External data for F7** → treat as stretch; never gate the demo on it.
- **Confidential real data** → if the pitch is public, mask tenant/owner names in the demo.
