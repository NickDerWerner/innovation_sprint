"use client";
import { useState, useEffect } from "react";
import type { EmailItem, Source } from "@/lib/types";
import CitationChip from "./CitationChip";
import { PartyBadge } from "./StatusBadge";

type Step = { phase: string; title: string; detail?: string; tool?: string };
type Answer = { responsibleParty: string; summary: string; citations: Source[] };

function replyAddress(from: string): string {
  const m = from.match(/<([^>]+)>/);
  return m ? m[1] : from;
}

export default function AgentTrace({ email, autoStart = false }: { email: EmailItem; autoStart?: boolean }) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [draft, setDraft] = useState("");
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [mode, setMode] = useState<string>("");

  // Auto-run on mount when requested (component is keyed by email id in the
  // inbox workspace, so selecting a new email remounts and re-runs).
  useEffect(() => {
    if (autoStart) run();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function run() {
    setSteps([]);
    setAnswer(null);
    setDraft("");
    setDone(false);
    setRunning(true);
    try {
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailId: email.id }),
      });
      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done: rdone } = await reader.read();
        if (rdone) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const l of lines) {
          if (!l.trim()) continue;
          const ev = JSON.parse(l);
          if (ev.type === "meta") setMode(ev.mode);
          else if (ev.type === "step") setSteps((s) => [...s, ev]);
          else if (ev.type === "answer") setAnswer(ev);
          else if (ev.type === "draft") setDraft(ev.text);
          else if (ev.type === "done") setDone(true);
        }
      }
    } finally {
      setRunning(false);
    }
  }

  const mailto =
    `mailto:${replyAddress(email.from)}` +
    `?subject=${encodeURIComponent("AW: " + email.subject)}` +
    `&body=${encodeURIComponent(draft)}`;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
        <button className="btn" onClick={run} disabled={running}>
          {running ? <><span className="spin" /> Agent läuft…</> : steps.length ? "Erneut ausführen" : "KI-Agent starten ▸"}
        </button>
        {mode && (
          <span className="badge neutral">{mode === "live" ? "Live (Claude tool-use)" : "Demo-Ablauf"}</span>
        )}
      </div>

      <div className="trace">
        {steps.map((s, i) => (
          <div key={i} className={`step ${s.phase === "tool" ? "tool" : ""}`}>
            <div className="num">{i + 1}</div>
            <div className="step-body">
              <div className="step-title">
                {s.title} {s.tool && <span className="tool-pill">{s.tool}()</span>}
              </div>
              {s.detail && <div className="step-detail">{s.detail}</div>}
            </div>
          </div>
        ))}
        {running && !done && (
          <div className="step pending">
            <div className="num"><span className="spin" /></div>
            <div className="step-body"><div className="step-detail">…</div></div>
          </div>
        )}
      </div>

      {answer && (
        <div className="answer-box">
          <div className="verdict">
            ✓ Zuständig: <PartyBadge party={answer.responsibleParty} />
          </div>
          <p style={{ margin: "8px 0 0" }}>{answer.summary}</p>
          <div className="chips" style={{ marginTop: 10 }}>
            <span className="small muted" style={{ alignSelf: "center" }}>Belege:</span>
            {answer.citations.map((c, i) => (
              <CitationChip key={i} source={c} />
            ))}
          </div>
        </div>
      )}

      {draft && (
        <div className="draft-box">
          <div className="draft-label">Antwort-Entwurf — vor dem Senden bearbeitbar</div>
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={12}
            style={{ width: "100%", border: "1px solid var(--line)", borderRadius: 8, padding: 12, fontSize: 14, fontFamily: "inherit", lineHeight: 1.6 }}
          />
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            <a className="btn" href={mailto}>✉ In Mailprogramm öffnen</a>
            <button className="btn ghost" onClick={() => navigator.clipboard.writeText(draft)}>
              Kopieren
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
