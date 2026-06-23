"use client";
import { useState } from "react";

type Msg = { role: "user" | "assistant"; content: string };

const SUGGESTIONS = [
  "Wer trägt die Aufzugskosten?",
  "Wann läuft der Vertrag aus und gibt es eine Option?",
  "Wie hoch ist die aktuelle Miete?",
];

export default function AskPanel({ recordId }: { recordId: string }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function ask(q: string) {
    if (!q.trim() || loading) return;
    const next = [...messages, { role: "user" as const, content: q }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recordId, messages: next }),
      });
      const data = await res.json();
      setMessages([...next, { role: "assistant", content: data.answer ?? data.error ?? "—" }]);
    } catch (e: any) {
      setMessages([...next, { role: "assistant", content: "Netzwerkfehler: " + e.message }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h2 className="section-title">Mit dem Vertrag chatten — KI über den geprüften Datensatz</h2>
      {messages.length === 0 && (
        <div className="chips" style={{ marginBottom: 12 }}>
          {SUGGESTIONS.map((s) => (
            <span key={s} className="cite" onClick={() => ask(s)} role="button">
              {s}
            </span>
          ))}
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 12 }}>
        {messages.map((m, i) => (
          <div
            key={i}
            style={{
              alignSelf: m.role === "user" ? "flex-end" : "flex-start",
              maxWidth: "85%",
              background: m.role === "user" ? "var(--accent-soft)" : "#f4f6f8",
              border: "1px solid var(--line)",
              borderRadius: 10,
              padding: "9px 12px",
              whiteSpace: "pre-wrap",
            }}
          >
            {m.content}
          </div>
        ))}
        {loading && (
          <div style={{ alignSelf: "flex-start", color: "var(--ink-soft)" }}>
            <span className="spin" /> denkt nach…
          </div>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        style={{ display: "flex", gap: 8 }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Frage zum Vertrag stellen…"
          style={{ flex: 1, padding: "10px 12px", border: "1px solid var(--line)", borderRadius: 9, fontSize: 14 }}
        />
        <button className="btn" type="submit" disabled={loading}>
          Fragen
        </button>
      </form>
    </div>
  );
}
