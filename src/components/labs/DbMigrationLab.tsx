import { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';

interface MigrationPhase {
  step: string;
  title: string;
  dbCols: string[];
  v1Pods: string;
  v2Pods: string;
  safe: boolean;
  summary: string;
  sql: string;
}

const EXPAND_CONTRACT: MigrationPhase[] = [
  {
    step: '01',
    title: 'Expand (Add nullable column)',
    dbCols: ['id', 'name (NOT NULL)', 'full_name (NULL)'],
    v1Pods: 'Reads/writes "name" (100% healthy)',
    v2Pods: 'Not deployed yet',
    safe: true,
    summary: 'Add the new column as nullable with no long table rewrite lock (only a brief metadata lock). Existing v1 pods ignore it safely.',
    sql: 'ALTER TABLE users ADD COLUMN full_name TEXT NULL;',
  },
  {
    step: '02',
    title: 'Dual-Write (Deploy v2)',
    dbCols: ['id', 'name (NOT NULL)', 'full_name (NULL)'],
    v1Pods: 'Draining: writes "name" only',
    v2Pods: 'Rolling in: writes BOTH "name" & "full_name"',
    safe: true,
    summary: 'During rolling deploy, old v1 and new v2 pods coexist seamlessly with zero 500 errors. Write both columns on INSERT and UPDATE.',
    sql: `INSERT INTO users (name, full_name) VALUES ($1, $1);\nUPDATE users SET name = $1, full_name = $1 WHERE id = $2;`,
  },
  {
    step: '03',
    title: 'Backfill (Small batches)',
    dbCols: ['id', 'name (NOT NULL)', 'full_name (populated)'],
    v1Pods: '0% traffic (retired)',
    v2Pods: '100% traffic writing both columns',
    safe: true,
    summary: 'Backfill old rows in throttled 1,000-row chunks so replica lag stays flat and live writes never stall.',
    sql: `UPDATE users SET full_name = name\nWHERE id IN (SELECT id FROM users WHERE full_name IS NULL LIMIT 1000);`,
  },
  {
    step: '04',
    title: 'Switch Reads to New Column',
    dbCols: ['id', 'name (legacy)', 'full_name (active)'],
    v1Pods: '0%',
    v2Pods: 'v3 reads "full_name" exclusively',
    safe: true,
    summary: 'Watch error dashboards for 24 to 72 hours while keeping "name" intact for instant rollback.',
    sql: 'SELECT id, full_name FROM users WHERE id = $1;',
  },
  {
    step: '05',
    title: 'Contract (Drop old column)',
    dbCols: ['id', 'full_name (NOT NULL)'],
    v1Pods: '0%',
    v2Pods: '100% healthy on clean schema',
    safe: true,
    summary: 'After verifying zero reads of "name", validate NOT NULL without blocking writes, then drop the legacy column.',
    sql: `ALTER TABLE users ADD CONSTRAINT full_name_not_null CHECK (full_name IS NOT NULL) NOT VALID;\nALTER TABLE users VALIDATE CONSTRAINT full_name_not_null;\nALTER TABLE users ALTER COLUMN full_name SET NOT NULL;\nALTER TABLE users DROP COLUMN name;`,
  },
];

const NAIVE_STEP: MigrationPhase = {
  step: '!',
  title: 'Naive 1-Step Rename (OUTAGE!)',
  dbCols: ['id', 'full_name (renamed)'],
  v1Pods: 'CRASHING: column "name" does not exist (500!)',
  v2Pods: 'Still starting up...',
  safe: false,
  summary: 'Renaming a column in one deploy instantly breaks every still-running v1 pod during rolling cutover.',
  sql: 'ALTER TABLE users RENAME COLUMN name TO full_name; -- 500s everywhere!',
};

export function DbMigrationLab() {
  const [idx, setIdx] = useState(0);
  const [naiveMode, setNaiveMode] = useState(false);

  const active = naiveMode ? NAIVE_STEP : EXPAND_CONTRACT[idx];

  return (
    <div className="mt-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
        <div className="flex flex-wrap gap-1.5">
          {EXPAND_CONTRACT.map((p, i) => (
            <button
              key={p.step}
              type="button"
              aria-pressed={!naiveMode && idx === i}
              onClick={() => {
                setNaiveMode(false);
                setIdx(i);
              }}
              className={`font-mono rounded-full px-3 py-1 text-[11px] transition-colors ${
                !naiveMode && idx === i
                  ? 'bg-[var(--cta-bg)] font-semibold text-[var(--cta-text)]'
                  : 'border border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {p.step} {p.title.split(' ')[0]}
            </button>
          ))}
        </div>

        <button
          type="button"
          aria-pressed={naiveMode}
          onClick={() => setNaiveMode((v) => !v)}
          className={`rounded-md border px-3 py-1.5 font-mono text-[11px] font-semibold transition-colors ${
            naiveMode
              ? 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] text-[var(--status-err-text)] semantic-dot'
              : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          {naiveMode ? 'Exit Naive Crash Mode' : 'Show Naive 1-Step Crash'}
        </button>
      </div>

      <motion.div
        key={naiveMode ? 'naive' : active.step}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 gap-4 lg:grid-cols-12"
      >
        <div className="space-y-4 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-7">
          <div className="flex items-center gap-2">
            {active.safe ? (
              <CheckCircle2 className="h-4.5 w-4.5 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />
            ) : (
              <AlertTriangle className="h-4.5 w-4.5 text-[var(--status-err-text)] semantic-dot" aria-hidden="true" />
            )}
            <h3 className="text-lg font-semibold text-[var(--text-primary)]">{active.title}</h3>
          </div>
          <p className="text-[13px] leading-relaxed text-[var(--text-body)]">{active.summary}</p>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className={`rounded-md border p-3 ${active.safe ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] semantic-dot' : 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] semantic-dot'}`}>
              <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Running v1 Pods</div>
              <div className="mt-1 text-[12px] font-medium text-[var(--text-primary)]">{active.v1Pods}</div>
            </div>
            <div className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] p-3">
              <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">New v2/v3 Pods</div>
              <div className="mt-1 text-[12px] font-medium text-[var(--text-primary)]">{active.v2Pods}</div>
            </div>
          </div>

          <pre className="overflow-x-auto rounded-md border border-[var(--border-grid)] bg-[var(--bg-code)] p-3 font-mono text-[11.5px] whitespace-pre-wrap break-words text-[var(--text-body)]">
            <code>{active.sql}</code>
          </pre>
        </div>

        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-5">
          <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
            Live Postgres Schema: users
          </div>
          <div className="mt-3 space-y-2">
            {active.dbCols.map((col) => (
              <div
                key={col}
                className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-code)] px-3 py-2 font-mono text-[12px] text-[var(--text-primary)]"
              >
                {col}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {!naiveMode && (
        <div className="flex items-center justify-between">
          <button
            type="button"
            disabled={idx === 0}
            onClick={() => setIdx((i) => Math.max(0, i - 1))}
            className="inline-flex items-center gap-2 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3.5 py-2 text-[12px] text-[var(--text-primary)] disabled:opacity-35"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Previous Phase
          </button>
          <button
            type="button"
            disabled={idx === EXPAND_CONTRACT.length - 1}
            onClick={() => setIdx((i) => Math.min(EXPAND_CONTRACT.length - 1, i + 1))}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-3.5 py-2 text-[12px] font-semibold text-[var(--cta-text)] disabled:opacity-35"
          >
            Next Phase
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
