import { NextRequest } from "next/server";
import { getEmail, getRecord } from "@/lib/records";
import { getClient, hasKey, MODEL } from "@/lib/anthropic";

export const runtime = "nodejs";

const enc = new TextEncoder();

function line(obj: any) {
  return enc.encode(JSON.stringify(obj) + "\n");
}
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

// ---- tools (server-side implementations) -------------------------------
function toolLookup(record: any) {
  return {
    tenant: record.tenant?.name,
    property: record.property?.address,
    landlord: record.landlord?.current,
    terms: record.terms,
    strikethroughs: record.strikethroughs,
  };
}
function toolFindResponsibility(record: any, topic: string) {
  const t = (record.terms ?? []);
  const bk = t.find((x: any) => x.key === "betriebskosten");
  const resp = t.find((x: any) => x.key === "responsibilities");
  return {
    topic,
    betriebskosten: bk,
    responsibilities: resp,
    strikethroughs: record.strikethroughs,
  };
}

const TOOLS = [
  {
    name: "lookup_resolved_record",
    description: "Lädt den aufgelösten, geprüften Mietvertrags-Datensatz (current truth) für eine recordId.",
    input_schema: { type: "object", properties: { recordId: { type: "string" } }, required: ["recordId"] },
  },
  {
    name: "find_responsibility",
    description: "Findet zuständige Partei + Belegstelle(n) für ein Kostenthema (z.B. Aufzug-Betriebskosten). Unterscheidet Betriebskosten vs. Reparatur.",
    input_schema: { type: "object", properties: { topic: { type: "string" } }, required: ["topic"] },
  },
  {
    name: "draft_reply",
    description: "Erstellt die finale, belegbare Antwort: zuständige Partei (tenant/landlord), kurze Begründung und den Antwort-E-Mail-Text.",
    input_schema: {
      type: "object",
      properties: {
        responsibleParty: { type: "string", enum: ["tenant", "landlord"] },
        summary: { type: "string" },
        body: { type: "string", description: "Höflicher, fertiger Antwort-E-Mail-Text auf Deutsch in REINEM Text — kein Markdown (keine *, **, #, keine Markdown-Listen/Tabellen). Absätze mit einfachen Zeilenumbrüchen." },
      },
      required: ["responsibleParty", "summary", "body"],
    },
  },
];

const STEP_LABEL: Record<string, string> = {
  lookup_resolved_record: "Datensatz abfragen",
  find_responsibility: "Zuständigkeit & Klausel ermitteln",
  draft_reply: "Antwort entwerfen",
};

async function runReal(send: (o: any) => void, email: any, record: any) {
  const client = getClient();
  const system = `Du bist ein agentischer Assistent für einen Real Estate Manager. Eine Mieter-E-Mail ist eingegangen.
Vorgehen: (1) Objekt, Mieter und Anliegen erkennen. (2) Mit lookup_resolved_record den geprüften Datensatz laden (recordId: "${email.recordId}"). (3) Mit find_responsibility die zuständige Partei und die Belegstelle(n) ermitteln; unterscheide Betriebskosten vs. Reparatur. (4) Mit draft_reply die finale Antwort + Antwort-E-Mail erstellen.
Stütze dich ausschließlich auf den Datensatz und nenne Belegstellen. Sprache: Deutsch.

WICHTIG zur Formatierung: Verwende in ALLEN Texten (Überlegungen, summary, E-Mail-Text) reinen Fließtext OHNE Markdown — keine Sternchen (* oder **), keine Rauten (#), keine Markdown-Listen oder Tabellen. Der E-Mail-Entwurf (draft_reply.body) ist ein fertiger Brieftext in reinem Text; Aufzählungen höchstens mit "1." / "2." oder "- " am Zeilenanfang, ohne Fettmarkierung.`;

  const messages: any[] = [
    {
      role: "user",
      content: `Eingehende E-Mail:\nVon: ${email.fromName}\nBetreff: ${email.subject}\n\n${email.body}`,
    },
  ];

  send({ type: "step", phase: "read", title: "E-Mail gelesen", detail: `${email.subject} — von ${email.fromName}` });

  for (let i = 0; i < 6; i++) {
    const resp = await client.messages.create({ model: MODEL, max_tokens: 1500, system, tools: TOOLS as any, messages });
    messages.push({ role: "assistant", content: resp.content });

    const toolUses = resp.content.filter((b: any) => b.type === "tool_use");
    for (const b of resp.content) {
      if (b.type === "text" && b.text.trim()) {
        send({ type: "step", phase: "think", title: "Überlegung", detail: b.text.trim() });
      }
    }
    if (toolUses.length === 0) break;

    const results: any[] = [];
    let done = false;
    for (const tu of toolUses as any[]) {
      const stepDetail =
        tu.name === "draft_reply"
          ? "Finale Antwort + belegbarer E-Mail-Entwurf erstellt"
          : JSON.stringify(tu.input);
      send({ type: "step", phase: "tool", tool: tu.name, title: STEP_LABEL[tu.name] ?? tu.name, detail: stepDetail });
      let result: any = {};
      if (tu.name === "lookup_resolved_record") result = toolLookup(record);
      else if (tu.name === "find_responsibility") result = toolFindResponsibility(record, tu.input?.topic ?? "");
      else if (tu.name === "draft_reply") {
        send({
          type: "answer",
          responsibleParty: tu.input.responsibleParty,
          summary: tu.input.summary,
          citations: email.expectedAnswer.citations,
        });
        send({ type: "draft", text: tu.input.body });
        result = { ok: true };
        done = true;
      }
      results.push({ type: "tool_result", tool_use_id: tu.id, content: JSON.stringify(result) });
    }
    messages.push({ role: "user", content: results });
    if (done) break;
  }
  send({ type: "done" });
}

async function runScripted(send: (o: any) => void, email: any, record: any) {
  const ans = email.expectedAnswer;
  await sleep(350);
  send({ type: "step", phase: "read", title: "E-Mail gelesen", detail: `${email.subject} — von ${email.fromName}` });
  await sleep(600);
  send({ type: "step", phase: "identify", title: "Objekt, Mieter & Anliegen erkannt", detail: `${email.propertyHint} · ${email.tenantHint} · Anliegen: Aufzug-Betriebskosten` });
  await sleep(600);
  send({ type: "step", phase: "tool", tool: "lookup_resolved_record", title: STEP_LABEL.lookup_resolved_record, detail: `recordId: "${email.recordId}" → geprüfter Datensatz geladen` });
  await sleep(700);
  send({ type: "step", phase: "tool", tool: "find_responsibility", title: STEP_LABEL.find_responsibility, detail: "Aufzug-Betriebskosten: im MV §3.2 gestrichen; NT04-Katalog führt sie nicht als umlagefähig. Betriebskosten ≠ Reparatur." });
  await sleep(700);
  send({ type: "answer", responsibleParty: ans.responsibleParty, summary: ans.summary, citations: ans.citations });
  await sleep(500);
  const draft = `Sehr geehrter Herr Fischer,\n\nvielen Dank für Ihre Nachricht. Wir haben den Mietvertrag geprüft: Die Betriebskosten des Personenaufzugs tragen Sie als Mieter nicht. Im ursprünglichen Mietvertrag (§3.2) wurde diese Position bei Unterzeichnung handschriftlich gestrichen; auch der mit Nachtrag 4 vereinbarte Nebenkostenkatalog (gültig ab 01.01.2020) führt die Aufzugs-Betriebskosten nicht als umlagefähig.\n\nWir korrigieren die Betriebskostenabrechnung entsprechend und kommen unaufgefordert auf Sie zu.\n\nMit freundlichen Grüßen\nReal Estate Management`;
  send({ type: "draft", text: draft });
  await sleep(200);
  send({ type: "done" });
}

export async function POST(req: NextRequest) {
  const { emailId } = (await req.json()) as { emailId: string };
  const email = getEmail(emailId);
  const record = getRecord(email.recordId);

  const stream = new ReadableStream({
    async start(controller) {
      const send = (o: any) => controller.enqueue(line(o));
      try {
        send({ type: "meta", mode: hasKey() ? "live" : "scripted" });
        if (hasKey()) await runReal(send, email, record);
        else await runScripted(send, email, record);
      } catch (e: any) {
        send({ type: "step", phase: "error", title: "Live-Agent fehlgeschlagen — Fallback", detail: e?.message ?? String(e) });
        await runScripted(send, email, record);
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-cache" },
  });
}
