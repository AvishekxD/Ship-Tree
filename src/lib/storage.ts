import type { PersistedPrefs } from '../types/production';

const STORAGE_KEY = 'shiptree:prefs:v2';

export const DEFAULT_PREFS: PersistedPrefs = {
  learnedIds: [],
  bookmarkedIds: [],
  checklistIds: [],
  theme: 'dark',
  monoMode: false,
  highContrast: false,
  focusMode: false,
  fresherOnly: false,
  showFlowDots: true,
  gridStyle: 'dots',
  companySize: 'all',
  treeStyle: 'horizontal',
  collapsedPhases: [],
};

export function loadPrefs(): PersistedPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<PersistedPrefs>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      learnedIds: Array.isArray(parsed.learnedIds) ? parsed.learnedIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      checklistIds: Array.isArray(parsed.checklistIds) ? parsed.checklistIds : [],
      collapsedPhases: Array.isArray(parsed.collapsedPhases) ? parsed.collapsedPhases : [],
    };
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
