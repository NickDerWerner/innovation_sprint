"""Orchestrate the offline pipeline. Run once on the Grüne Erde folder.

    python run.py                # rasterize + resolve (skips the paid vision step)
    python run.py --extract      # rasterize + extract (Claude vision) + resolve

The app reads the hand-verified web/data/records/grune_erde.json. The vision
extract step is gated behind --extract because it costs API tokens and the demo
record is hand-verified; resolve writes grune_erde.generated.json for comparison.
"""
from __future__ import annotations
import sys

import docs_config as cfg
import rasterize
import resolve as resolve_mod


def main():
    do_extract = "--extract" in sys.argv
    cfg.ensure_dirs()

    print("== Step 0: rasterize ==")
    rasterize.main()

    if do_extract:
        print("\n== Step 1: vision extract (Claude) ==")
        import extract
        extract.main([])
    else:
        print("\n== Step 1: vision extract SKIPPED (pass --extract to run it) ==")

    print("\n== Step 2: resolve chain ==")
    resolve_mod.main()

    print("\nDone. Start the app: cd web && npm run dev")


if __name__ == "__main__":
    main()
