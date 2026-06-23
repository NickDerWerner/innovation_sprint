import { getAllEmails } from "@/lib/records";
import InboxWorkspace from "@/components/InboxWorkspace";

export default function InboxPage() {
  const emails = getAllEmails().sort((a, b) => b.received.localeCompare(a.received));

  return (
    <>
      <div className="topbar">
        <h1>E-Mail KI</h1>
      </div>
      <div className="content" style={{ maxWidth: 1640, padding: "12px 20px" }}>
        <InboxWorkspace examples={emails} />
      </div>
    </>
  );
}
