import { Fragment, useId, useState } from 'react';
import { GLOSSARY } from '../data';
import type { GlossaryTerm } from '../types/production';

interface RichTextProps {
  text: string;
  enableGlossary?: boolean;
}

interface TermEntry {
  regex: RegExp;
  term: GlossaryTerm;
  key: string;
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

const TERM_LOOKUP: TermEntry[] = (() => {
  const entries: Array<{ phrase: string; term: GlossaryTerm }> = [];
  for (const g of GLOSSARY) {
    if (g.term.includes('/')) {
      for (const piece of g.term.split('/')) {
        const clean = piece.trim();
        if (clean.length >= 3) entries.push({ phrase: clean, term: g });
      }
    } else if (!g.term.includes('..') && g.term.length >= 3) {
      entries.push({ phrase: g.term, term: g });
      const parenMatch = g.term.match(/^([^(]+?)\s*\(([^)]+)\)$/);
      if (parenMatch) {
        const base = parenMatch[1].trim();
        const acro = parenMatch[2].trim();
        if (base.length >= 3) entries.push({ phrase: base, term: g });
        if (acro.length >= 3) entries.push({ phrase: acro, term: g });
      }
    }
  }
  const seen = new Set<string>();
  return entries
    .sort((a, b) => b.phrase.length - a.phrase.length)
    .filter((e) => {
      const lower = e.phrase.toLowerCase();
      if (seen.has(lower)) return false;
      seen.add(lower);
      return true;
    })
    .map((e) => ({
      key: e.term.id,
      term: e.term,
      regex: new RegExp(`(?<![A-Za-z0-9])(${escapeRegExp(e.phrase)})(?![A-Za-z0-9])`, 'i'),
    }));
})();

function JargonChip({ label, term }: { label: string; term: GlossaryTerm }) {
  const [open, setOpen] = useState(false);
  const tipId = useId();

  return (
    <span className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.stopPropagation();
            setOpen(false);
          }
        }}
        className="cursor-help border-b border-dotted border-[var(--border-strong)] text-inherit hover:border-[var(--text-primary)]"
      >
        {label}
      </button>
      {open && (
        <span
          id={tipId}
          role="tooltip"
          className="absolute bottom-full left-0 z-50 mb-1.5 w-56 max-w-[calc(100vw-32px)] rounded-md border border-[var(--border-grid)] bg-[var(--bg-panel)] p-2.5 text-left text-[11px] font-normal not-italic leading-snug text-[var(--text-body)] shadow-xl"
        >
          <span className="block font-mono text-[10px] font-semibold uppercase text-[var(--text-primary)]">
            {term.term}
          </span>
          <span className="mt-1 block text-[var(--text-secondary)]">{term.analogy}</span>
        </span>
      )}
    </span>
  );
}

function linkGlossaryInline(chunk: string, keyPrefix: string, used = new Set<string>(), depth = 0): React.ReactNode {
  if (!chunk || depth > 8) return chunk;
  for (const entry of TERM_LOOKUP) {
    if (used.has(entry.key)) continue;
    const match = chunk.match(entry.regex);
    if (match && match.index !== undefined) {
      used.add(entry.key);
      const before = chunk.slice(0, match.index);
      const hit = match[0];
      const after = chunk.slice(match.index + hit.length);
      return (
        <Fragment key={keyPrefix}>
          {before ? linkGlossaryInline(before, `${keyPrefix}-l`, used, depth + 1) : null}
          <JargonChip label={hit} term={entry.term} />
          {after ? linkGlossaryInline(after, `${keyPrefix}-r`, used, depth + 1) : null}
        </Fragment>
      );
    }
  }
  return chunk;
}

/**
 * Safe zero-dependency inline formatter for **bold**, *italic*, `code`,
 * and optional inline glossary analogy popovers. Never uses dangerouslySetInnerHTML.
 */
export function RichText({ text, enableGlossary = false }: RichTextProps) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
          return (
            <strong key={i} className="font-semibold text-[var(--text-primary)]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
          return (
            <code
              key={i}
              className="rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 font-mono text-[0.9em] text-[var(--text-primary)]"
            >
              {part.slice(1, -1)}
            </code>
          );
        }
        if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
          return (
            <em key={i} className="italic text-[var(--text-body)]">
              {part.slice(1, -1)}
            </em>
          );
        }
        return (
          <Fragment key={i}>
            {enableGlossary ? linkGlossaryInline(part, `g-${i}`) : part}
          </Fragment>
        );
      })}
    </>
  );
}
