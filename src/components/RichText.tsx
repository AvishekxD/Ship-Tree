import { Fragment, useState } from 'react';
import { GLOSSARY } from '../data';
import type { GlossaryTerm } from '../types/production';

interface RichTextProps {
  text: string;
  enableGlossary?: boolean;
}

const TERM_LOOKUP: Array<{ regex: RegExp; term: GlossaryTerm }> = GLOSSARY
  .filter((g) => g.term.length >= 3 && !g.term.includes('..') && !g.term.includes('/'))
  .sort((a, b) => b.term.length - a.term.length)
  .map((g) => {
    const escaped = g.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return { regex: new RegExp(`\\b(${escaped})\\b`, 'i'), term: g };
  });

function JargonChip({ label, term }: { label: string; term: GlossaryTerm }) {
  const [open, setOpen] = useState(false);

  return (
    <span className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        className="cursor-help border-b border-dotted border-[var(--border-strong)] text-inherit hover:border-[var(--text-primary)]"
      >
        {label}
      </button>
      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-50 mb-1.5 w-60 -translate-x-1/2 rounded-md border border-[var(--border-grid)] bg-[var(--bg-panel)] p-2.5 text-left text-[11px] font-normal not-italic leading-snug text-[var(--text-body)] shadow-xl"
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

function linkGlossaryInline(chunk: string, keyPrefix: string): React.ReactNode {
  for (const entry of TERM_LOOKUP) {
    const match = chunk.match(entry.regex);
    if (match && match.index !== undefined) {
      const before = chunk.slice(0, match.index);
      const hit = match[0];
      const after = chunk.slice(match.index + hit.length);
      return (
        <Fragment key={keyPrefix}>
          {before}
          <JargonChip label={hit} term={entry.term} />
          {after}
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
