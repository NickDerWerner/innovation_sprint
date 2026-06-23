"use client";
import { useState } from "react";
import type { CSSProperties } from "react";
import type { EmailItem } from "@/lib/types";
import AgentTrace from "./AgentTrace";

const taStyle: CSSProperties = {
  width: "100%",
  border: "1px solid var(--line)",
  borderRadius: 8,
  padding: 12,
  fontSize: 14,
  fontFamily: "inherit",
  lineHeight: 1.6,
  resize: "vertical",
};

function replyAddressFrom(text: string): string | undefined {
  const m = text.match(/[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/);
  return m?.[0];
}

export default function InboxWorkspace({ examples }: { examples: EmailItem[] }) {
  const [emailText, setEmailText] = useState("");
  const [context, setContext] = useState("");
  const [submitted, setSubmitted] = useState<{ emailText: string; context: string; key: number } | null>(null);

  const start = () => {
    if (!emailText.trim()) return;
    setSubmitted({ emailText, context, key: (submitted?.key ?? 0) + 1 });
  };

  return (
    <div className={submitted ? "inbox-layout" : "inbox-compose-solo"}>
      <div>
        <div className="card card-pad">
          <h2 className="section-title">E-Mail bearbeiten</h2>

          <label className="field-label">Eingegangene E-Mail</label>
          <textarea
            value={emailText}
            onChange={(e) => setEmailText(e.target.value)}
            rows={12}
            placeholder="E-Mail-Text hier einfügen…"
            style={taStyle}
          />

          <label className="field-label" style={{ marginTop: 14 }}>
            Zusätzlicher Kontext / Anweisung an die KI <span className="muted">(optional)</span>
          </label>
          <textarea
            value={context}
            onChange={(e) => setContext(e.target.value)}
            rows={3}
            placeholder="z. B. 'Bitte besonders höflich antworten' oder Hintergrundinfos…"
            style={taStyle}
          />

          <div style={{ marginTop: 14 }}>
            <button className="btn" onClick={start} disabled={!emailText.trim()}>
              KI-Agent starten ▸
            </button>
          </div>
        </div>

        <details className="examples">
          <summary>Beispiel-E-Mails einfügen</summary>
          <div className="examples-body">
            {examples.map((e) => (
              <div className="example-item" key={e.id}>
                <div>
                  <div className="example-subject">{e.subject}</div>
                  <div className="small muted">{e.fromName}</div>
                </div>
                <button
                  className="btn ghost"
                  onClick={() => {
                    setEmailText(e.body);
                    setContext("");
                  }}
                >
                  Einfügen
                </button>
              </div>
            ))}
          </div>
        </details>
      </div>

      {submitted && (
        <aside className="inbox-agent-col">
          <div className="card card-pad">
            <h2 className="section-title">KI-Agent</h2>
            <AgentTrace
              key={submitted.key}
              payload={{ emailText: submitted.emailText, context: submitted.context || undefined }}
              autoStart
              replyTo={replyAddressFrom(submitted.emailText)}
            />
          </div>
        </aside>
      )}
    </div>
  );
}
