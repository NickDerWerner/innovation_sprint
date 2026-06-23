"use client";
import { useState } from "react";
import type { Source } from "@/lib/types";
import { docLabel } from "@/lib/format";

export default function CitationChip({
  source,
  struck = false,
  prefix = "",
}: {
  source: Source;
  struck?: boolean;
  prefix?: string;
}) {
  const [open, setOpen] = useState(false);
  const parts = [docLabel(source.doc)];
  if (source.clause) parts.push(source.clause);
  if (source.page) parts.push(`S.${source.page}`);
  const label = (prefix ? prefix + " " : "") + parts.join(" · ");

  return (
    <>
      <span
        className={`cite${struck ? " struck" : ""}`}
        onClick={() => source.image && setOpen(true)}
        title={source.image ? "Quelle anzeigen" : "keine Seitenansicht"}
        role="button"
      >
        <span aria-hidden>{struck ? "✎" : "📄"}</span>
        {label}
      </span>
      {open && source.image && (
        <div className="lightbox-backdrop" onClick={() => setOpen(false)}>
          <div className="lightbox" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-bar">
              <div>
                <span className="meta">
                  {docLabel(source.doc)} {source.clause ?? ""} — Seite {source.page}
                </span>
                {source.note && <div className="note">{source.note}</div>}
              </div>
              <button className="icon-btn" onClick={() => setOpen(false)}>
                Schließen ✕
              </button>
            </div>
            <div className="lightbox-body">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={source.image} alt={`${docLabel(source.doc)} Seite ${source.page}`} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
