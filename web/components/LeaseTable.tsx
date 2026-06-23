import Link from "next/link";
import { getOverviewRows } from "@/lib/records";
import { formatDate } from "@/lib/format";
import type { OverviewRow } from "@/lib/types";
import StatusBadge from "./StatusBadge";

const KIND_LABEL: Record<string, string> = {
  option_deadline: "Optionsfrist",
  notice: "Kündigungsfrist",
  notice_window: "Kündigungsfrist",
  rent_review: "Mietanpassung",
};

export default function LeaseTable({ rows: rowsProp }: { rows?: OverviewRow[] }) {
  const rows = rowsProp ?? getOverviewRows();

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Mieter</th>
          <th>Einheit</th>
          <th>Nächster Termin</th>
          <th>Art</th>
          <th>Verbleibend</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className={r.href ? "clickable" : undefined}>
            <td className="tenant-cell">
              {r.href ? <Link href={r.href}>{r.tenant}</Link> : <span>{r.tenant}</span>}
              {(r.demo ?? !r.href) && (
                <span className="badge neutral" style={{ marginLeft: 8 }}>Demo-Daten</span>
              )}
            </td>
            <td className="muted">{r.property}</td>
            <td>{formatDate(r.nextDate)}</td>
            <td className="muted">{KIND_LABEL[r.kind] ?? r.kind}</td>
            <td>
              <StatusBadge status={r.status} days={r.daysRemaining} />
            </td>
            <td>
              {r.href ? (
                <Link className="btn ghost" href={r.href}>
                  Öffnen →
                </Link>
              ) : (
                <span className="small muted">—</span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
