import { notFound } from "next/navigation";
import Link from "next/link";
import fs from "fs";
import path from "path";
import { getRecord } from "@/lib/records";
import { formatDate, docLabel } from "@/lib/format";
import DossierTerm from "@/components/DossierTerm";
import CitationChip from "@/components/CitationChip";
import AskPanel from "@/components/AskPanel";
import { daysUntil } from "@/lib/records";

export default function DossierPage({ params }: { params: { id: string } }) {
  const recordPath = path.join(process.cwd(), "data", "records", `${params.id}.json`);
  if (!fs.existsSync(recordPath)) notFound();
  const rec = getRecord(params.id);
  const days = daysUntil(rec.nextActionableDate.date);

  return (
    <>
      <div className="topbar">
        <h1>{rec.tenant.name}</h1>
        <span className="crumb">
          <Link href="/leases">Leases</Link> · Dossier · resolved current truth
        </span>
      </div>
      <div className="content dossier-content">
        <div className="dossier-layout">
          <div className="dossier-main">
        {/* Header */}
        <div className="card card-pad">
          <div className="dossier-head">
            <div>
              <h2 className="section-title">Vertragsparteien &amp; Objekt</h2>
              <dl className="kv">
                <dt>Mieter</dt>
                <dd>
                  {rec.tenant.name}
                  {rec.tenant.rep ? ` · ${rec.tenant.rep}` : ""}
                </dd>
                {rec.tenant.guarantor && (
                  <>
                    <dt>Bürge</dt>
                    <dd>{rec.tenant.guarantor}</dd>
                  </>
                )}
                <dt>Vermieter</dt>
                <dd>
                  {rec.landlord.current} <CitationChip source={rec.landlord.source} />
                  <div className="small muted" style={{ marginTop: 4 }}>
                    Eigentümerkette: {rec.landlord.history.join(" → ")}
                  </div>
                </dd>
                <dt>Objekt</dt>
                <dd>
                  {rec.property.address}
                  {rec.property.unit ? ` · ${rec.property.unit}` : ""}
                  {rec.property.areas ? ` · ${rec.property.areas}` : ""}{" "}
                  <CitationChip source={rec.property.source} />
                </dd>
                <dt>Basis-Mietvertrag</dt>
                <dd>{formatDate(rec.baseLeaseDate)}</dd>
              </dl>
            </div>
            <div className="card card-pad" style={{ background: "var(--amber-soft)", minWidth: 250 }}>
              <div className="section-title" style={{ color: "var(--amber)" }}>
                Nächste Handlung
              </div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{formatDate(rec.nextActionableDate.date)}</div>
              <div style={{ fontWeight: 600, marginTop: 2 }}>{rec.nextActionableDate.label}</div>
              <div className="small muted" style={{ marginTop: 6 }}>
                in {days} Tagen — {rec.nextActionableDate.explanation}
              </div>
              <div style={{ marginTop: 8 }}>
                <CitationChip source={rec.nextActionableDate.source} />
              </div>
            </div>
          </div>
        </div>

        {/* Resolved terms */}
        <div className="card card-pad">
          <h2 className="section-title">Aufgelöste aktuelle Vertragsbedingungen — mit Quelle</h2>
          {rec.terms.map((t) => (
            <DossierTerm key={t.key} term={t} />
          ))}
        </div>

        {/* Documents */}
        <div className="card card-pad">
          <h2 className="section-title">Zugrundeliegende Dokumente</h2>
          <table className="data-table">
            <thead>
              <tr>
                <th>Dokument</th>
                <th>Typ</th>
                <th>Dokumentdatum</th>
                <th>Seiten</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rec.documents.map((d) => (
                <tr key={d.id}>
                  <td className="tenant-cell">
                    {docLabel(d.id)} — {d.title}
                    {d.note && <div className="small muted" style={{ fontWeight: 400 }}>{d.note}</div>}
                  </td>
                  <td className="muted">{d.type}</td>
                  <td>
                    {formatDate(d.date)}
                    {d.filenameDate && d.filenameDate.slice(0, 4) !== d.date.slice(0, 4) && (
                      <div className="small" style={{ color: "var(--red)" }}>
                        Dateiname: {formatDate(d.filenameDate)} ✗
                      </div>
                    )}
                  </td>
                  <td className="muted">{d.pages}</td>
                  <td>
                    <a className="btn ghost" href={d.file} target="_blank" rel="noreferrer">
                      PDF öffnen ↗
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
          </div>

          <aside className="dossier-aside">
            <div className="card card-pad">
              <AskPanel recordId={rec.id} />
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
