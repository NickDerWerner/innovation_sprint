"""Step 0 — rasterize each source PDF to page PNGs and copy a cleaned PDF.

Why: direct vision reads of these scanned PDFs were unreliable, and the dossier
needs page images for clickable citations anyway. Output:
  web/public/pages/<id>/p01.png ...   (citations + vision input)
  web/public/docs/<id>.pdf            (cleaned name, for "open document")

Requires poppler's `pdftoppm` + `pdfinfo` on PATH (brew install poppler).
"""
from __future__ import annotations
import glob
import os
import re
import shutil
import subprocess
import sys

import docs_config as cfg

DPI = 170


def _page_count(pdf: str) -> int:
    out = subprocess.run(["pdfinfo", pdf], capture_output=True, text=True, check=True).stdout
    m = re.search(r"^Pages:\s+(\d+)", out, re.MULTILINE)
    return int(m.group(1)) if m else 0


def _normalize_names(out_dir: str) -> int:
    """pdftoppm pads page numbers to the page-count width (p-1 vs p-01).
    Renumber everything to a stable p{NN:02d}.png."""
    raw = glob.glob(os.path.join(out_dir, "p-*.png"))

    def num(path: str) -> int:
        return int(re.search(r"p-(\d+)\.png$", path).group(1))

    for path in sorted(raw, key=num):
        dest = os.path.join(out_dir, f"p{num(path):02d}.png")
        if path != dest:
            os.replace(path, dest)
    return len(raw)


def rasterize_doc(doc) -> int:
    src = cfg.source_path(doc)
    if not os.path.exists(src):
        print(f"  ! missing source: {src}", file=sys.stderr)
        return 0

    out_dir = cfg.pages_dir_for(doc["id"])
    os.makedirs(out_dir, exist_ok=True)
    for old in glob.glob(os.path.join(out_dir, "*.png")):
        os.remove(old)

    subprocess.run(
        ["pdftoppm", "-png", "-r", str(DPI), src, os.path.join(out_dir, "p")],
        check=True,
    )
    n = _normalize_names(out_dir)

    shutil.copyfile(src, os.path.join(cfg.DOCS_PDF_DIR, f"{doc['id']}.pdf"))
    print(f"  {doc['id']:14s} {n:3d} pages  (expected {_page_count(src)})")
    return n


def main():
    cfg.ensure_dirs()
    print("Rasterizing source PDFs -> web/public/pages, copying PDFs -> web/public/docs")
    total = 0
    for doc in cfg.DOCS:
        total += rasterize_doc(doc)
    print(f"Done. {total} page images across {len(cfg.DOCS)} documents.")


if __name__ == "__main__":
    main()
