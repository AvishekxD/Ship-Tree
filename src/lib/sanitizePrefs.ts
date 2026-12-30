import { NODE_MAP, PHASES } from '../data';
import type {
  CaseStudyId,
  CompanySize,
  EdgeStyle,
  FontPreset,
  LangMode,
  PersistedPrefs,
  PhaseId,
  RoleTrackId,
  ThemeMode,
  TreeStyle,
} from '../types/production';

export const VALID_THEMES = new Set<ThemeMode>(['dark', 'light']);
export const VALID_GRIDS = new Set<'dots' | 'lines' | 'none'>(['dots', 'lines', 'none']);
export const VALID_SIZES = new Set<CompanySize>(['all', 'startup', 'scaleup', 'enterprise']);
export const VALID_ROLE_TRACKS = new Set<RoleTrackId>(['all', 'fe', 'be', 'sre', 'qa', 'designer', 'ai']);
export const VALID_CASE_STUDIES = new Set<CaseStudyId>(['none', 'indie', 'yc', 'payments', 'hyperscale']);
export const VALID_TREES = new Set<TreeStyle>(['horizontal', 'vertical', 'radial', 'pyramid']);
export const VALID_FONTS = new Set<FontPreset>(['geist', 'mono', 'readable']);
export const VALID_LANGS = new Set<LangMode>(['en', 'simple', 'hi', 'es', 'ja']);
export const VALID_EDGE_STYLES = new Set<EdgeStyle>(['bezier', 'orthogonal']);
export const VALID_HOPS = new Set<1 | 2 | 4>([1, 2, 4]);
export const VALID_PHASES = new Set<PhaseId>(PHASES.map((p) => p.id));

const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

function sanitizeRecord(raw: unknown, allowedKeyCheck?: (k: string) => boolean): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(raw as Record<string, unknown>)) {
    if (FORBIDDEN_KEYS.has(key)) continue;
    if (allowedKeyCheck && !allowedKeyCheck(key)) continue;
    if (typeof value === 'string') {
      out[key] = value.slice(0, 4000);
    }
  }
  return out;
}

function sanitizeIdArray(raw: unknown, allow?: (id: string) => boolean): string[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    if (allow && !allow(item)) continue;
    if (seen.has(item)) continue;
    seen.add(item);
    out.push(item);
  }
  return out;
}

function sanitizeNonNegInt(raw: unknown, fallback: number): number {
  return typeof raw === 'number' && Number.isFinite(raw) && raw >= 0 ? Math.floor(raw) : fallback;
}

/** Validate untrusted JSON (localStorage or imported team pack) against strict allowlists. */
export function sanitizePrefs(raw: unknown, fallback: PersistedPrefs): PersistedPrefs {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return fallback;
  const src = raw as Record<string, unknown>;

  const isNodeId = (id: string) => Object.hasOwn(NODE_MAP, id);
  const isPhaseId = (id: string): id is PhaseId => VALID_PHASES.has(id as PhaseId);

  const theme = typeof src.theme === 'string' && VALID_THEMES.has(src.theme as ThemeMode)
    ? (src.theme as ThemeMode)
    : fallback.theme;
  const gridStyle = typeof src.gridStyle === 'string' && VALID_GRIDS.has(src.gridStyle as 'dots' | 'lines' | 'none')
    ? (src.gridStyle as 'dots' | 'lines' | 'none')
    : fallback.gridStyle;
  const companySize = typeof src.companySize === 'string' && VALID_SIZES.has(src.companySize as CompanySize)
    ? (src.companySize as CompanySize)
    : fallback.companySize;
  const roleTrack = typeof src.roleTrack === 'string' && VALID_ROLE_TRACKS.has(src.roleTrack as RoleTrackId)
    ? (src.roleTrack as RoleTrackId)
    : fallback.roleTrack;
  const caseStudy = typeof src.caseStudy === 'string' && VALID_CASE_STUDIES.has(src.caseStudy as CaseStudyId)
    ? (src.caseStudy as CaseStudyId)
    : fallback.caseStudy;
  const treeStyle = typeof src.treeStyle === 'string' && VALID_TREES.has(src.treeStyle as TreeStyle)
    ? (src.treeStyle as TreeStyle)
    : fallback.treeStyle;
  const fontPreset = typeof src.fontPreset === 'string' && VALID_FONTS.has(src.fontPreset as FontPreset)
    ? (src.fontPreset as FontPreset)
    : fallback.fontPreset;
  const langMode = typeof src.langMode === 'string' && VALID_LANGS.has(src.langMode as LangMode)
    ? (src.langMode as LangMode)
    : fallback.langMode;
  const edgeStyle = typeof src.edgeStyle === 'string' && VALID_EDGE_STYLES.has(src.edgeStyle as EdgeStyle)
    ? (src.edgeStyle as EdgeStyle)
    : fallback.edgeStyle;
  const hopDistance = typeof src.hopDistance === 'number' && VALID_HOPS.has(src.hopDistance as 1 | 2 | 4)
    ? (src.hopDistance as 1 | 2 | 4)
    : fallback.hopDistance;

  return {
    learnedIds: src.learnedIds !== undefined ? sanitizeIdArray(src.learnedIds, isNodeId) : fallback.learnedIds,
    bookmarkedIds: src.bookmarkedIds !== undefined ? sanitizeIdArray(src.bookmarkedIds, isNodeId) : fallback.bookmarkedIds,
    checklistIds: src.checklistIds !== undefined ? sanitizeIdArray(src.checklistIds) : fallback.checklistIds,
    nodeNotes: src.nodeNotes !== undefined ? sanitizeRecord(src.nodeNotes, isNodeId) : fallback.nodeNotes,
    teamToolOverrides: src.teamToolOverrides !== undefined ? sanitizeRecord(src.teamToolOverrides, isNodeId) : fallback.teamToolOverrides,
    quizBestStreak: sanitizeNonNegInt(src.quizBestStreak, fallback.quizBestStreak),
    quizAnswered: sanitizeNonNegInt(src.quizAnswered, fallback.quizAnswered),
    theme,
    monoMode: typeof src.monoMode === 'boolean' ? src.monoMode : fallback.monoMode,
    highContrast: typeof src.highContrast === 'boolean' ? src.highContrast : fallback.highContrast,
    focusMode: typeof src.focusMode === 'boolean' ? src.focusMode : fallback.focusMode,
    fresherOnly: typeof src.fresherOnly === 'boolean' ? src.fresherOnly : fallback.fresherOnly,
    showFlowDots: typeof src.showFlowDots === 'boolean' ? src.showFlowDots : fallback.showFlowDots,
    showBlastBadges: typeof src.showBlastBadges === 'boolean' ? src.showBlastBadges : fallback.showBlastBadges,
    edgeStyle,
    hopDistance,
    gridStyle,
    companySize,
    roleTrack,
    caseStudy,
    treeStyle,
    fontPreset,
    langMode,
    collapsedPhases:
      src.collapsedPhases !== undefined
        ? (sanitizeIdArray(src.collapsedPhases, isPhaseId) as PhaseId[])
        : fallback.collapsedPhases,
  };
}
