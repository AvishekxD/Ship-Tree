import type { PersistedPrefs } from '../types/production';
import { sanitizePrefs } from './sanitizePrefs';

const STORAGE_KEY = 'shiptree:prefs:v2';

export const DEFAULT_PREFS: PersistedPrefs = {
  learnedIds: [],
  bookmarkedIds: [],
  checklistIds: [],
  nodeNotes: {},
  teamToolOverrides: {},
  quizBestStreak: 0,
  quizAnswered: 0,
  theme: 'dark',
  monoMode: false,
  highContrast: false,
  focusMode: false,
  fresherOnly: false,
  showFlowDots: true,
  showBlastBadges: false,
  edgeStyle: 'bezier',
  hopDistance: 2,
  gridStyle: 'dots',
  companySize: 'all',
  roleTrack: 'all',
  caseStudy: 'none',
  treeStyle: 'horizontal',
  fontPreset: 'geist',
  langMode: 'en',
  collapsedPhases: [],
};

export function loadPrefs(): PersistedPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed: unknown = JSON.parse(raw);
    return sanitizePrefs(parsed, DEFAULT_PREFS);
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePrefs(prefs: PersistedPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota or private-mode errors safely.
  }
}

/** Safe blob download that appends to DOM and defers object URL revocation for Safari/Firefox. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
