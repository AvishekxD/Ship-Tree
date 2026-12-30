import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Check,
  Bookmark,
  Copy,
  Share2,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Users,
  Sparkles,
  Wrench,
  BookOpen,
  Flame,
  ImageDown,
} from 'lucide-react';
import {
  NODE_MAP,
  PHASE_MAP,
  ROLE_MAP,
  GLOSSARY_MAP,
  INCOMING_EDGES,
  OUTGOING_EDGES,
  getSizeVerdict,
  SIZE_META,
  getBlastRadius,
  getStandupScript,
  INFRA_HINTS,
} from '../data';
import { ICON_MAP } from '../lib/icons';
import { exportLineagePng } from '../lib/exportLineagePng';
import { RichText } from './RichText';
import type { CompanySize, ThemeMode } from '../types/production';

interface InspectorDrawerProps {
  nodeId: string | null;
  onClose: () => void;
  onSelectNode: (id: string) => void;
  onJumpToGlossary: (termId: string) => void;
  learned: boolean;
  onToggleLearned: (id: string) => void;
  bookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  companySize: CompanySize;
  onCopyNodeLink: (id: string) => Promise<boolean>;
  noteText?: string;
  onSaveNote?: (id: string, text: string) => void;
  toolOverride?: string;
  onSaveToolOverride?: (id: string, text: string) => void;
  theme?: ThemeMode;
  embedMode?: boolean;
  failureActive?: boolean;
  onToggleFailure?: (id: string) => void;
}

export function InspectorDrawer({
  nodeId,
  onClose,
  onSelectNode,
  onJumpToGlossary,
  learned,
  onToggleLearned,
  bookmarked,
  onToggleBookmark,
  companySize,
  onCopyNodeLink,
  noteText = '',
  onSaveNote,
  toolOverride = '',
  onSaveToolOverride,
  theme = 'dark',
  embedMode = false,
  failureActive = false,
  onToggleFailure,
}: InspectorDrawerProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const linkTimerRef = useRef<number | null>(null);

  const copied = Boolean(nodeId && copiedId === nodeId);
  const copiedLink = Boolean(nodeId && copiedLinkId === nodeId);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      if (linkTimerRef.current !== null) window.clearTimeout(linkTimerRef.current);
    };
  }, []);

  const node = nodeId ? NODE_MAP[nodeId] : null;
  const phase = node ? PHASE_MAP[node.phaseId] : null;
  const Icon = node ? ICON_MAP[node.icon] : null;

  const incoming = node ? INCOMING_EDGES[node.id] ?? [] : [];
  const outgoing = node ? OUTGOING_EDGES[node.id] ?? [] : [];

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(nodeId);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleShare = async (id: string) => {
    const ok = await onCopyNodeLink(id);
    if (!ok) return;
    setCopiedLinkId(id);
    if (linkTimerRef.current !== null) window.clearTimeout(linkTimerRef.current);
    linkTimerRef.current = window.setTimeout(() => setCopiedLinkId(null), 1600);
  };

  return (
    <AnimatePresence>
      {node && phase && Icon && (
        <motion.aside
          key="inspector-drawer"
          aria-label={`${node.title} breakdown`}
          initial={{ x: '100%', opacity: 0.7 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 420, damping: 44 }}
          className={`fixed right-0 bottom-0 z-40 flex w-full max-w-[440px] flex-col overflow-hidden border-l border-[var(--border-grid)] bg-[var(--bg-panel)] shadow-2xl ${
            embedMode ? 'top-0' : 'top-12'
          }`}
        >
          {/* Header */}
          <div className="border-b border-[var(--border-grid)] bg-[var(--bg-topbar)] p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--border-grid)] bg-[var(--bg-surface)] ${
                    node.shape === 'circle' || node.shape === 'pill'
                      ? 'rounded-full'
                      : node.shape === 'diamond'
                        ? 'rotate-45 rounded-[4px] scale-90'
                        : 'rounded-md'
                  }`}
                >
                  <Icon
                    className={`h-4.5 w-4.5 semantic-stroke ${node.shape === 'diamond' ? '-rotate-45' : ''}`}
                    style={{ color: phase.accent }}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                      Phase {phase.index} · {node.shortCode} · {node.shape}
                    </span>
                    {node.fresherEssential && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[var(--cta-bg)] px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase text-[var(--cta-text)]">
                        <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                        Core
                      </span>
                    )}
                  </div>
                  <h2 className="mt-0.5 truncate text-[16px] font-semibold tracking-tight text-[var(--text-primary)]">
                    {node.title}
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close breakdown panel (Esc)"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Action Buttons */}
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleLearned(node.id)}
                aria-pressed={learned}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                  learned
                    ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--text-primary)]'
                }`}
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {learned ? 'Learned' : 'Mark as Learned'}
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(node.id)}
                aria-pressed={bookmarked}
                aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark node'}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                  bookmarked
                    ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`} aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => handleShare(node.id)}
                aria-label="Copy deep link to this node"
                title="Copy deep link"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
              >
                {copiedLink ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Share2 className="h-3.5 w-3.5" aria-hidden="true" />}
              </button>

              <button
                type="button"
                onClick={() => {
                  exportLineagePng(node.id, theme).catch((err) => {
                    console.error('[ShipTree] PNG export failed:', err);
                  });
                }}
                aria-label="Export PNG social card for this node"
                title="Export PNG Card"
                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]"
              >
                <ImageDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {onToggleFailure && (
              <button
                type="button"
                aria-pressed={failureActive}
                onClick={() => onToggleFailure(node.id)}
                className={`mt-2 flex w-full items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
                  failureActive
                    ? 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] text-[var(--status-err-text)] semantic-dot'
                    : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--status-err-border)] hover:text-[var(--status-err-text)]'
                }`}
              >
                <Flame className="h-3.5 w-3.5" aria-hidden="true" />
                {failureActive ? 'Stop Failure Simulation' : 'Simulate Failure Blast Radius'}
              </button>
            )}
          </div>

          {/* Body */}
          <div className="geist-scroll flex-1 overflow-y-auto p-4 space-y-5">
            {/* Company Size Lens Verdict */}
            <section className="grid grid-cols-3 gap-1.5">
              {(['startup', 'scaleup', 'enterprise'] as const).map((sz) => {
                const verdict = getSizeVerdict(node, sz);
                const active = companySize === sz;
                return (
                  <div
                    key={sz}
                    className={`rounded-md border px-2 py-1.5 text-center ${
                      active
                        ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-node)]'
                    }`}
                  >
                    <div className="font-mono text-[9px] uppercase text-[var(--text-muted)]">
                      {SIZE_META[sz].label}
                    </div>
                    <div className="font-mono text-[10px] font-semibold uppercase text-[var(--text-primary)]">
                      {verdict === 'required' ? 'Required' : verdict === 'recommended' ? 'Recommended' : 'Optional'}
                    </div>
                  </div>
                );
              })}
            </section>

            {/* Failure-Mode Blast Radius + Infra Latency/Cost Hints */}
            <section className="flex flex-wrap items-center gap-2">
              <span className="rounded border border-[var(--status-err-border)] bg-[var(--status-err-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--status-err-text)] semantic-dot">
                Risk if skipped: {getBlastRadius(node)}
              </span>
              {INFRA_HINTS[node.id] && (
                <span className="rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-primary)]">
                  p99: {INFRA_HINTS[node.id].latency}
                </span>
              )}
            </section>

            {INFRA_HINTS[node.id] && (
              <section className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-node)] px-3 py-2 text-[11.5px] text-[var(--text-secondary)]">
                <span className="font-mono text-[9.5px] font-semibold uppercase text-[var(--status-warn-text)] semantic-dot">
                  Cost trap:{' '}
                </span>
                {INFRA_HINTS[node.id].costTrap}
              </section>
            )}

            {/* Plain-English Explanation with Inline Jargon Popovers */}
            <section>
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                What is this? (Hover underlined terms for analogies)
              </h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--text-body)]">
                <RichText text={node.plainSummary} enableGlossary />
              </p>
            </section>

            {/* Why It Matters */}
            <section className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] p-3">
              <h3 className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Why it matters in production
              </h3>
              <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--text-primary)]">
                <RichText text={node.whyItMatters} />
              </p>
            </section>

            {/* Who Works Here + Junior vs Senior */}
            <section className="space-y-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <Users className="h-3 w-3" aria-hidden="true" />
                <span>Who owns & touches this</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {node.who.map((roleId) => {
                  const role = ROLE_MAP[roleId];
                  return (
                    <span
                      key={roleId}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-0.5 text-[11px] text-[var(--text-body)]"
                    >
                      <span
                        className="semantic-dot h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: role?.accent ?? phase.accent }}
                        aria-hidden="true"
                      />
                      {role?.shortTitle ?? roleId}
                    </span>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-node)] p-2.5">
                  <div className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[var(--status-ok-text)] semantic-dot">
                    Junior / Fresher Focus
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    <RichText text={node.juniorTask} />
                  </p>
                </div>
                <div className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-node)] p-2.5">
                  <div className="font-mono text-[9.5px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Senior / Staff Focus
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    <RichText text={node.seniorTask} />
                  </p>
                </div>
              </div>
            </section>

            {/* Real-World Artifact */}
            <section>
              <div className="mb-1.5 flex items-center justify-between">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Real Artifact · {node.artifact.label}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(node.artifact.code)}
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                >
                  {copied ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <div className="overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)]">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3 py-1.5">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2 w-2 rounded-full bg-[var(--border-grid)]" />
                    <span className="h-2 w-2 rounded-full bg-[var(--border-grid)]" />
                    <span className="h-2 w-2 rounded-full bg-[var(--border-grid)]" />
                  </div>
                  <span className="font-mono text-[10px] text-[var(--text-muted)]">
                    {node.artifact.language}
                  </span>
                </div>
                <pre className="geist-scroll overflow-x-auto p-3 font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-body)]">
                  <code>{node.artifact.code}</code>
                </pre>
              </div>
            </section>

            {/* Standup / Interview Script */}
            <section className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-node)] p-3 space-y-2">
              <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                How to talk about this
              </div>
              <div className="text-[11.5px] leading-relaxed text-[var(--text-body)]">
                <span className="font-mono text-[9.5px] uppercase text-[var(--status-ok-text)] semantic-dot">Standup: </span>
                {getStandupScript(node).standup}
              </div>
              <div className="text-[11.5px] leading-relaxed text-[var(--text-body)]">
                <span className="font-mono text-[9.5px] uppercase text-[var(--text-secondary)]">Interview: </span>
                {getStandupScript(node).interview}
              </div>
            </section>

            {/* Personal / Team Notes & Tool Mapping (persisted locally) */}
            {onSaveNote && (
              <section className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-node)] p-3 space-y-2">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Team Notes & Custom Tooling (Saved Locally)
                </div>
                {onSaveToolOverride && (
                  <input
                    type="text"
                    value={toolOverride}
                    onChange={(e) => onSaveToolOverride(node.id, e.target.value)}
                    placeholder="Your team tool (e.g., Buildkite + ArgoCD)"
                    aria-label="Custom team tool for this node"
                    className="w-full rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                  />
                )}
                <textarea
                  rows={2}
                  value={noteText}
                  onChange={(e) => onSaveNote(node.id, e.target.value)}
                  placeholder="Add company-specific context, Slack channel, or dashboard URL..."
                  aria-label="Personal note for this node"
                  className="w-full rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11.5px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
                />
              </section>
            )}

            {/* Common Fresher Mistakes */}
            <section>
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--status-warn-text)] semantic-dot">
                <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                <span>Common Fresher Mistakes</span>
              </div>
              <ul className="space-y-1.5">
                {node.fresherMistakes.map((mistake, idx) => (
                  <li
                    key={idx}
                    className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-node)] px-3 py-2 text-[12px] leading-relaxed text-[var(--text-secondary)]"
                  >
                    <RichText text={mistake} />
                  </li>
                ))}
              </ul>
            </section>

            {/* Industry Tools */}
            <section>
              <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                <Wrench className="h-3 w-3" aria-hidden="true" />
                <span>Real Tools Used</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {node.tools.map((tool) => (
                  <span
                    key={tool}
                    className="font-mono rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] text-[var(--text-body)]"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </section>

            {/* Glossary Links */}
            {node.glossaryIds.length > 0 && (
              <section>
                <div className="mb-1.5 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>Key Terms</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {node.glossaryIds.map((gid) => {
                    const g = GLOSSARY_MAP[gid];
                    if (!g) return null;
                    return (
                      <button
                        key={gid}
                        type="button"
                        onClick={() => onJumpToGlossary(gid)}
                        className="rounded-full border border-[var(--border-grid)] bg-[var(--bg-node)] px-2.5 py-0.5 text-[11px] text-[var(--text-primary)] transition-colors hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)]"
                      >
                        {g.term}
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Upstream & Downstream */}
            <section className="space-y-2 border-t border-[var(--border-subtle)] pt-4">
              {incoming.length > 0 && (
                <div>
                  <div className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                    Upstream Inputs ({incoming.length})
                  </div>
                  <div className="flex flex-col gap-1">
                    {incoming.map((e) => {
                      const src = NODE_MAP[e.from];
                      if (!src) return null;
                      return (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => onSelectNode(src.id)}
                          className="flex items-center justify-between rounded border border-[var(--border-subtle)] bg-[var(--bg-node)] px-2.5 py-1.5 text-left text-[12px] text-[var(--text-body)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                        >
                          <span className="truncate">{src.title}</span>
                          <span className="font-mono ml-2 text-[10px] text-[var(--text-muted)]">
                            {src.shortCode}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {outgoing.length > 0 && (
                <div>
                  <div className="mb-1 flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    Downstream Handoffs ({outgoing.length})
                  </div>
                  <div className="flex flex-col gap-1">
                    {outgoing.map((e) => {
                      const dst = NODE_MAP[e.to];
                      if (!dst) return null;
                      return (
                        <button
                          key={e.id}
                          type="button"
                          onClick={() => onSelectNode(dst.id)}
                          className="flex items-center justify-between rounded border border-[var(--border-subtle)] bg-[var(--bg-node)] px-2.5 py-1.5 text-left text-[12px] text-[var(--text-body)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)]"
                        >
                          <span className="truncate">{dst.title}</span>
                          <span className="font-mono ml-2 text-[10px] text-[var(--text-muted)]">
                            {dst.shortCode}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </section>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
