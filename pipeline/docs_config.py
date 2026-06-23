"""Canonical document registry + paths for the Lease Intelligence Engine.

One place that knows: which source PDF maps to which clean id, the *real*
in-document date (NOT the filename date), and where pipeline outputs go.
Everything the web app consumes lives under web/ so Next.js can import it.
"""
from __future__ import annotations
import os

REPO_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOMENI_DIR = os.path.join(REPO_ROOT, "momeni_docs")

WEB_DIR = os.path.join(REPO_ROOT, "web")
DATA_DIR = os.path.join(WEB_DIR, "data")
RAW_DIR = os.path.join(DATA_DIR, "raw")
RECORDS_DIR = os.path.join(DATA_DIR, "records")
EMAILS_DIR = os.path.join(DATA_DIR, "emails")
PUBLIC_DIR = os.path.join(WEB_DIR, "public")
PAGES_DIR = os.path.join(PUBLIC_DIR, "pages")
DOCS_PDF_DIR = os.path.join(PUBLIC_DIR, "docs")

# The Grüne Erde @ Breite Straße 2 chain. `date` is the VERIFIED in-document
# (latest signature) date, deliberately divorced from the filename/scan date.
# `source` is None for a known duplicate we intentionally skip (dedup).
DOCS = [
    {"id": "mv",            "nt": -1, "type": "lease",     "date": "2003-09-04",
     "source": "10.2.2.2 Mietvertrag Grüne Erde Wohnstudio GmbH.pdf",
     "title": "Mietvertrag (base lease)"},
    {"id": "nt01",          "nt": 1,  "type": "amendment", "date": "2008-12-09",
     "source": "10.2.2.3 NT01 zum MV Grüne Erde Wohnstudio GmbH.pdf",
     "title": "Nachtrag Nr. 1"},
    {"id": "nt02",          "nt": 2,  "type": "amendment", "date": "2016-07-04",
     "source": "10.2.2.6 NT02 zum MV Grüne Erde Wohnstudio GmbH.pdf",
     "title": "Nachtrag Nr. 2"},
    {"id": "nt03",          "nt": 3,  "type": "amendment", "date": "2018-02-13",
     "source": "10.2.2.7 NT03 zum MV Grüne Erde Wohnstudio GmbH.pdf",
     "title": "Nachtrag Nr. 3"},
    {"id": "nt04",          "nt": 4,  "type": "amendment", "date": "2019-09-11",
     "source": "20190916 BS2 - Grüne Erde - NT4.pdf",
     "title": "Nachtrag Nr. 4"},
    {"id": "nt05",          "nt": 5,  "type": "amendment", "date": "2023-07-31",
     "source": "20210731 BS2 - Grüne Erde - NT5.pdf",
     "title": "Nachtrag Nr. 5",
     "note": "Filename year (2021) is WRONG; signed 2023-07-31. "
             "Byte-identical duplicate '230731 BS2_Grüne Erde_NT5_signed.pdf' skipped."},
    {"id": "anl_gelaender", "nt": None, "type": "anlage",  "date": "2020-05-28",
     "source": "200528_BS2_Grüne Erde - Umbaugenehmigung Geländer.pdf",
     "title": "Anlage NV5.1 — Umbaugenehmigung Geländer",
     "note": "Standalone file, but contractually an annex to NT05."},
]

# Topics we tag clauses by, mirroring the PRD.
TOPICS = [
    "term_mietzeit", "rent_miete", "betriebskosten", "instandhaltung_repair",
    "options_termination", "security_deposit_kaution", "usage_nutzung",
    "area_flaeche", "indexation_wertsicherung", "baukostenzuschuss", "other",
]


def doc_by_id(doc_id: str):
    for d in DOCS:
        if d["id"] == doc_id:
            return d
    raise KeyError(doc_id)


def ensure_dirs():
    for d in (RAW_DIR, RECORDS_DIR, EMAILS_DIR, PAGES_DIR, DOCS_PDF_DIR):
        os.makedirs(d, exist_ok=True)


def source_path(doc) -> str:
    return os.path.join(MOMENI_DIR, doc["source"])


def pages_dir_for(doc_id: str) -> str:
    return os.path.join(PAGES_DIR, doc_id)
