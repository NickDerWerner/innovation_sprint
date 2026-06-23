import { notFound } from "next/navigation";
import Link from "next/link";
import fs from "fs";
import path from "path";
import { getEmail } from "@/lib/records";
import { formatDateTime } from "@/lib/format";
import AgentTrace from "@/components/AgentTrace";

export default function EmailPage({ params }: { params: { id: string } }) {
  const emailPath = path.join(process.cwd(), "data", "emails", `${params.id}.json`);
  if (!fs.existsSync(emailPath)) notFound();
  const email = getEmail(params.id);

  return (
    <>
      <div className="topbar">
        <h1>Posteingang</h1>
        <span className="crumb">Agentische Bearbeitung · belegbare Antwort</span>
      </div>
      <div className="content">
        <p className="pagehint">
          Der Agent liest die E-Mail, identifiziert Objekt/Mieter/Anliegen, fragt den geprüften
          Datensatz ab und liefert die zuständige Partei <strong>mit Beleg</strong> sowie einen
          bearbeitbaren Antwort-Entwurf.
        </p>
        <div className="email-grid">
          <div className="card card-pad">
            <h2 className="section-title">Eingegangene E-Mail</h2>
            <dl className="email-meta">
              <dt>Von</dt>
              <dd>{email.from}</dd>
              <dt>An</dt>
              <dd>{email.to}</dd>
              <dt>Datum</dt>
              <dd>{formatDateTime(email.received)}</dd>
              <dt>Betreff</dt>
              <dd><strong>{email.subject}</strong></dd>
            </dl>
            <div className="email-body">{email.body}</div>
            <div style={{ marginTop: 14 }}>
              <Link className="btn ghost" href={`/leases/${email.recordId}`}>
                Zugehöriges Dossier öffnen →
              </Link>
            </div>
          </div>

          <div className="card card-pad">
            <h2 className="section-title">KI-Agent</h2>
            <AgentTrace email={email} />
          </div>
        </div>
      </div>
    </>
  );
}
