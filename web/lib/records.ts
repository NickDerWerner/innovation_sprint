import fs from "fs";
import path from "path";
import type { Manifest, LeaseRecord, EmailItem, LeaseRow, OverviewRow } from "./types";

const DATA = path.join(process.cwd(), "data");

function readJson<T>(rel: string): T {
  return JSON.parse(fs.readFileSync(path.join(DATA, rel), "utf8")) as T;
}

export function getManifest(): Manifest {
  return readJson<Manifest>("manifest.json");
}

export function getRecord(id: string): LeaseRecord {
  return readJson<LeaseRecord>(`records/${id}.json`);
}

export function getAllRecords(): LeaseRecord[] {
  return getManifest().records.map((r) => getRecord(r.id));
}

export function getEmail(id: string): EmailItem {
  return readJson<EmailItem>(`emails/${id}.json`);
}

export function getAllEmails(): EmailItem[] {
  const dir = path.join(DATA, "emails");
  return fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .map((f) => readJson<EmailItem>(`emails/${f}`));
}

const DAY = 1000 * 60 * 60 * 24;

export function daysUntil(dateStr: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.round((target.getTime() - today.getTime()) / DAY);
}

export function statusFor(days: number): LeaseRow["status"] {
  if (days <= 90) return "urgent";
  if (days <= 395) return "upcoming"; // the manager's ~12-month look-ahead
  return "ok";
}

export function getLeaseRows(): LeaseRow[] {
  return getAllRecords()
    .map((record) => {
      const nextDate = record.nextActionableDate.date;
      const daysRemaining = daysUntil(nextDate);
      return { record, nextDate, daysRemaining, status: statusFor(daysRemaining) };
    })
    .sort((a, b) => a.nextDate.localeCompare(b.nextDate));
}

/**
 * Rent roll for the Breite Straße 2 building — the actual tenants in that
 * building. Grüne Erde is the one backed by the real source-cited engine
 * (links to its dossier); the rest are mock for the demo, but every row opens
 * the dossier so the "Öffnen" flow works for any tenant.
 */
const BREITE_RENT_ROLL: Array<{
  id: string;
  tenant: string;
  unit: string;
  nextDate: string;
  kind: string;
  demo: boolean;
}> = [
  { id: "grune_erde", tenant: "Grüne Erde Wohnstudio GmbH", unit: "EG + UG · Laden 3", nextDate: "2027-06-30", kind: "option_deadline", demo: false },
  { id: "huesler-nest", tenant: "Hüsler Nest Vertriebs GmbH", unit: "EG · Laden 2", nextDate: "2026-08-31", kind: "notice", demo: true },
  { id: "bnp-bank", tenant: "BNP Bank", unit: "1. OG", nextDate: "2026-09-15", kind: "notice", demo: true },
  { id: "fischer-reimann", tenant: "Fischer und Reimann", unit: "2. OG", nextDate: "2026-11-30", kind: "rent_review", demo: true },
  { id: "vishal-sinha", tenant: "Vishal Sinha", unit: "5. OG", nextDate: "2026-12-31", kind: "notice", demo: true },
  { id: "hapeko", tenant: "HAPEKO Hanseatisches Personalkontor", unit: "3. OG", nextDate: "2027-02-28", kind: "option_deadline", demo: true },
  { id: "trinh-lindenthal", tenant: "Trinh Lindenthal", unit: "UG", nextDate: "2027-09-30", kind: "rent_review", demo: true },
  { id: "viviry", tenant: "VIVIRY", unit: "5. OG", nextDate: "2028-01-15", kind: "option_deadline", demo: true },
  { id: "rudolf-sophien", tenant: "Rudolf-Sophien-Stift", unit: "4. OG", nextDate: "2028-03-31", kind: "option_deadline", demo: true },
];

export function getBuildingRentRoll(): OverviewRow[] {
  return BREITE_RENT_ROLL.map((t) => {
    const daysRemaining = daysUntil(t.nextDate);
    return {
      id: t.id,
      tenant: t.tenant,
      property: t.unit,
      nextDate: t.nextDate,
      kind: t.kind,
      daysRemaining,
      status: statusFor(daysRemaining),
      href: "/leases/grune_erde", // demo: every tenant opens the source-cited dossier
      demo: t.demo,
    };
  }).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
}

/** Full portfolio table: real resolved records (clickable) + mock tenants. */
export function getOverviewRows(): OverviewRow[] {
  const real: OverviewRow[] = getLeaseRows().map((r) => ({
    id: r.record.id,
    tenant: r.record.tenant.name,
    property: r.record.property.address,
    nextDate: r.nextDate,
    kind: r.record.nextActionableDate.kind,
    daysRemaining: r.daysRemaining,
    status: r.status,
    href: `/leases/${r.record.id}`,
  }));

  const mock: OverviewRow[] = getManifest().mockTenants.map((m) => {
    const days = daysUntil(m.nextDate);
    return { ...m, daysRemaining: days, status: statusFor(days), href: null };
  });

  return [...real, ...mock].sort((a, b) => a.nextDate.localeCompare(b.nextDate));
}
