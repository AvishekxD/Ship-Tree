import { useMemo, useRef, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Copy, Check, Download } from 'lucide-react';
import { downloadBlob } from '../../lib/storage';
import type { CompanySize } from '../../types/production';

type StackId = 'vite' | 'nextjs' | 'go' | 'python';

const STACKS: Array<{ id: StackId; label: string; setup: string; typecheck: string; unit: string; build: string }> = [
  {
    id: 'vite',
    label: 'Vite + React',
    setup: `      - uses: actions/setup-node@v4\n        with: { node-version: 22, cache: npm }\n      - run: npm ci`,
    typecheck: `      - run: npx tsc --noEmit\n      - run: npm run lint`,
    unit: `      - run: npx vitest run --coverage`,
    build: `      - run: npm run build`,
  },
  {
    id: 'nextjs',
    label: 'Next.js + Postgres',
    setup: `      - uses: actions/setup-node@v4\n        with: { node-version: 22, cache: npm }\n      - run: npm ci`,
    typecheck: `      - run: npx tsc --noEmit\n      - run: npm run lint`,
    unit: `      - run: npm test -- --ci`,
    build: `      - run: npm run build`,
  },
  {
    id: 'go',
    label: 'Go Microservice',
    setup: `      - uses: actions/setup-go@v5\n        with: { go-version: '1.24' }\n      - run: go mod download`,
    typecheck: `      - run: go vet ./...\n      - uses: golangci/golangci-lint-action@v6`,
    unit: `      - run: go test -race -cover ./...`,
    build: `      - run: go build -o bin/server ./cmd/server`,
  },
  {
    id: 'python',
    label: 'Python FastAPI',
    setup: `      - uses: actions/setup-python@v5\n        with: { python-version: '3.12' }\n      - run: pip install -r requirements.txt`,
    typecheck: `      - run: ruff check .\n      - run: mypy src`,
    unit: `      - run: pytest --cov=src`,
    build: `      - run: python -m compileall src`,
  },
];

const GATES = [
  { id: 'typecheck', label: 'Lint & Typecheck' },
  { id: 'unit', label: 'Unit Tests' },
  { id: 'integration', label: 'Testcontainers Integration' },
  { id: 'sast', label: 'SAST & Gitleaks Secret Scan' },
  { id: 'sbom', label: 'SBOM & Trivy CVE Scan' },
  { id: 'sign', label: 'Docker Build + Cosign Sign' },
  { id: 'e2e', label: 'Playwright E2E Smoke' },
  { id: 'canary', label: 'Canary Rollout Approval' },
] as const;

type GateId = (typeof GATES)[number]['id'];

const SIZE_GATES: Record<CompanySize, GateId[]> = {
  all: ['typecheck', 'unit', 'sast', 'e2e'],
  startup: ['typecheck', 'unit', 'sast'],
  scaleup: ['typecheck', 'unit', 'integration', 'sast', 'e2e'],
  enterprise: ['typecheck', 'unit', 'integration', 'sast', 'sbom', 'sign', 'e2e', 'canary'],
};

export function YamlGeneratorLab({ companySize = 'all' }: { companySize?: CompanySize }) {
  const [stack, setStack] = useState<StackId>('vite');
  const [enabled, setEnabled] = useState<Set<GateId>>(
    () => new Set(SIZE_GATES[companySize])
  );
  const [copied, setCopied] = useState<'idle' | 'ok' | 'err'>('idle');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setEnabled(new Set(SIZE_GATES[companySize]));
  }, [companySize]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const toggleGate = (id: GateId) => {
    setEnabled((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const yaml = useMemo(() => {
    const s = STACKS.find((x) => x.id === stack)!;
    const blocks: string[] = [
      `name: Production CI/CD (${s.label})`,
      ``,
      `on:`,
      `  pull_request:`,
      `  push:`,
      `    branches: [main]`,
      ``,
      `concurrency:`,
      `  group: \${{ github.workflow }}-\${{ github.ref }}`,
      `  cancel-in-progress: \${{ github.event_name == 'pull_request' }}`,
      ``,
      `permissions:`,
      `  contents: read`,
      ...(enabled.has('sign') ? [`  id-token: write`, `  packages: write`] : []),
      ``,
      `jobs:`,
      `  verify:`,
      `    runs-on: ubuntu-latest`,
      `    steps:`,
      `      - uses: actions/checkout@v4`,
      s.setup,
    ];

    if (enabled.has('typecheck')) blocks.push(s.typecheck);
    if (enabled.has('unit')) blocks.push(s.unit);
    if (enabled.has('integration')) {
      blocks.push(`      - name: Integration tests (ephemeral DB)\n        run: echo "Run Testcontainers suite against Postgres/Redis"`);
    }
    blocks.push(s.build);

    if (enabled.has('sast')) {
      blocks.push(``, `  security_scan:`, `    runs-on: ubuntu-latest`, `    steps:`, `      - uses: actions/checkout@v4`, `        with: { fetch-depth: 0 }`, `      - uses: gitleaks/gitleaks-action@v2`, `      - uses: returntocorp/semgrep-action@v1`);
    }

    if (enabled.has('sbom')) {
      blocks.push(``, `  sbom_and_cve:`, `    runs-on: ubuntu-latest`, `    steps:`, `      - uses: actions/checkout@v4`, `      - uses: anchore/sbom-action@v0`, `      - uses: aquasecurity/trivy-action@0.28.0`, `        with: { severity: 'HIGH,CRITICAL', exit-code: '1' }`);
    }

    if (enabled.has('sign')) {
      blocks.push(
        ``,
        `  build_and_sign:`,
        `    needs: [verify]`,
        `    runs-on: ubuntu-latest`,
        `    steps:`,
        `      - uses: actions/checkout@v4`,
        `      - uses: docker/login-action@v3`,
        `        with:`,
        `          registry: ghcr.io`,
        `          username: \${{ github.actor }}`,
        `          password: \${{ secrets.GITHUB_TOKEN }}`,
        `      - uses: sigstore/cosign-installer@v3`,
        `      - run: docker build -t ghcr.io/org/app:\${{ github.sha }} .`,
        `      - run: docker push ghcr.io/org/app:\${{ github.sha }}`,
        `      - run: cosign sign --yes ghcr.io/org/app:\${{ github.sha }}`
      );
    }

    if (enabled.has('e2e')) {
      blocks.push(
        ``,
        `  e2e_smoke:`,
        `    needs: [verify]`,
        `    runs-on: ubuntu-latest`,
        `    steps:`,
        `      - uses: actions/checkout@v4`,
        `      - uses: actions/setup-node@v4`,
        `        with: { node-version: 22 }`,
        `      - run: npm ci && npx playwright install --with-deps chromium`,
        `      - run: BASE_URL=https://staging.example.com npx playwright test --project=chromium`
      );
    }

    if (enabled.has('canary')) {
      const deployNeeds = [
        'verify',
        enabled.has('sast') ? 'security_scan' : '',
        enabled.has('sbom') ? 'sbom_and_cve' : '',
        enabled.has('sign') ? 'build_and_sign' : '',
        enabled.has('e2e') ? 'e2e_smoke' : '',
      ].filter(Boolean);
      blocks.push(
        ``,
        `  deploy_canary:`,
        `    if: github.ref == 'refs/heads/main'`,
        `    needs: [${deployNeeds.join(', ')}]`,
        `    environment: production`,
        `    runs-on: ubuntu-latest`,
        `    steps:`,
        `      - run: echo "Rollout 1% -> 10% -> 50% -> 100% with auto-rollback"`
      );
    }

    return blocks.join('\n');
  }, [stack, enabled]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(yaml);
      setCopied('ok');
    } catch {
      setCopied('err');
    }
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied('idle'), 1800);
  };

  const handleDownload = () => {
    const blob = new Blob([yaml], { type: 'text/yaml' });
    downloadBlob(blob, `ci-${stack}.yml`);
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-5">
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
            1. Choose Stack
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-1.5">
            {STACKS.map((s) => {
              const active = stack === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStack(s.id)}
                  className={`relative rounded-md border px-3 py-2 text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-[var(--cta-bg)] text-[var(--cta-text)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="yaml-stack-pill"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-[5px] bg-[var(--cta-bg)]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative z-10">{s.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
              2. Toggle Pipeline Gates
            </div>
            {companySize !== 'all' && (
              <span className="font-mono rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-1.5 py-0.5 text-[9.5px] uppercase text-[var(--text-primary)]">
                Preset: {companySize}
              </span>
            )}
          </div>
          <div className="mt-2.5 space-y-1.5">
            {GATES.map((g) => {
              const on = enabled.has(g.id);
              return (
                <button
                  key={g.id}
                  type="button"
                  role="switch"
                  aria-checked={on}
                  onClick={() => toggleGate(g.id)}
                  className={`flex w-full items-center justify-between rounded-md border px-3 py-2 text-[12px] transition-colors ${
                    on
                      ? 'border-[var(--border-grid)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-node)] text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <span>{g.label}</span>
                  <span
                    className={`flex h-4 w-7 items-center rounded-full border p-0.5 transition-colors ${
                      on ? 'justify-end border-[var(--cta-bg)] bg-[var(--cta-bg)]' : 'justify-start border-[var(--border-grid)]'
                    }`}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full ${on ? 'bg-[var(--cta-text)]' : 'bg-[var(--text-muted)]'}`} />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex flex-col overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3.5 py-2.5">
          <span className="font-mono text-[11px] text-[var(--text-primary)]">
            .github/workflows/ci.yml
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[10.5px] text-[var(--text-primary)] hover:border-[var(--text-primary)]"
            >
              {copied === 'ok' ? <Check className="h-3 w-3" aria-hidden="true" /> : <Copy className="h-3 w-3" aria-hidden="true" />}
              {copied === 'ok' ? 'Copied' : copied === 'err' ? 'Copy failed' : 'Copy YAML'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center gap-1 rounded bg-[var(--cta-bg)] px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[var(--cta-text)] hover:opacity-90"
            >
              <Download className="h-3 w-3" aria-hidden="true" />
              Download
            </button>
          </div>
        </div>
        <pre className="geist-scroll min-h-[420px] flex-1 overflow-auto p-4 font-mono text-[11.5px] leading-relaxed whitespace-pre-wrap break-words text-[var(--text-body)]">
          <code>{yaml}</code>
        </pre>
      </div>
    </div>
  );
}
