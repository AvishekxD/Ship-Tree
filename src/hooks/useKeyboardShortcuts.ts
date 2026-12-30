import { useEffect, useRef } from 'react';
import type { ViewId } from '../types/production';

interface ShortcutHandlers {
  modalOpen: boolean;
  activeView: ViewId;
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
  const ref = useRef(handlers);
  useEffect(() => {
    ref.current = handlers;
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const h = ref.current;
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if (e.key === 'Escape') {
        h.onEscape();
        return;
      }

      if (h.modalOpen) return;

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        h.onOpenCommand();
        return;
      }

      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'f' && e.shiftKey) {
        e.preventDefault();
        h.onToggleFocus();
        return;
      }

      if (inInput || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;

      if (e.key === '/') {
        e.preventDefault();
        h.onOpenCommand();
        return;
      }

      const lower = e.key.toLowerCase();
      if (lower in VIEW_KEYS) {
        h.onSwitchView(VIEW_KEYS[lower]);
      } else if (lower === 'f') {
        h.onToggleFocus();
      } else if (lower === 'm') {
        h.onToggleFresher();
      } else if (lower === 't') {
        h.onToggleTheme();
      } else if (h.activeView === 'graph') {
        if (lower === 'r') h.onResetCamera();
        else if (lower === 'j') h.onNextNode();
        else if (lower === 'k') h.onPrevNode();
        else if (lower === 'l') h.onNextPhase();
        else if (lower === 'h') h.onPrevPhase();
        else if (lower === 'e') h.onExpandAll();
        else if (lower === 'c') h.onCollapseAll();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}
