"use client";
import { useState, useEffect, useRef } from "react";
import type { Source } from "@/lib/types";
import CitationChip from "./CitationChip";
import { PartyBadge } from "./StatusBadge";

type Step = { phase: string; title: string; detail?: string; tool?: string };
type Answer = { responsibleParty: string; summary: string; citations: Source[] };

export default function AgentTrace({
  payload,
  autoStart = false,
  replyTo,
  subjectHint,
}: {
  payload: Record<string, unknown>;
  autoStart?: boolean;
  replyTo?: string;
  subjectHint?: string;
}) {
  const [steps, setSteps] = useState<Step[]>([]);
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [draft, setDraft] = useState("");
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const startedRef = useRef(false);
  const traceRef = useRef<HTMLDivElement>(null);

  // Auto-run once on mount; guard against React StrictMode's double-invoke in dev.
  useEffect(() => {
    if (autoStart && !startedRef.current) {
      startedRef.current = true;
      run();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the latest step in view as the agent progresses.
  useEffect(() => {
    const el = traceRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [steps, running]);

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
        body: JSON.stringify(payload),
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
          if (ev.type === "step") setSteps((s) => [...s, ev]);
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
    `mailto:${replyTo ?? ""}` +
    `?subject=${encodeURIComponent("AW: " + (subjectHint ?? "Ihre Anfrage"))}` +
    `&body=${encodeURIComponent(draft)}`;

  return (
    <div>
      <div className={`trace trace-scroll${done ? " compact" : ""}`} ref={traceRef}>
        {steps.map((s, i) => {
          const current = running && !done && i === steps.length - 1;
          return (
            <div
              key={i}
              className={`step ${s.phase === "tool" ? "tool" : ""}${current ? " active" : ""}`}
            >
              <div className="num">{current ? <span className="spin" /> : i + 1}</div>
              <div className="step-body">
                <div className="step-title">
                  {s.title} {s.tool && <span className="tool-pill">{s.tool}()</span>}
                  {current && <span className="step-now">läuft…</span>}
                </div>
                {s.detail && <div className="step-detail">{s.detail}</div>}
              </div>
            </div>
          );
        })}
        {running && steps.length === 0 && (
          <div className="step pending">
            <div className="num"><span className="spin" /></div>
            <div className="step-body"><div className="step-detail">Analysiere…</div></div>
          </div>
        )}
      </div>

      {answer && (
        <div className="answer-box">
          <div className="verdict">
            ✓ Zuständig: <PartyBadge party={answer.responsibleParty} />
          </div>
          <p style={{ margin: "8px 0 0" }}>{answer.summary}</p>
          {answer.citations?.length > 0 && (
            <div className="chips" style={{ marginTop: 10 }}>
              <span className="small muted" style={{ alignSelf: "center" }}>Belege:</span>
              {answer.citations.map((c, i) => (
                <CitationChip key={i} source={c} />
              ))}
            </div>
          )}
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
