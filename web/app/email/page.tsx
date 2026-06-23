import { getAllEmails } from "@/lib/records";
import InboxWorkspace from "@/components/InboxWorkspace";

export default function InboxPage() {
  const emails = getAllEmails().sort((a, b) => b.received.localeCompare(a.received));

  return (
    <>
      <div className="topbar">
        <h1>Posteingang</h1>
        <span className="crumb">Mieteranfragen · agentische Bearbeitung mit Beleg</span>
      </div>
      <div className="content" style={{ maxWidth: 1400 }}>
        <p className="pagehint">
          Anfrage aufklappen und <strong>„Mit KI bearbeiten"</strong> drücken — der Agent startet rechts
          automatisch, liest die E-Mail, prüft den geprüften Datensatz und liefert die zuständige Partei
          <strong> mit Beleg</strong> sowie einen bearbeitbaren Antwort-Entwurf.
        </p>
        <InboxWorkspace emails={emails} />
      </div>
    </>
  );
}
