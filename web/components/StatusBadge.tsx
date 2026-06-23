const LABELS: Record<string, string> = {
  urgent: "Fällig < 90 Tage",
  upcoming: "Im 12-Monats-Fenster",
  ok: "Später",
};

export default function StatusBadge({ status, days }: { status: string; days?: number }) {
  const text = days !== undefined ? `${days} Tage` : LABELS[status] ?? status;
  return <span className={`badge ${status}`}>{text}</span>;
}

export function PartyBadge({ party }: { party: string }) {
  const label = party === "tenant" ? "Mieter" : party === "landlord" ? "Vermieter" : party;
  return <span className={`badge party-${party}`}>{label}</span>;
}
