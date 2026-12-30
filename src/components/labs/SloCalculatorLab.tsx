import { useState } from 'react';

export function SloCalculatorLab() {
  const [slo, setSlo] = useState(99.9);
  const [rps, setRps] = useState(250);

  const monthMinutes = 30 * 24 * 60;
  const errorFraction = (100 - slo) / 100;
  const downtimeMonthMin = monthMinutes * errorFraction;
  const downtimeWeekMin = 7 * 24 * 60 * errorFraction;
  const totalMonthReq = rps * 60 * monthMinutes;
  const allowedFailedReq = Math.round(totalMonthReq * errorFraction);

  const tier =
    slo >= 99.99
      ? { name: 'Multi-Region Active-Active', cost: '$$$$ (Very High)', note: 'Requires automated failover, zero-downtime everything, 24x7 global SRE.' }
      : slo >= 99.9
        ? { name: 'Multi-AZ Redundant + Canary', cost: '$$ (Balanced)', note: 'Sweet spot for most SaaS companies: resilient without crippling velocity.' }
        : { name: 'Single-Region Managed', cost: '$ (Lean)', note: 'Great for MVPs, internal tools, and early startups optimizing shipping speed.' };

  const formatTime = (mins: number) => {
    if (mins < 1) return `${Math.round(mins * 60)} sec`;
    if (mins < 90) return `${mins.toFixed(1)} min`;
    return `${(mins / 60).toFixed(1)} hrs`;
  };

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-5 rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-5 lg:col-span-5">
        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="slo-slider" className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Availability SLO Target
            </label>
            <span className="font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {slo.toFixed(slo >= 99.99 ? 3 : 2)}%
            </span>
          </div>
          <input
            id="slo-slider"
            type="range"
            min={99.0}
            max={99.999}
            step={0.001}
            value={slo}
            onChange={(e) => setSlo(Number(e.target.value))}
            className="mt-2 w-full"
          />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {[99.0, 99.5, 99.9, 99.95, 99.99, 99.999].map((preset) => (
              <button
                key={preset}
                type="button"
                aria-pressed={Math.abs(slo - preset) < 0.0006}
                onClick={() => setSlo(preset)}
                className={`font-mono rounded border px-2 py-0.5 text-[10.5px] ${
                  Math.abs(slo - preset) < 0.0006
                    ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
                    : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label htmlFor="rps-slider" className="font-mono text-[11px] uppercase tracking-wider text-[var(--text-muted)]">
              Average Traffic (req/sec)
            </label>
            <span className="font-mono-tabular text-lg font-semibold text-[var(--text-primary)]">
              {rps} req/s
            </span>
          </div>
          <input
            id="rps-slider"
            type="range"
            min={10}
            max={5000}
            step={10}
            value={rps}
            onChange={(e) => setRps(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Error Budget / 30 Days</div>
          <div className="font-mono-tabular mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            {formatTime(downtimeMonthMin)}
          </div>
          <div className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
            About {formatTime(downtimeWeekMin)} allowed downtime per week.
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Allowed Failed Requests</div>
          <div className="font-mono-tabular mt-1 text-2xl font-semibold text-[var(--text-primary)]">
            {allowedFailedReq.toLocaleString()}
          </div>
          <div className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
            Out of {(totalMonthReq / 1_000_000).toFixed(1)}M monthly requests.
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-panel)] p-4">
          <div className="font-mono text-[10px] uppercase text-[var(--text-muted)]">Burn-Rate Page Alert (14.4x)</div>
          <div className="font-mono-tabular mt-1 text-xl font-semibold text-[var(--status-warn-text)] semantic-dot">
            {((100 - slo) * 14.4).toFixed(slo >= 99.99 ? 3 : 2)}% 5xx for 1h
          </div>
          <div className="mt-1 text-[11.5px] text-[var(--text-secondary)]">
            Burns 2% of your whole monthly budget in 1 hour: page on-call!
          </div>
        </div>

        <div className="rounded-lg border border-[var(--cta-bg)] bg-[var(--cta-bg)] p-4 text-[var(--cta-text)]">
          <div className="font-mono text-[10px] uppercase opacity-75">Infra Tier · {tier.cost}</div>
          <div className="mt-1 text-[15px] font-semibold">{tier.name}</div>
          <p className="mt-1 text-[11.5px] opacity-85">{tier.note}</p>
        </div>
      </div>
    </div>
  );
}
