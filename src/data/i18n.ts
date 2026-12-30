import type { LangMode, PhaseId } from '../types/production';

export interface LangStrings {
  label: string;
  sidebarTitle: string;
  filterPlaceholder: string;
  sizeLens: string;
  roleTrack: string;
  caseStudy: string;
  quickActions: string;
  fresherMode: string;
  focusMode: string;
  teamPack: string;
  exportPoster: string;
  exportPack: string;
  importPack: string;
  masteryProgress: string;
  phaseShort: Record<PhaseId, string>;
}

export const LANG_OPTIONS: Array<{ id: LangMode; short: string; label: string }> = [
  { id: 'en', short: 'Std', label: 'Standard English' },
  { id: 'simple', short: 'Simple', label: 'Simple English' },
];

export const I18N: Record<LangMode, LangStrings> = {
  en: {
    label: 'Standard',
    sidebarTitle: 'Command Tree',
    filterPlaceholder: 'Filter nodes, tools, AI, roles...',
    sizeLens: 'Company Size Lens',
    roleTrack: 'Role Track',
    caseStudy: 'Case Study Preset',
    quickActions: 'Quick actions',
    fresherMode: 'Fresher Mode',
    focusMode: 'Focus Mode',
    teamPack: 'Team Blueprint Pack',
    exportPoster: 'A0 SVG',
    exportPack: 'Export JSON',
    importPack: 'Import JSON',
    masteryProgress: 'Mastery Progress',
    phaseShort: {
      strategy: 'Strategy',
      design: 'Design',
      teams: 'Teams',
      collab: 'Collab',
      git: 'Git & Dev',
      review: 'PR Review',
      cicd: 'CI/CD',
      infra: 'Infra/Data',
      sre: 'SRE & Ops',
      security: 'Security',
      growth: 'Growth',
      ai: 'AI Agents',
    },
  },
  simple: {
    label: 'Simple',
    sidebarTitle: 'Big Picture Map',
    filterPlaceholder: 'Search any step or tool...',
    sizeLens: 'How Big Is Your Company?',
    roleTrack: 'Which Job Are You?',
    caseStudy: 'Real Company Example',
    quickActions: 'Quick Buttons',
    fresherMode: 'Beginner Path',
    focusMode: 'Spotlight One Step',
    teamPack: 'Save / Share Setup',
    exportPoster: 'Print Map',
    exportPack: 'Save File',
    importPack: 'Load File',
    masteryProgress: 'Steps Learned',
    phaseShort: {
      strategy: 'Plan',
      design: 'Look & UX',
      teams: 'People',
      collab: 'Teamwork',
      git: 'Write Code',
      review: 'Check Code',
      cicd: 'Auto Test',
      infra: 'Servers',
      sre: 'Watch Live',
      security: 'Stay Safe',
      growth: 'Learn More',
      ai: 'AI Helpers',
    },
  },
};
