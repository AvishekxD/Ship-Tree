import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal, RotateCcw } from 'lucide-react';

interface CommitNode {
  id: string;
  branch: 'main' | 'feat';
  msg: string;
}

const INITIAL_COMMITS: CommitNode[] = [
  { id: 'a1b2', branch: 'main', msg: 'init repo' },
  { id: 'c3d4', branch: 'main', msg: 'feat: auth guard' },
  { id: 'e5f6', branch: 'feat', msg: 'wip: dark checkout' },
];

const QUICK_COMMANDS = [
  'git status',
  'git commit -m "fix: contrast"',
  'git rebase main',
  'git push --force-with-lease',
  'git revert HEAD',
  'git cherry-pick e5f6',
  'git reflog',
];

export function GitCliLab() {
  const [commits, setCommits] = useState<CommitNode[]>(INITIAL_COMMITS);
  const [featBaseIdx, setFeatBaseIdx] = useState(0);
  const [rebased, setRebased] = useState(false);
  const [input, setInput] = useState('');
  const seqRef = useRef(1);
  const [output, setOutput] = useState<string[]>([
    'ShipTree Git Sandbox ready. Click a quick command or type your own.',
    'Try: git rebase main, git push --force-with-lease, git reflog, git revert HEAD',
  ]);

  const nextSha = (prefix: string) => {
    const id = `${prefix}${seqRef.current.toString(16).padStart(3, '0')}`;
    seqRef.current += 1;
    return id;
  };

  const mainCommits = commits.filter((c) => c.branch === 'main');
  const featCommits = commits.filter((c) => c.branch === 'feat');

  const runCmd = (raw: string) => {
    const cmd = raw.trim();
    if (!cmd) return;
    const nextLog = [`$ ${cmd}`];

    if (cmd === 'help') {
      nextLog.push('Commands: git status, git commit -m "...", git rebase main, git push --force-with-lease, git revert HEAD, git cherry-pick <sha>, git reflog');
    } else if (cmd === 'git status') {
      const behind = Math.max(0, mainCommits.length - 1 - featBaseIdx);
      nextLog.push(
        `On branch feat/eng-412 · clean tree · ${featCommits.length} commit${featCommits.length === 1 ? '' : 's'} ahead, ${behind} behind main`
      );
    } else if (cmd.startsWith('git commit')) {
      const sha = nextSha('f');
      const msg = cmd.match(/"([^"]+)"/)?.[1] ?? 'update checkout';
      setCommits((prev) => [...prev, { id: sha, branch: 'feat', msg }]);
      nextLog.push(`[feat/eng-412 ${sha}] ${msg}`);
    } else if (cmd.startsWith('git rebase')) {
      setRebased(true);
      setFeatBaseIdx(mainCommits.length - 1);
      nextLog.push('Successfully rebased feat/eng-412 onto latest main (linear history!).');
      nextLog.push('Tip: push safely with git push --force-with-lease (never bare --force).');
    } else if (cmd.startsWith('git push') && cmd.includes('--force-with-lease')) {
      nextLog.push('OK pushed feat/eng-412 safely (checks nobody else updated remote first!).');
    } else if (cmd.startsWith('git push') && (cmd.includes('--force') || /\s-f(\s|$)/.test(cmd))) {
      nextLog.push('WARN bare --force can wipe teammate commits! Always prefer --force-with-lease.');
    } else if (cmd.startsWith('git revert')) {
      const sha = nextSha('r');
      setCommits((prev) => [...prev, { id: sha, branch: 'main', msg: 'revert: rollback bad change' }]);
      nextLog.push(`Created safe compensating commit ${sha} on main without rewriting shared history!`);
    } else if (cmd.startsWith('git cherry-pick')) {
      const target = cmd.split(/\s+/)[2];
      const match = commits.find((c) => c.id === target);
      if (!match) {
        nextLog.push(`WARN commit "${target ?? ''}" not found. Try: git cherry-pick e5f6`);
      } else {
        const sha = nextSha('p');
        setCommits((prev) => [...prev, { id: sha, branch: 'main', msg: `cherry-pick: ${match.msg}` }]);
        nextLog.push(`Copied ${match.id} (${match.msg}) cleanly onto main as ${sha}.`);
      }
    } else if (cmd === 'git reflog') {
      nextLog.push('HEAD@{0}: commit (current) · recovery safety net!');
      nextLog.push('HEAD@{1}: rebase (finish) · old commit SHAs remain recoverable for 30+ days.');
    } else {
      nextLog.push('Sandbox hint: try one of the quick command pills above or type "help".');
    }

    setOutput((prev) => [...prev, ...nextLog].slice(-18));
    setInput('');
  };

  const reset = () => {
    setCommits(INITIAL_COMMITS);
    setFeatBaseIdx(0);
    setRebased(false);
    seqRef.current = 1;
    setOutput(['Sandbox reset. Branch feat/eng-412 diverged behind main.']);
  };

  const mainEndX = 85 + Math.max(0, mainCommits.length - 1) * 76;
  const forkX = 85 + Math.min(featBaseIdx, Math.max(0, mainCommits.length - 1)) * 76;
  const featStartX = forkX + 75;
  const featEndX = featCommits.length > 0 ? featStartX + (featCommits.length - 1) * 72 : forkX;
  const svgWidth = Math.max(540, Math.max(mainEndX, featEndX) + 70);

  return (
    <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-6">
        <div className="rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono text-[10.5px] uppercase tracking-wider text-[var(--text-muted)]">
              Live Branch Commit Graph ({rebased ? 'Linear / Rebased' : 'Diverged'})
            </span>
            <button
              type="button"
              onClick={reset}
              className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          </div>
          <div className="geist-scroll overflow-x-auto">
            <svg viewBox={`0 0 ${svgWidth} 150`} style={{ minWidth: svgWidth }} className="h-[150px] w-full" role="img" aria-label="Interactive Git commit graph">
              <text x="8" y="48" fontSize="11" fontFamily="Geist Mono, monospace" fill="var(--branch-green)">main</text>
              <line x1="65" y1="44" x2={mainEndX} y2="44" stroke="var(--branch-green)" strokeWidth={2.2} className="semantic-stroke" />
              {mainCommits.map((c, i) => (
                <g key={c.id}>
                  <motion.circle cx={85 + i * 76} cy={44} r={6} fill="var(--bg-code)" stroke="var(--branch-green)" strokeWidth={2.2} initial={{ scale: 0 }} animate={{ scale: 1 }} className="semantic-stroke" />
                  <text x={85 + i * 76} y={28} textAnchor="middle" fontSize="9" fontFamily="Geist Mono, monospace" fill="var(--text-muted)">{c.id}</text>
                </g>
              ))}

              <text x="8" y="112" fontSize="11" fontFamily="Geist Mono, monospace" fill="var(--branch-purple)">feat</text>
              {featCommits.length > 0 && (
                <path
                  d={`M ${forkX} 44 C ${forkX + 30} 44, ${forkX + 30} 108, ${featStartX} 108 L ${featEndX} 108`}
                  fill="none"
                  stroke="var(--branch-purple)"
                  strokeWidth={2.2}
                  className="semantic-stroke"
                />
              )}
              {featCommits.map((c, i) => {
                const bx = featStartX + i * 72;
                return (
                  <g key={c.id}>
                    <motion.circle cx={bx} cy={108} r={6} fill="var(--bg-code)" stroke="var(--branch-purple)" strokeWidth={2.2} initial={{ scale: 0 }} animate={{ scale: 1 }} className="semantic-stroke" />
                    <text x={bx} y={130} textAnchor="middle" fontSize="9" fontFamily="Geist Mono, monospace" fill="var(--text-muted)">{c.id}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_COMMANDS.map((cmd) => (
            <button
              key={cmd}
              type="button"
              onClick={() => runCmd(cmd)}
              className="rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2.5 py-1 font-mono text-[10.5px] text-[var(--text-primary)] hover:border-[var(--cta-bg)] hover:bg-[var(--cta-bg)] hover:text-[var(--cta-text)]"
            >
              {cmd}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col overflow-hidden rounded-lg border border-[var(--border-grid)] bg-[var(--bg-code)] lg:col-span-6">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-code-head)] px-3.5 py-2 font-mono text-[11px] text-[var(--text-primary)]">
          <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
          shiptree-git-sandbox
        </div>
        <div aria-live="polite" className="geist-scroll min-h-[260px] flex-1 overflow-y-auto p-3.5 font-mono text-[11.5px] leading-relaxed">
          {output.map((line, i) => (
            <div key={i} className={line.startsWith('$') ? 'mt-1.5 text-[var(--text-primary)]' : line.startsWith('OK') ? 'text-[var(--status-ok-text)] semantic-dot' : line.startsWith('WARN') ? 'text-[var(--status-warn-text)] semantic-dot' : 'text-[var(--text-secondary)]'}>
              {line}
            </div>
          ))}
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            runCmd(input);
          }}
          className="flex border-t border-[var(--border-grid)] bg-[var(--bg-panel)]"
        >
          <span className="flex items-center pl-3 font-mono text-[12px] text-[var(--text-muted)]">$</span>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="git rebase main"
            aria-label="Enter Git command"
            className="flex-1 bg-transparent px-2 py-2.5 font-mono text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          <button type="submit" className="bg-[var(--cta-bg)] px-3.5 font-mono text-[11px] font-semibold text-[var(--cta-text)]">
            Run
          </button>
        </form>
      </div>
    </div>
  );
}
