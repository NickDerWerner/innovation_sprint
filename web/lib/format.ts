export function docLabel(doc: string): string {
  if (doc === "mv") return "MV";
  if (doc === "anl_gelaender") return "Anlage NV5.1";
  if (/^nt\d+$/.test(doc)) return doc.toUpperCase();
  return doc;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr.length <= 10 ? dateStr + "T00:00:00" : dateStr);
  return d.toLocaleDateString("de-DE", { day: "2-digit", month: "2-digit", year: "numeric" });
}

export function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
