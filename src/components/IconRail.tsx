import { motion } from 'framer-motion';
import {
  Network,
  Compass,
  Users,
  Terminal,
  BookOpen,
  Search,
  Contrast,
  Sparkles,
  PanelLeft,
  Sun,
  Moon,
  TrendingUp,
} from 'lucide-react';
import { ShipTreeLogo } from './ShipTreeLogo';
import type { ThemeMode, ViewId } from '../types/production';

interface IconRailProps {
  activeView: ViewId;
  onSelectView: (v: ViewId) => void;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onOpenCommand: () => void;
  monoMode: boolean;
  onToggleMono: () => void;
  fresherOnly: boolean;
  onToggleFresher: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

const RAIL_ITEMS: Array<{ id: ViewId; label: string; icon: typeof Network; keyNum: string }> = [
  { id: 'graph', label: 'A to Z Tree', icon: Network, keyNum: '1' },
  { id: 'walkthrough', label: 'Guided Walkthrough', icon: Compass, keyNum: '2' },
  { id: 'evolution', label: '1 Person to Giant', icon: TrendingUp, keyNum: '3' },
  { id: 'matrix', label: 'Teams & RACI Matrix', icon: Users, keyNum: '4' },
  { id: 'simulator', label: 'Labs & Simulators', icon: Terminal, keyNum: '5' },
  { id: 'glossary', label: 'Glossary & Docs', icon: BookOpen, keyNum: '6' },
];

export function IconRail({
  activeView,
  onSelectView,
  sidebarOpen,
  onToggleSidebar,
  onOpenCommand,
  monoMode,
  onToggleMono,
  fresherOnly,
  onToggleFresher,
  theme,
  onToggleTheme,
}: IconRailProps) {
  return (
    <aside
      aria-label="Workspace rail"
      className="z-30 flex w-12 shrink-0 flex-col items-center justify-between border-r border-[var(--border-grid)] bg-[var(--bg-rail)] py-3"
    >
      <div className="flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={() => onSelectView('graph')}
          aria-label="ShipTree home"
          title="ShipTree: A to Z Engineering Blueprint"
          className="mb-2 flex h-8 w-8 items-center justify-center rounded-md border border-[var(--border-grid)] bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors hover:border-[var(--text-primary)]"
        >
          <ShipTreeLogo className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          onClick={onOpenCommand}
          aria-label="Open command palette (Ctrl+K)"
          title="Command Palette (Ctrl+K)"
          className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="my-1 h-px w-6 bg-[var(--border-subtle)]" aria-hidden="true" />

        <nav aria-label="Primary views" className="flex flex-col items-center gap-1.5">
          {RAIL_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                aria-label={`${item.label} (${item.keyNum})`}
                aria-current={active ? 'page' : undefined}
                title={`${item.label} (${item.keyNum})`}
                className="relative flex h-8 w-8 items-center justify-center rounded-md transition-colors hover:bg-[var(--bg-elevated)]"
              >
                {active && (
                  <motion.span
                    layoutId="rail-active-pill"
                    transition={{ type: 'spring', stiffness: 460, damping: 36, mass: 0.7 }}
                    className="absolute inset-0 rounded-md bg-[var(--cta-bg)]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`relative z-10 h-4 w-4 ${active ? 'text-[var(--cta-text)]' : 'text-[var(--text-secondary)]'}`}
                  aria-hidden="true"
                />
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex flex-col items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          title={`Theme: ${theme === 'dark' ? 'Dark' : 'Light'} (T)`}
          className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          {theme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleFresher}
          aria-label="Toggle fresher essentials mode (M)"
          aria-pressed={fresherOnly}
          title="Fresher Essentials Mode (M)"
          className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
            fresherOnly
              ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
              : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sparkles className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleMono}
          aria-label="Toggle pure monochrome mode"
          aria-pressed={monoMode}
          title="Pure Monochrome Mode (Zero Accent)"
          className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
            monoMode
              ? 'border-[var(--cta-bg)] bg-[var(--cta-bg)] text-[var(--cta-text)]'
              : 'border-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Contrast className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Hide command sidebar' : 'Show command sidebar'}
          aria-expanded={sidebarOpen}
          title="Toggle Sidebar"
          className="flex h-8 w-8 items-center justify-center rounded-md text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
        >
          <PanelLeft className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </aside>
  );
}
