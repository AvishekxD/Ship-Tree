import type { PersistedPrefs } from '../types/production';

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
    const parsed = JSON.parse(raw) as Partial<PersistedPrefs>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      learnedIds: Array.isArray(parsed.learnedIds) ? parsed.learnedIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      checklistIds: Array.isArray(parsed.checklistIds) ? parsed.checklistIds : [],
      nodeNotes: parsed.nodeNotes && typeof parsed.nodeNotes === 'object' ? parsed.nodeNotes : {},
      teamToolOverrides:
        parsed.teamToolOverrides && typeof parsed.teamToolOverrides === 'object'
          ? parsed.teamToolOverrides
          : {},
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
