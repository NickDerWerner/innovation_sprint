import type { ResolvedTerm } from "@/lib/types";
import CitationChip from "./CitationChip";
import { PartyBadge } from "./StatusBadge";

export default function DossierTerm({ term }: { term: ResolvedTerm }) {
  return (
    <div className="term">
      <div className="term-head">
        <span className="term-label">{term.label}</span>
        <CitationChip source={term.source} />
      </div>
      <p className="term-value">{term.value}</p>
      {term.detail && <p className="term-detail">{term.detail}</p>}

      {term.excluded && term.excluded.length > 0 && (
        <ul className="excl-list">
          {term.excluded.map((x, i) => (
            <li key={i}>{x}</li>
          ))}
        </ul>
      )}

      {term.struck && term.struck.length > 0 && (
        <div className="chips">
          {term.struck.map((s, i) => (
            <CitationChip key={i} source={s.source} struck prefix={`gestrichen: ${s.label.split(" — ")[0]} →`} />
          ))}
        </div>
      )}

      {term.responsibilities && term.responsibilities.length > 0 && (
        <ul className="resp-list">
          {term.responsibilities.map((r, i) => (
            <li key={i}>
              <PartyBadge party={r.party} />
              <span>{r.topic}</span>
              <CitationChip source={r.source} />
            </li>
          ))}
        </ul>
      )}

      {term.supersedes && <div className="term-supersede">Vorher: {term.supersedes}</div>}
    </div>
  );
}
