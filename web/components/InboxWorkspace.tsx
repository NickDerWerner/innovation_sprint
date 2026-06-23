"use client";
import { useState } from "react";
import type { EmailItem } from "@/lib/types";
import { formatDateTime } from "@/lib/format";
import AgentTrace from "./AgentTrace";

export default function InboxWorkspace({ emails }: { emails: EmailItem[] }) {
  const [openId, setOpenId] = useState<string | null>(emails[0]?.id ?? null); // which row is expanded
  const [selected, setSelected] = useState<EmailItem | null>(null); // which mail the agent runs on

  return (
    <div className="inbox-layout">
      <div>
        {emails.map((e) => {
          const open = openId === e.id;
          const active = selected?.id === e.id;
          return (
            <div className={`inbox-item${open ? " open" : ""}${active ? " active" : ""}`} key={e.id}>
              <button
                className="inbox-head"
                onClick={() => setOpenId(open ? null : e.id)}
                aria-expanded={open}
              >
                <div>
                  <div className="inbox-subject">{e.subject}</div>
                  <div className="inbox-meta">
                    {e.fromName} · {e.propertyHint} · {formatDateTime(e.received)}
                  </div>
                </div>
                <span className="inbox-chevron" aria-hidden>
                  {open ? "▲" : "▼"}
                </span>
              </button>
              {open && (
                <div className="inbox-panel">
                  <div className="email-body">{e.body}</div>
                  <div style={{ marginTop: 12 }}>
                    <button className="btn" onClick={() => setSelected(e)}>
                      Mit KI bearbeiten →
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <aside className="inbox-agent-col">
        {selected ? (
          <div className="card card-pad">
            <h2 className="section-title">KI-Agent — {selected.tenantHint}</h2>
            <AgentTrace key={selected.id} email={selected} autoStart />
          </div>
        ) : (
          <div className="card card-pad agent-empty">
            <p className="muted" style={{ maxWidth: 280 }}>
              Wählen Sie links eine E-Mail und klicken Sie <strong>„Mit KI bearbeiten"</strong> — der
              Agent startet dann hier automatisch.
            </p>
          </div>
        )}
      </aside>
    </div>
  );
}
