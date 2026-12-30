import { useEffect } from 'react';
import type { ViewId } from '../types/production';

interface ShortcutHandlers {
  onOpenCommand: () => void;
  onEscape: () => void;
  onToggleFocus: () => void;
  onResetCamera: () => void;
  onSwitchView: (v: ViewId) => void;
  onToggleFresher: () => void;
  onToggleTheme: () => void;
  onExpandAll: () => void;
  onCollapseAll: () => void;
  onNextNode: () => void;
  onPrevNode: () => void;
  onNextPhase: () => void;
  onPrevPhase: () => void;
}

const VIEW_KEYS: Record<string, ViewId> = {
  '1': 'graph',
  '2': 'walkthrough',
  '3': 'evolution',
  '4': 'matrix',
  '5': 'simulator',
  '6': 'glossary',
};

export function useKeyboardShortcuts(handlers: ShortcutHandlers) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        handlers.onOpenCommand();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && e.shiftKey) {
        e.preventDefault();
        handlers.onToggleFocus();
        return;
      }

      if (e.key === 'Escape') {
        handlers.onEscape();
        return;
      }

      if (inInput || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === '/') {
        e.preventDefault();
        handlers.onOpenCommand();
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower in VIEW_KEYS) {
        handlers.onSwitchView(VIEW_KEYS[lower]);
      } else if (lower === 'f') {
        handlers.onToggleFocus();
      } else if (lower === 'r') {
        handlers.onResetCamera();
      } else if (lower === 'm') {
        handlers.onToggleFresher();
      } else if (lower === 'j') {
        handlers.onNextNode();
      } else if (lower === 'k') {
        handlers.onPrevNode();
      } else if (lower === 'l') {
        handlers.onNextPhase();
      } else if (lower === 'h') {
        handlers.onPrevPhase();
      } else if (lower === 't') {
        handlers.onToggleTheme();
      } else if (lower === 'e') {
        handlers.onExpandAll();
      } else if (lower === 'c') {
        handlers.onCollapseAll();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handlers]);
}
