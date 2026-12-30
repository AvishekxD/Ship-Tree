import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, RotateCcw, Eye, Bug, MessageSquare } from 'lucide-react';

type BugKind = 'secret' | 'authz' | 'nplus1' | 'xss' | 'promise';

interface DiffLine {
  num: number;
  code: string;
  kind: 'ctx' | 'add';
  bugId?: string;
}

interface PlantedBug {
  id: string;
  line: number;
  category: BugKind;
  title: string;
  explanation: string;
  fix: string;
}

const BUG_OPTIONS: Array<{ id: BugKind; label: string }> = [
  { id: 'secret', label: 'Leaked Secret' },
  { id: 'authz', label: 'Missing AuthZ' },
  { id: 'nplus1', label: 'N+1 Query' },
  { id: 'xss', label: 'XSS Injection' },
  { id: 'promise', label: 'Unhandled Promise' },
];

const DIFF_LINES: DiffLine[] = [
  { num: 1, kind: 'ctx', code: '// PR #418: Add invoice receipt summary endpoint & banner' },
  { num: 2, kind: 'ctx', code: "import Stripe from 'stripe';" },
  { num: 3, kind: 'add', code: "const stripe = new Stripe('sk_live_51Nx92FakeKeyDoNotShip');", bugId: 'b1' },
  { num: 4, kind: 'ctx', code: '' },
  { num: 5, kind: 'add', code: 'export async function getReceipt(req: Request, orderId: string) {' },
  { num: 6, kind: 'add', code: '  const order = await db.orders.findUnique({ where: { id: orderId } });', bugId: 'b2' },
  { num: 7, kind: 'add', code: '  if (!order) return null;' },
  { num: 8, kind: 'ctx', code: '' },
  { num: 9, kind: 'add', code: '  const items = [];' },
  { num: 10, kind: 'add', code: '  for (const line of order.lineIds) {' },
  { num: 11, kind: 'add', code: '    const product = await db.products.findUnique({ where: { id: line } });', bugId: 'b3' },
  { num: 12, kind: 'add', code: '    items.push(product);' },
  { num: 13, kind: 'add', code: '  }' },
  { num: 14, kind: 'ctx', code: '' },
  { num: 15, kind: 'add', code: '  auditLog.write({ event: "receipt.viewed", orderId });', bugId: 'b4' },
  { num: 16, kind: 'add', code: '  return { order, items };' },
  { num: 17, kind: 'add', code: '}' },
  { num: 18, kind: 'ctx', code: '' },
  { num: 19, kind: 'add', code: 'export function ReceiptNote({ noteHtml }: { noteHtml: string }) {' },
  { num: 20, kind: 'add', code: '  return <div dangerouslySetInnerHTML={{ __html: noteHtml }} />;', bugId: 'b5' },
  { num: 21, kind: 'add', code: '}' },
];

const BUGS: Record<string, PlantedBug> = {
  b1: {
    id: 'b1',
    line: 3,
    category: 'secret',
    title: 'Hardcoded live API secret',
    explanation: 'A live Stripe key committed to Git can be scraped forever from history. Read from env/Vault and rotate immediately.',
    fix: "const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);",
  },
  b2: {
    id: 'b2',
    line: 6,
    category: 'authz',
    title: 'Missing orgId / owner AuthZ check (IDOR)',
    explanation: 'Any logged-in user can pass another customer orderId and read their receipt. Always filter by session orgId server-side.',
    fix: 'const order = await db.orders.findFirst({ where: { id: orderId, orgId: req.session.orgId } });',
  },
  b3: {
    id: 'b3',
    line: 11,
    category: 'nplus1',
    title: 'N+1 SQL query inside loop',
    explanation: 'An order with 50 lines fires 50 sequential DB queries instead of 1 batch query, spiking p95 latency and saturating pool connections.',
    fix: 'const items = await db.products.findMany({ where: { id: { in: order.lineIds } } });',
  },
  b4: {
    id: 'b4',
    line: 15,
    category: 'promise',
    title: 'Floating unhandled promise',
    explanation: 'Calling an async audit write without await/catch can silently drop compliance events or trigger unhandledRejection crashes.',
    fix: 'await auditLog.write({ event: "receipt.viewed", orderId });',
  },
  b5: {
    id: 'b5',
    line: 20,
    category: 'xss',
    title: 'Unsanitized HTML (XSS risk)',
    explanation: 'Injecting raw user HTML allows attackers to execute JavaScript in other users browsers and hijack sessions.',
    fix: 'return <p>{noteHtml}</p>; // render as plain text, or sanitize strictly with DOMPurify',
  },
};

export function PrTrainerLab() {
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [showHints, setShowHints] = useState(false);

  const lineObj = selectedLine ? DIFF_LINES.find((l) => l.num === selectedLine) : null;
  const totalBugs = Object.keys(BUGS).length;

  const submitComment = (kind: BugKind) => {
    if (!lineObj) return;
    if (!lineObj.bugId) {
      setFeedback({ ok: false, text: `Line ${lineObj.num} looks clean. Try clicking a suspicious added line (+).` });
      return;
    }
    const bug = BUGS[lineObj.bugId];
    if (bug.category !== kind) {
      setFeedback({ ok: false, text: `Good eye on line ${lineObj.num}! That line IS risky, but try a different bug category.` });
      return;
    }
    if (!foundIds.includes(bug.id)) {
      setFoundIds((prev) => [...prev, bug.id]);
    }
    setFeedback({ ok: true, text: `Spot on! Caught "${bug.title}" on line ${bug.line}.` });
  };

  const reset = () => {
    setSelectedLine(null);
    setFoundIds([]);
    setFeedback(null);
    setShowHints(false);
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
      {/* Diff View */}
      <div className="overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3.5 py-2.5">
          <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--text-primary)]">
            <Bug className="h-3.5 w-3.5" aria-hidden="true" />
            <span>PR #418 · checkout-receipt.tsx</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono-tabular rounded bg-[var(--cta-bg)] px-2 py-0.5 text-[10px] font-semibold text-[var(--cta-text)]">
              Found {foundIds.length} / {totalBugs}
            </span>
            <button
              type="button"
              onClick={() => setShowHints((h) => !h)}
              aria-pressed={showHints}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Eye className="h-3 w-3" aria-hidden="true" />
              {showHints ? 'Hide Hints' : 'Hints'}
            </button>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>
        </div>

        <div className="geist-scroll overflow-x-auto py-2 font-mono text-[11.5px] leading-relaxed">
          <div className="min-w-max">
          {DIFF_LINES.map((line) => {
            const isFound = line.bugId ? foundIds.includes(line.bugId) : false;
            const isSelected = selectedLine === line.num;
            const isHint = showHints && Boolean(line.bugId) && !isFound;

            return (
              <button
                key={line.num}
                type="button"
                onClick={() => {
                  setSelectedLine(line.num);
                  setFeedback(null);
                }}
                className={`flex min-w-full items-center pl-3 pr-4 py-0.5 text-left transition-colors ${
                  isSelected
                    ? 'bg-[var(--bg-elevated)] ring-1 ring-inset ring-[var(--text-primary)]'
                    : isFound
                      ? 'bg-[var(--status-ok-bg)]'
                      : isHint
                        ? 'bg-[var(--status-err-bg)]'
                        : 'hover:bg-[var(--bg-surface)]'
                }`}
              >
                <span className="font-mono-tabular w-7 shrink-0 select-none text-[10px] text-[var(--text-muted)]">
                  {line.num}
                </span>
                <span className="w-4 shrink-0 select-none text-[var(--text-muted)]">
                  {line.kind === 'add' ? '+' : ' '}
                </span>
                <span className="flex-1 whitespace-pre text-[var(--text-body)]">{line.code}</span>
                {isFound && (
                  <CheckCircle2 className="ml-2 h-3.5 w-3.5 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-label="Caught" />
                )}
                {isHint && (
                  <span className="ml-2 shrink-0 rounded border border-[var(--status-err-border)] bg-[var(--status-err-bg)] px-1 text-[9px] font-semibold text-[var(--status-err-text)] semantic-dot">
                    SUSPECT
                  </span>
                )}
              </button>
            );
          })}
          </div>
        </div>
      </div>

      {/* Review Comment Composer & Caught Bugs */}
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
            <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" />
            {selectedLine ? `Leave comment on line ${selectedLine}` : 'Click any line in the diff'}
          </div>
          <p className="mt-1 text-[12px] text-[var(--text-secondary)]">
            Spot all 5 production bugs like a senior code reviewer before approving this PR.
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {BUG_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                disabled={!selectedLine}
                onClick={() => submitComment(opt.id)}
                className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-[11.5px] font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--cta-bg)] hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Flag: {opt.label}
              </button>
            ))}
          </div>

          {feedback && (
            <motion.div
              aria-live="polite"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              className={`mt-3 rounded-md border px-3 py-2 text-[12px] ${
                feedback.ok
                  ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok-text)]'
                  : 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] text-[var(--status-err-text)]'
              }`}
            >
              {feedback.text}
            </motion.div>
          )}
        </div>

        {/* Explained Caught Bugs */}
        <div className="space-y-2.5">
          {foundIds.length === 0 ? (
            <div className="rounded-lg border border-dashed border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 text-center text-[12px] text-[var(--text-muted)]">
              No bugs caught yet. Click any suspicious added line (+) in the diff, or toggle Hints if stuck.
            </div>
          ) : (
            foundIds.map((id) => {
              const bug = BUGS[id];
              return (
                <motion.div
                  key={id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[12.5px] font-semibold text-[var(--text-primary)]">
                      L{bug.line}: {bug.title}
                    </span>
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />
                  </div>
                  <p className="mt-1 text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                    {bug.explanation}
                  </p>
                  <pre className="mt-2 overflow-x-auto rounded border border-[var(--border-subtle)] bg-[var(--bg-code)] p-2 font-mono text-[10.5px] whitespace-pre-wrap break-words text-[var(--status-ok-text)] semantic-dot">
                    <code>{bug.fix}</code>
                  </pre>
                </motion.div>
              );
            })
          )}
        </div>

        {foundIds.length === totalBugs && (
          <div className="rounded-lg border border-[var(--cta-bg)] bg-[var(--cta-bg)] p-4 text-[var(--cta-text)]">
            <div className="text-[14px] font-semibold">5 / 5 Caught: Senior-Level Review!</div>
            <p className="mt-1 text-[12px] opacity-80">
              You blocked a live secret leak, cross-org data breach, DB melt, lost audit trail, and XSS before it hit main.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
