import { NextRequest, NextResponse } from "next/server";
import { getRecord } from "@/lib/records";
import { getClient, hasKey, MODEL } from "@/lib/anthropic";
import { docLabel } from "@/lib/format";

export const runtime = "nodejs";

type Msg = { role: "user" | "assistant"; content: string };

function fallbackAnswer(record: any, question: string): string {
  const words = question
    .toLowerCase()
    .replace(/[^\wäöüß\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 3);
  const textOf = (t: any) =>
    [
      t.key,
      t.label,
      t.value,
      t.detail,
      ...(t.excluded ?? []),
      ...((t.struck ?? []) as any[]).map((s) => s.label),
      ...((t.responsibilities ?? []) as any[]).map((r) => `${r.topic} ${r.party}`),
    ]
      .join(" ")
      .toLowerCase();

  let best: any = null;
  let bestScore = 0;
  for (const t of record.terms ?? []) {
    const txt = textOf(t);
    const score = words.filter((w) => txt.includes(w)).length;
    if (score > bestScore) {
      bestScore = score;
      best = t;
    }
  }
  const base =
    best && bestScore > 0
      ? `${best.label}: ${best.value}${best.detail ? " — " + best.detail : ""} (Quelle: ${docLabel(best.source?.doc)} ${best.source?.clause ?? ""})`
      : "Dazu finde ich im aufgelösten Datensatz keinen eindeutigen Treffer.";
  return `(Hinweis: ANTHROPIC_API_KEY nicht gesetzt — vereinfachte Antwort ohne LLM.)\n\n${base}`;
}

export async function POST(req: NextRequest) {
  const { recordId, messages } = (await req.json()) as { recordId: string; messages: Msg[] };
  let record: any;
  try {
    record = getRecord(recordId);
  } catch {
    return NextResponse.json({ error: "record not found" }, { status: 404 });
  }
  const question = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";

  if (!hasKey()) {
    return NextResponse.json({ answer: fallbackAnswer(record, question) });
  }

  const system = `Du bist ein Assistent für einen Real Estate Manager. Beantworte Fragen AUSSCHLIESSLICH \
auf Basis des folgenden aufgelösten, geprüften Mietvertrags-Datensatzes (JSON). Erfinde nichts. \
Wenn etwas nicht im Datensatz steht, sage das klar. Nenne bei jeder Aussage die Quelle \
(Dokument + Paragraph + Seite) aus den "source"-Feldern. Antworte knapp und auf Deutsch.

WICHTIG zur Formatierung: Antworte als reiner Fließtext OHNE Markdown. Verwende KEINE \
Sonderzeichen zur Formatierung (kein #, *, **, _, \`, >, keine Tabellen, keine Markdown-Listen). \
Wenn du mehrere Punkte aufzählst, nutze einfache Zeilen, höchstens mit "- " oder "• " am Anfang. \
Schreibe Quellen in Klammern im Text, z. B. (Quelle: NT02 §3.1, S. 3).

DATENSATZ:
${JSON.stringify(record)}`;

  try {
    const client = getClient();
    const resp = await client.messages.create({
      model: MODEL,
      max_tokens: 1024,
      system,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    });
    const answer = resp.content
      .filter((b: any) => b.type === "text")
      .map((b: any) => b.text)
      .join("\n");
    return NextResponse.json({ answer });
  } catch (e: any) {
    return NextResponse.json({ answer: `Fehler beim LLM-Aufruf: ${e?.message ?? e}` });
  }
}
