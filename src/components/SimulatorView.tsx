import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Play,
  RotateCcw,
  CheckCircle2,
  XCircle,
  Loader2,
  Clock,
  Siren,
  ShieldAlert,
} from 'lucide-react';
import { PrTrainerLab } from './labs/PrTrainerLab';
import { YamlGeneratorLab } from './labs/YamlGeneratorLab';
import { GitStrategyLab } from './labs/GitStrategyLab';
import { HttpTraceLab } from './labs/HttpTraceLab';
import { DbMigrationLab } from './labs/DbMigrationLab';
import { GitCliLab } from './labs/GitCliLab';
import { SloCalculatorLab } from './labs/SloCalculatorLab';
import { PostMortemLab } from './labs/PostMortemLab';
import { PipelineBuilderLab } from './labs/PipelineBuilderLab';
import { InterviewSimLab } from './labs/InterviewSimLab';
import { NODE_MAP, SIZE_META, getSizeVerdict } from '../data';
import type { CompanySize } from '../types/production';

interface SimulatorViewProps {
  companySize: CompanySize;
}

interface PipelineStage {
  id: string;
  label: string;
  cmd: string;
  durationMs: number;
  okLog: string;
  failLog?: string;
}

const STAGE_NODE_MAP: Record<string, string> = {
  install: 'cicd-install',
  lint: 'cicd-lint-type',
  unit: 'cicd-unit',
  intg: 'cicd-integration',
  sast: 'cicd-sast',
  build: 'cicd-build',
  preview: 'cicd-preview',
  e2e: 'cicd-e2e',
  canary: 'cicd-canary',
  prod: 'cicd-bluegreen',
};

const PIPELINE_STAGES: PipelineStage[] = [
  { id: 'install', label: 'Install & Remote Cache', cmd: 'npm ci --prefer-offline', durationMs: 420, okLog: 'OK 1,428 pkgs restored · cache hit 91%' },
  { id: 'lint', label: 'Lint, Format & Typecheck', cmd: 'tsc --noEmit && eslint .', durationMs: 480, okLog: 'OK 0 errors · 0 warnings', failLog: 'FAIL src/checkout/total.ts:42: TS2322 Type string not assignable to number' },
  { id: 'unit', label: 'Unit Tests + Diff Coverage', cmd: 'vitest run --coverage', durationMs: 520, okLog: 'OK 184/184 passed · diff coverage 94.2%' },
  { id: 'intg', label: 'Integration (Testcontainers)', cmd: 'vitest run tests/integration', durationMs: 620, okLog: 'OK postgres:16 + redis:7 ephemeral clean' },
  { id: 'sast', label: 'SAST, Secret Scan & SBOM', cmd: 'gitleaks && trivy fs && syft', durationMs: 580, okLog: 'OK 0 secrets · 0 HIGH CVEs · sbom.json saved', failLog: 'BLOCKED gitleaks: stripe_live_key detected in src/config.ts:14 -> ROTATE KEY!' },
  { id: 'build', label: 'Build & Sign Image (Cosign)', cmd: 'docker buildx && cosign sign', durationMs: 560, okLog: 'OK sha256:9f2c8e signed (SLSA L3)' },
  { id: 'preview', label: 'Ephemeral Preview + Design QA', cmd: 'edge deploy --preview-pr-412', durationMs: 440, okLog: 'OK https://preview-pr-412.app.dev live' },
  { id: 'e2e', label: 'Staging E2E (Playwright)', cmd: 'playwright test --project=all', durationMs: 600, okLog: 'OK chromium + webkit checkout verified' },
  { id: 'canary', label: 'Canary Rollout (1% to 50%)', cmd: 'argo rollouts promote checkout', durationMs: 700, okLog: 'OK 5xx 0.01% · p95 142ms across 50% traffic', failLog: 'ALERT 5xx spiked to 4.8% at 10% canary -> AUTO-ROLLBACK to v3.4.2 triggered (18s)!' },
  { id: 'prod', label: 'Production Live (100%)', cmd: 'edge --prod && notify #releases', durationMs: 460, okLog: 'OK Live at prod-us-east (v3.5.0 · 100%)' },
];

type StageState = 'idle' | 'running' | 'passed' | 'failed' | 'rolledback';
type LabMode =
  | 'cicd'
  | 'http'
  | 'migration'
  | 'gitcli'
  | 'slo'
  | 'incident'
  | 'postmortem'
  | 'builder'
  | 'pr'
  | 'yaml'
  | 'git'
  | 'interview';

interface IncidentChoice {
  id: string;
  label: string;
  outcome: 'good' | 'bad';
  response: string;
  nextImpact: number;
  minutesAdded: number;
  resolved?: boolean;
}

interface IncidentScenario {
  id: string;
  label: string;
  initialImpact: number;
  steps: Array<{
    prompt: string;
    log: string;
    badBranchPrompt?: string;
    badBranchLog?: string;
    choices: IncidentChoice[];
  }>;
}

const INCIDENT_SCENARIOS: IncidentScenario[] = [
  {
    id: 'checkout-5xx',
    label: 'Checkout 5xx Spike',
    initialImpact: 4.8,
    steps: [
      {
        prompt: '14:12 UTC: PagerDuty fires! checkout-api 5xx jumped to 4.8% six minutes after deploy v3.5.0. Step 1?',
        log: '[ALERT SEV-1] checkout-api error burn rate 14x · ~1 in 20 payments failing',
        choices: [
          { id: 'rollback', label: 'Declare SEV-1 in #inc-204 & flip feature flag / instant rollback', outcome: 'good', response: 'IC @maya joins, flag flipped OFF in 8s. Errors fall immediately.', nextImpact: 0.4, minutesAdded: 3 },
          { id: 'debug-solo', label: 'Read source files silently for 30 min before acting', outcome: 'bad', response: 'Users failed checkout for 30 min while debugging silently. Mitigate FIRST!', nextImpact: 8.6, minutesAdded: 30 },
          { id: 'hotfix-direct', label: 'Push untested emergency patch straight to main bypassing CI', outcome: 'bad', response: 'Bypassing CI introduced a regression breaking cart-api too.', nextImpact: 24.0, minutesAdded: 18 },
        ],
      },
      {
        prompt: '14:15 UTC: 5xx rate returned to 0.02%. Next step?',
        log: '[METRICS] 5xx: 0.02% · p99: 151ms · Pending comms & follow-up',
        badBranchPrompt: 'Outage escalated! Error impact is still high. How do you stabilize and wrap up?',
        badBranchLog: '[ALERT SEV-1] Regression still active · Immediate mitigation & post-mortem required',
        choices: [
          { id: 'verify-comms', label: 'Roll back cleanly, post Statuspage update, monitor 15m green & schedule blameless post-mortem', outcome: 'good', response: 'Recovered safely and scheduled a blameless post-mortem with a CI guardrail ticket.', nextImpact: 0.0, minutesAdded: 15, resolved: true },
          { id: 'blame-junior', label: 'Close quietly and DM author to "be more careful next time"', outcome: 'bad', response: 'Without systemic guardrails, the exact outage will recur next month.', nextImpact: 2.0, minutesAdded: 45, resolved: true },
        ],
      },
    ],
  },
  {
    id: 'db-pool',
    label: 'DB Pool Exhausted',
    initialImpact: 12.4,
    steps: [
      {
        prompt: '09:04 UTC: Serverless traffic burst saturated Postgres max_connections (100/100)! Requests hang with timeout.',
        log: '[ALERT SEV-1] pg_stat_activity active=100 · pool wait > 5000ms',
        choices: [
          { id: 'pooler', label: 'Throttle non-critical cron jobs & route traffic through PgBouncer pooler', outcome: 'good', response: 'Active DB connections drop to 28/100 and p95 latency returns to 48ms!', nextImpact: 0.8, minutesAdded: 6 },
          { id: 'restart-db', label: 'Reboot primary Postgres instance blindly without shedding load', outcome: 'bad', response: 'Reconnecting thundering herd immediately re-exhausted 100/100 connections!', nextImpact: 32.0, minutesAdded: 22 },
        ],
      },
      {
        prompt: '09:10 UTC: Traffic stabilized. How do we stop this forever?',
        log: '[METRICS] Connections: 28/100 · Queue shedding active',
        badBranchPrompt: 'Restart triggered a thundering herd! Connections are pinned at 100/100 again. Next move?',
        badBranchLog: '[ALERT SEV-1] pg_stat_activity active=100 · Shed load and add PgBouncer NOW',
        choices: [
          { id: 'fix-perm', label: 'Shed traffic, enforce PgBouncer + statement_timeout + load test in CI + post-mortem', outcome: 'good', response: 'Recovered safely! Future spikes scale cleanly without melting Postgres.', nextImpact: 0.0, minutesAdded: 12, resolved: true },
          { id: 'bump-10k', label: 'Just bump max_connections to 5,000 and call it done', outcome: 'bad', response: 'Huge raw connection counts starve RAM and crash Postgres under burst load.', nextImpact: 9.0, minutesAdded: 35, resolved: true },
        ],
      },
    ],
  },
  {
    id: 'redis-evict',
    label: 'Redis Evicted Locks',
    initialImpact: 6.2,
    steps: [
      {
        prompt: '16:40 UTC: Memory hit 100% on Redis because a new cache key lacked TTL! Evictions wiped idempotency locks.',
        log: '[ALERT SEV-1] redis_evicted_keys +42k/min · memory=100% allkeys-lru',
        choices: [
          { id: 'split', label: 'Disable offending feature flag, flush ttl-less prefix safely, separate lock cluster', outcome: 'good', response: 'RAM drops to 38%, idempotency keys safe, zero duplicate charges!', nextImpact: 0.5, minutesAdded: 5 },
          { id: 'flushall', label: 'Run FLUSHALL on shared prod Redis immediately', outcome: 'bad', response: 'FLUSHALL nuked every active session & lock, causing global logout storm!', nextImpact: 41.0, minutesAdded: 25 },
        ],
      },
      {
        prompt: '16:45 UTC: Memory healthy. Permanent prevention?',
        log: '[METRICS] Redis RAM: 38% · Evictions: 0/min',
        badBranchPrompt: 'FLUSHALL cleared active sessions and locks! Pick the real permanent fix.',
        badBranchLog: '[ALERT SEV-1] Global auth storm · Session & idempotency stores MUST be isolated',
        choices: [
          { id: 'guard', label: 'Isolate cache vs lock Redis + lint rule requiring TTL on redis.set()', outcome: 'good', response: 'Recovered and separated critical lock storage from evictable cache.', nextImpact: 0.0, minutesAdded: 10, resolved: true },
          { id: 'disable-redis', label: 'Disable caching forever and hit Postgres directly for every request', outcome: 'bad', response: 'Dropping Redis altogether risks saturating primary Postgres under peak load.', nextImpact: 8.5, minutesAdded: 30, resolved: true },
        ],
      },
    ],
  },
  {
    id: 'dns-ttl',
    label: 'Bad DNS TTL Cutover',
    initialImpact: 18.0,
    steps: [
      {
        prompt: '11:22 UTC: Half the world still hits the retired load balancer IP because DNS TTL was 24 hours (86400s)!',
        log: '[ALERT SEV-1] Regional 502 spike on old-lb-eu · DNS propagation lagging',
        choices: [
          { id: 'proxy', label: 'Keep old LB warm and reverse-proxy traffic to the new origin until TTL expires', outcome: 'good', response: 'Instant zero-error bridge while global caches drain cleanly over 24h!', nextImpact: 0.3, minutesAdded: 7 },
          { id: 'delete-lb', label: 'Delete the old LB to save $20/day and tell users to clear DNS cache', outcome: 'bad', response: 'Users worldwide hit hard connection refused errors for 24 hours!', nextImpact: 50.0, minutesAdded: 60 },
        ],
      },
      {
        prompt: '11:29 UTC: Proxy healthy. Next migration rule?',
        log: '[METRICS] Global 200 OK: 99.97% · Legacy LB proxying cleanly',
        badBranchPrompt: 'Deleted LB is causing hard connection errors worldwide! How do you recover and prevent?',
        badBranchLog: '[ALERT SEV-1] Old IP refusing connections · Restore proxy & lower DNS TTL pre-migration',
        choices: [
          { id: 'ttl-runbook', label: 'Restore legacy LB proxy + update IaC runbook to lower TTL to 60s 48h beforehand', outcome: 'good', response: 'Runbook hardened! Future migrations flip cleanly in under 2 minutes.', nextImpact: 0.0, minutesAdded: 10, resolved: true },
          { id: 'wait-24h', label: 'Tell customers to reboot their routers and wait 24 hours', outcome: 'bad', response: 'Customers abandon checkout during a preventable 24-hour outage.', nextImpact: 38.0, minutesAdded: 60, resolved: true },
        ],
      },
    ],
  },
];

const LAB_TABS: Array<[LabMode, string]> = [
  ['cicd', 'CI/CD Runner'],
  ['http', 'HTTP Trace'],
  ['migration', 'DB Migration'],
  ['gitcli', 'Git CLI Lab'],
  ['slo', 'SLO Calc'],
  ['incident', 'SEV-1 Drills'],
  ['postmortem', 'Post-Mortem'],
  ['builder', 'Pipeline Quiz'],
  ['pr', 'PR Bug-Spotter'],
  ['yaml', 'YAML Gen'],
  ['git', 'Git Flows'],
  ['interview', 'Interview Sim'],
];

export function SimulatorView({ companySize }: SimulatorViewProps) {
  const [mode, setMode] = useState<LabMode>('cicd');

  // CI/CD state
  const [injectFault, setInjectFault] = useState<'none' | 'lint' | 'sast' | 'canary'>('none');
  const [stageStates, setStageStates] = useState<Record<string, StageState>>({});
  const [logs, setLogs] = useState<string[]>([
    '$ dev-palette ready · click "Run Pipeline" to simulate a real PR to Production flow',
  ]);
  const [running, setRunning] = useState(false);
  const timerRef = useRef<number[]>([]);

  // Incident multi-scenario state
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const scenario = INCIDENT_SCENARIOS[scenarioIdx];
  const [incStep, setIncStep] = useState(0);
  const [incImpact, setIncImpact] = useState(scenario.initialImpact);
  const [incMinutes, setIncMinutes] = useState(0);
  const [incHistory, setIncHistory] = useState<Array<{ choice: string; response: string; outcome: 'good' | 'bad' }>>([]);
  const [incDone, setIncDone] = useState(false);

  const clearTimers = useCallback(() => {
    for (const id of timerRef.current) {
      window.clearTimeout(id);
    }
    timerRef.current = [];
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const switchScenario = (idx: number) => {
    setScenarioIdx(idx);
    setIncStep(0);
    setIncImpact(INCIDENT_SCENARIOS[idx].initialImpact);
    setIncMinutes(0);
    setIncHistory([]);
    setIncDone(false);
  };

  const runPipeline = () => {
    clearTimers();
    setRunning(true);
    setStageStates({});
    setLogs(['$ git push origin feat/eng-412-dark-checkout', '-> Triggering GitHub Actions workflow ci-prod.yml...']);

    let elapsed = 220;
    let halted = false;

    for (const stage of PIPELINE_STAGES) {
      if (halted) break;
      const startAt = elapsed;
      const willFail = stage.id === injectFault;

      timerRef.current.push(
        window.setTimeout(() => {
          setStageStates((prev) => ({ ...prev, [stage.id]: 'running' }));
          setLogs((prev) => [...prev, `$ ${stage.cmd}`]);
        }, startAt)
      );

      elapsed += stage.durationMs;
      const endAt = elapsed;

      if (willFail) {
        halted = true;
        timerRef.current.push(
          window.setTimeout(() => {
            setStageStates((prev) => ({
              ...prev,
              [stage.id]: stage.id === 'canary' ? 'rolledback' : 'failed',
            }));
            setLogs((prev) => [
              ...prev,
              `✖ ${stage.failLog ?? 'FAILED'}`,
              stage.id === 'canary'
                ? '↩ Production protected at v3.4.2. Open #inc-204 & blameless post-mortem!'
                : '⛔ Pipeline halted! Main branch & production untouched: fix & re-push.',
            ]);
            setRunning(false);
          }, endAt)
        );
      } else {
        timerRef.current.push(
          window.setTimeout(() => {
            setStageStates((prev) => ({ ...prev, [stage.id]: 'passed' }));
            setLogs((prev) => [...prev, `  ${stage.okLog}`]);
          }, endAt)
        );
      }
      elapsed += 120;
    }

    if (!halted) {
      timerRef.current.push(
        window.setTimeout(() => {
          setLogs((prev) => [
            ...prev,
            '✓ Deploy complete! Watching Grafana SLO & PostHog funnel for 15m...',
          ]);
          setRunning(false);
        }, elapsed + 100)
      );
    }
  };

  const resetPipeline = () => {
    clearTimers();
    setRunning(false);
    setStageStates({});
    setLogs(['$ reset · ready to simulate again']);
  };

  const pickIncident = (choice: IncidentChoice) => {
    setIncImpact(choice.nextImpact);
    setIncMinutes((m) => m + choice.minutesAdded);
    setIncHistory((h) => [...h, { choice: choice.label, response: choice.response, outcome: choice.outcome }]);
    if (choice.resolved) setIncDone(true);
    else setIncStep((s) => Math.min(scenario.steps.length - 1, s + 1));
  };

  return (
    <div className="geist-scroll h-full overflow-y-auto bg-[var(--bg-void)]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <div className="border-b border-[var(--border-grid)] pb-5">
          <div className="font-mono-tabular text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
            Interactive Engineering Labs · {LAB_TABS.length} Hands-On Tools
          </div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
            Practice Real Production Workflows Safely
          </h2>
          <p className="mt-1 text-[13px] text-[var(--text-secondary)]">
            Trace requests, test migrations, run Git commands, calculate SLO budgets, survive 4 outages, and review PRs.
            {companySize !== 'all' && ` Tuned for ${SIZE_META[companySize].label} (${SIZE_META[companySize].team}).`}
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-1 rounded-md border border-[var(--border-grid)] bg-[var(--bg-panel)] p-1">
            {LAB_TABS.map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={mode === id}
                onClick={() => setMode(id)}
                className={`relative whitespace-nowrap rounded-[5px] px-2.5 py-1.5 text-[11.5px] font-medium transition-colors ${
                  mode === id ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {mode === id && (
                  <motion.span
                    layoutId="sim-mode-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded-[5px] bg-[var(--cta-bg)]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{label}</span>
              </button>
            ))}
          </div>
        </div>

        {mode === 'cicd' && (
          <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-6">
              <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
                <div className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
                  Chaos Scenario
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(
                    [
                      ['none', 'Clean Pass'],
                      ['lint', 'Inject Type Error'],
                      ['sast', 'Leak Secret Key'],
                      ['canary', 'Canary 5xx Spike'],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      disabled={running}
                      onClick={() => setInjectFault(id)}
                      className={`rounded-full px-3 py-1 text-[11.5px] font-medium transition-colors disabled:opacity-50 ${
                        injectFault === id
                          ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                          : 'border border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="mt-4 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={running}
                    onClick={runPipeline}
                    className="inline-flex items-center gap-2 rounded-md bg-[var(--cta-bg)] px-4 py-2 text-[12.5px] font-semibold text-[var(--cta-text)] hover:opacity-90 disabled:opacity-50"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                    {running ? 'Running Pipeline...' : 'Run Pipeline'}
                  </button>
                  <button
                    type="button"
                    onClick={resetPipeline}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-3 py-2 text-[12px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset
                  </button>
                </div>
              </div>

              <ol className="space-y-1.5">
                {PIPELINE_STAGES.map((stage, i) => {
                  const st = stageStates[stage.id] ?? 'idle';
                  return (
                    <li
                      key={stage.id}
                      className={`flex items-center justify-between gap-2 rounded-md border px-3 py-2 text-[12px] transition-colors ${
                        st === 'running'
                          ? 'border-[var(--text-primary)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                          : st === 'failed' || st === 'rolledback'
                            ? 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] text-[var(--status-err-text)] semantic-dot'
                            : st === 'passed'
                              ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--text-primary)] semantic-dot'
                              : 'border-[var(--border-subtle)] bg-[var(--bg-panel)] text-[var(--text-secondary)]'
                      }`}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span className="font-mono-tabular shrink-0 text-[10px] text-[var(--text-muted)]">
                          {String(i + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate font-medium">{stage.label}</span>
                        {companySize !== 'all' && STAGE_NODE_MAP[stage.id] && NODE_MAP[STAGE_NODE_MAP[stage.id]] && (() => {
                          const v = getSizeVerdict(NODE_MAP[STAGE_NODE_MAP[stage.id]], companySize);
                          return (
                            <span className="shrink-0 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-1 py-0.5 font-mono text-[8.5px] uppercase text-[var(--text-muted)]">
                              {v === 'required' ? 'REQ' : v === 'recommended' ? 'REC' : 'OPT'}
                            </span>
                          );
                        })()}
                      </span>

                      <span className="font-mono flex shrink-0 items-center gap-1.5 text-[10.5px] uppercase">
                        {st === 'running' && <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                        {st === 'passed' && <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />}
                        {(st === 'failed' || st === 'rolledback') && <XCircle className="h-3.5 w-3.5 text-[var(--status-err-text)] semantic-dot" aria-hidden="true" />}
                        {st === 'idle' && <Clock className="h-3.5 w-3.5 text-[var(--text-muted)]" aria-hidden="true" />}
                        {st}
                      </span>
                    </li>
                  );
                })}
              </ol>
            </div>

            <div className="flex flex-col overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] lg:col-span-6">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3.5 py-2.5">
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-grid)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-grid)]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[var(--border-grid)]" />
                </div>
                <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                  deploy-cli v4.2 · github-actions
                </span>
              </div>
              <div aria-live="polite" className="geist-scroll min-h-[420px] flex-1 overflow-y-auto p-4 font-mono text-[12px] leading-relaxed">
                {logs.map((line, i) => {
                  const isOk = line.startsWith('  OK') || line.startsWith('✓');
                  const isErr = line.startsWith('✖') || line.startsWith('⛔');
                  const isCmd = line.startsWith('$');
                  const isRollback = line.startsWith('↩');
                  return (
                    <div
                      key={i}
                      className={
                        isErr
                          ? 'text-[var(--status-err-text)] semantic-dot'
                          : isRollback
                            ? 'text-[var(--status-warn-text)] semantic-dot'
                            : isOk
                              ? 'text-[var(--status-ok-text)] semantic-dot'
                              : isCmd
                                ? 'mt-2 text-[var(--text-primary)]'
                                : 'text-[var(--text-secondary)]'
                      }
                    >
                      {line}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {mode === 'http' && <HttpTraceLab />}
        {mode === 'migration' && <DbMigrationLab />}
        {mode === 'gitcli' && <GitCliLab />}
        {mode === 'slo' && <SloCalculatorLab />}
        {mode === 'postmortem' && <PostMortemLab />}
        {mode === 'builder' && <PipelineBuilderLab />}

        {mode === 'incident' && (
          <div className="mt-6 space-y-5">
            <div className="flex flex-wrap gap-1.5">
              {INCIDENT_SCENARIOS.map((sc, i) => (
                <button
                  key={sc.id}
                  type="button"
                  aria-pressed={scenarioIdx === i}
                  onClick={() => switchScenario(i)}
                  className={`rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors ${
                    scenarioIdx === i
                      ? 'bg-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border border-[var(--border-grid)] bg-[var(--bg-panel)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Error / Impact Rate</div>
                <div className={`font-mono-tabular mt-1 text-2xl font-semibold ${incImpact > 1 ? 'text-[var(--status-err-text)] semantic-dot' : 'text-[var(--status-ok-text)] semantic-dot'}`}>
                  {incImpact.toFixed(2)}%
                </div>
              </div>
              <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Elapsed Time (MTTR)</div>
                <div className="font-mono-tabular mt-1 text-2xl font-semibold text-[var(--text-primary)]">{incMinutes} min</div>
              </div>
              <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
                <div className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">Incident Status</div>
                <div className="mt-1 flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
                  {incDone ? (
                    incImpact > 0 || incHistory[incHistory.length - 1]?.outcome === 'bad' ? (
                      <>
                        <ShieldAlert className="h-5 w-5 text-[var(--status-warn-text)] semantic-dot" aria-hidden="true" />
                        Caveats ({incImpact.toFixed(1)}% impact)
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-5 w-5 text-[var(--status-ok-text)] semantic-dot" aria-hidden="true" />
                        Resolved
                      </>
                    )
                  ) : (
                    <>
                      <Siren className="h-5 w-5 text-[var(--status-err-text)] semantic-dot" aria-hidden="true" />
                      SEV-1 Active
                    </>
                  )}
                </div>
              </div>
            </div>

            {incHistory.length > 0 && (
              <div className="space-y-2">
                {incHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className={`rounded-lg border p-3.5 text-[12.5px] ${
                      item.outcome === 'good'
                        ? 'border-[var(--status-ok-border)] bg-[var(--status-ok-bg)] text-[var(--status-ok-text)] semantic-dot'
                        : 'border-[var(--status-err-border)] bg-[var(--status-err-bg)] text-[var(--status-err-text)] semantic-dot'
                    }`}
                  >
                    <div className="font-medium text-[var(--text-primary)]">You chose: {item.choice}</div>
                    <p className="mt-1 text-[12px] opacity-90">{item.response}</p>
                  </div>
                ))}
              </div>
            )}

            {!incDone ? (
              <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5">
                <div className="flex items-center gap-2 font-mono text-[11px] text-[var(--status-err-text)] semantic-dot">
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  {incHistory[incHistory.length - 1]?.outcome === 'bad' && scenario.steps[incStep].badBranchLog
                    ? scenario.steps[incStep].badBranchLog
                    : scenario.steps[incStep].log}
                </div>
                <h3 className="mt-3 text-[16px] font-semibold text-[var(--text-primary)]">
                  {incHistory[incHistory.length - 1]?.outcome === 'bad' && scenario.steps[incStep].badBranchPrompt
                    ? scenario.steps[incStep].badBranchPrompt
                    : scenario.steps[incStep].prompt}
                </h3>
                <div className="mt-4 grid grid-cols-1 gap-2.5">
                  {scenario.steps[incStep].choices.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => pickIncident(c)}
                      className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-4 py-3 text-left text-[13px] text-[var(--text-primary)] transition-colors hover:border-[var(--cta-bg)] hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)]"
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="rounded-lg border border-[var(--cta-bg)] bg-[var(--cta-bg)] p-5 text-[var(--cta-text)]">
                <h3 className="text-lg font-semibold">Drill Complete (MTTR: {incMinutes} min)</h3>
                <p className="mt-1 text-[13px] opacity-80">
                  Core SRE lesson: restore customers FIRST via flag kill or rollback, communicate honestly, and turn root causes into automated guardrails rather than blaming people.
                </p>
                <button
                  type="button"
                  onClick={() => switchScenario(scenarioIdx)}
                  className="mt-4 inline-flex items-center gap-2 rounded-md border border-[var(--cta-border)] bg-[var(--cta-text)] px-4 py-2 text-[12px] font-semibold text-[var(--cta-bg)]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Replay Scenario
                </button>
              </div>
            )}
          </div>
        )}

        {mode === 'pr' && <PrTrainerLab />}
        {mode === 'yaml' && <YamlGeneratorLab companySize={companySize} />}
        {mode === 'git' && <GitStrategyLab companySize={companySize} />}
        {mode === 'interview' && <InterviewSimLab />}
      </div>
    </div>
  );
}
