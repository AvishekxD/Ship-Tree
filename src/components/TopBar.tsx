import { motion } from 'framer-motion';
import {
  Search,
  Sparkles,
  PanelLeft,
  Network,
  Compass,
  Users,
  Terminal,
  BookOpen,
  Sun,
  Moon,
  TrendingUp,
} from 'lucide-react';
import type { ThemeMode, ViewId } from '../types/production';

interface TopBarProps {
  activeView: ViewId;
  onSelectView: (v: ViewId) => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenCommand: () => void;
  totalNodes: number;
  learnedCount: number;
  fresherOnly: boolean;
  onToggleFresher: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const TABS: Array<{ id: ViewId; label: string; shortLabel: string; icon: typeof Network }> = [
  { id: 'graph', label: 'Tree', shortLabel: 'Tree', icon: Network },
  { id: 'walkthrough', label: 'Story', shortLabel: 'Story', icon: Compass },
  { id: 'evolution', label: '1 to Giant', shortLabel: 'Scale', icon: TrendingUp },
  { id: 'matrix', label: 'Teams & RACI', shortLabel: 'RACI', icon: Users },
  { id: 'simulator', label: 'Labs', shortLabel: 'Labs', icon: Terminal },
  { id: 'glossary', label: 'Glossary', shortLabel: 'Docs', icon: BookOpen },
];

export function TopBar({
  activeView,
  onSelectView,
  sidebarOpen,
  onToggleSidebar,
  onOpenCommand,
  totalNodes,
  learnedCount,
  fresherOnly,
  onToggleFresher,
  theme,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className="z-20 flex h-12 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-grid)] bg-[var(--bg-topbar)] px-2.5 sm:px-4">
      <div className="flex min-w-0 shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={sidebarOpen}
          className="flex h-7 w-7 items-center justify-center rounded border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:border-[var(--border-grid)] hover:text-[var(--text-primary)] lg:hidden"
        >
          <PanelLeft className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <h1 className="shrink-0 whitespace-nowrap text-[13.5px] font-semibold tracking-tight text-[var(--text-primary)]">
          ShipTree
        </h1>
        <span className="hidden text-[var(--border-grid)] 2xl:inline" aria-hidden="true">/</span>
        <span className="font-mono-tabular hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded border border-[var(--border-badge-live)] bg-[var(--bg-badge-live)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-badge-live)] semantic-dot 2xl:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-ok-text)]" aria-hidden="true" />
          main · {totalNodes}
        </span>
      </div>

      <nav
        aria-label="Workspace views"
        className="hidden min-w-0 items-center gap-0.5 overflow-x-auto rounded-md border border-[var(--border-subtle)] bg-[var(--bg-panel)] p-0.5 md:flex"
      >
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeView === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectView(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[5px] px-2 py-1 text-[11.5px] font-medium transition-colors xl:px-2.5 xl:text-[12px] ${
                active ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="topbar-tab-pill"
                  transition={{ type: 'spring', stiffness: 480, damping: 36, mass: 0.65 }}
                  className="absolute inset-0 rounded-[5px] bg-[var(--cta-bg)]"
                  aria-hidden="true"
                />
              )}
              <Icon className="relative z-10 hidden h-3.5 w-3.5 xl:block" aria-hidden="true" />
              <span className="relative z-10 xl:hidden">{tab.shortLabel}</span>
              <span className="relative z-10 hidden xl:inline">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex shrink-0 items-center gap-1.5">
        <span className="font-mono-tabular hidden shrink-0 whitespace-nowrap text-[11px] text-[var(--text-muted)] 2xl:inline">
          {learnedCount}/{totalNodes} learned
        </span>

        <button
          type="button"
          onClick={onToggleFresher}
          aria-pressed={fresherOnly}
          aria-label="Toggle Fresher Mode"
          title="Fresher Mode (M)"
          className={`hidden h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 text-[11px] font-medium transition-colors sm:inline-flex xl:px-2.5 ${
            fresherOnly
              ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
              : 'border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--text-primary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span className="hidden xl:inline">Fresher Mode</span>
        </button>

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition-colors hover:border-[var(--text-primary)] hover:text-[var(--text-primary)] sm:inline-flex"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Moon className="h-3.5 w-3.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onOpenCommand}
          aria-label="Open command palette (Ctrl+K)"
          className="flex h-7 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] px-2 text-[11px] text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
        >
          <Search className="h-3 w-3" aria-hidden="true" />
          <span className="hidden xl:inline">Search</span>
          <span className="kbd-cap">^K</span>
        </button>
      </div>
    </header>
  );
}
