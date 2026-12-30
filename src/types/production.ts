export type NodeShape = 'circle' | 'box' | 'pill' | 'diamond';

export type EdgeType =
  | 'flow'
  | 'gate'
  | 'review'
  | 'feedback'
  | 'escalation'
  | 'data';

export type PhaseId =
  | 'strategy'
  | 'design'
  | 'teams'
  | 'collab'
  | 'git'
  | 'review'
  | 'cicd'
  | 'infra'
  | 'sre'
  | 'security'
  | 'growth'
  | 'ai';

export type ViewId = 'graph' | 'walkthrough' | 'evolution' | 'matrix' | 'simulator' | 'glossary';

export type CompanySize = 'all' | 'startup' | 'scaleup' | 'enterprise';

export type SizeVerdict = 'required' | 'recommended' | 'optional';

export interface EvolutionStage {
  id: string;
  stage: string;
  title: string;
  headcount: string;
  revenueHint: string;
  sizeLens: Exclude<CompanySize, 'all'>;
  accent: string;
  summary: string;
  breakingPoint: string;
  addedNow: Array<{ nodeId: string; reason: string }>;
  skipForNow: string[];
  teamSnapshot: string[];
  stackSnapshot: { git: string; ci: string; infra: string; ops: string };
}

export type TreeStyle = 'horizontal' | 'vertical' | 'radial' | 'pyramid';

export type ThemeMode = 'dark' | 'light';

export type IconName =
  | 'sparkles'
  | 'crown'
  | 'compass'
  | 'user'
  | 'users'
  | 'target'
  | 'search'
  | 'file-text'
  | 'list-checks'
  | 'file-code'
  | 'git-pull-request'
  | 'git-branch'
  | 'git-commit'
  | 'git-merge'
  | 'git-compare'
  | 'palette'
  | 'layers'
  | 'layout'
  | 'eye'
  | 'message-square'
  | 'accessibility'
  | 'check-circle'
  | 'shield-check'
  | 'shield-alert'
  | 'shield'
  | 'lock'
  | 'key-round'
  | 'cpu'
  | 'code'
  | 'terminal'
  | 'smartphone'
  | 'server'
  | 'database'
  | 'hard-drive'
  | 'cloud'
  | 'globe'
  | 'network'
  | 'activity'
  | 'bar-chart'
  | 'line-chart'
  | 'flame'
  | 'alert-triangle'
  | 'bell'
  | 'siren'
  | 'clock'
  | 'calendar'
  | 'workflow'
  | 'blocks'
  | 'box'
  | 'package'
  | 'rocket'
  | 'flag'
  | 'toggle-right'
  | 'zap'
  | 'bug'
  | 'wrench'
  | 'refresh-cw'
  | 'rotate-ccw'
  | 'test-tube'
  | 'flask'
  | 'scan'
  | 'file-search'
  | 'book-open'
  | 'headphones'
  | 'trending-up'
  | 'dollar-sign'
  | 'archive'
  | 'split'
  | 'check-square'
  | 'briefcase'
  | 'gauge'
  | 'megaphone'
  | 'radio'
  | 'container'
  | 'arrow-right-left'
  | 'bot'
  | 'wand'
  | 'file-diff';

export interface ProductionPhase {
  id: PhaseId;
  index: string; // '01'..'11'
  title: string;
  shortTitle: string;
  accent: string; // semantic dot accent (desaturated to gray in pure mono mode)
  description: string;
  fresherTip: string;
  wideLayout?: boolean; // splits nodes across 2 balanced sub-columns
}

export interface NodeArtifact {
  label: string;
  language: string;
  code: string;
}

export interface ProductionNode {
  id: string;
  phaseId: PhaseId;
  title: string;
  shortCode: string;
  shape: NodeShape;
  icon: IconName;
  statusTag?: string; // e.g., 'Live', 'Gate', 'Role', 'Env', 'Ritual', 'Sec', 'Loop'
  tagline: string; // <= 54 chars for crisp graph card
  fresherEssential: boolean;
  column?: 0 | 1; // sub-column hint inside wide phases
  order: number;
  plainSummary: string;
  who: string[]; // role ids or readable titles
  juniorTask: string;
  seniorTask: string;
  whyItMatters: string;
  fresherMistakes: string[];
  artifact: NodeArtifact;
  glossaryIds: string[];
  tools: string[];
}

export interface ProductionEdge {
  id: string;
  from: string;
  to: string;
  type: EdgeType;
  label?: string;
}

export interface RoleDefinition {
  id: string;
  title: string;
  shortTitle: string;
  department: 'Leadership' | 'Product & Design' | 'Engineering' | 'Platform & SRE' | 'Quality & Security' | 'Data & Support';
  icon: IconName;
  accent: string;
  summary: string;
  dailyTasks: string[];
  juniorFocus: string;
  seniorFocus: string;
  keyTools: string[];
  collaboratesWith: string[];
}

export interface GlossaryTerm {
  id: string;
  term: string;
  category: 'Planning' | 'Git & Review' | 'CI/CD' | 'Infra & Data' | 'SRE & Ops' | 'Security' | 'Growth';
  simple: string;
  analogy: string;
  relatedNodeIds: string[];
}

export interface WalkthroughStep {
  step: number;
  phaseId: PhaseId;
  nodeId: string;
  actor: string;
  headline: string;
  story: string;
  snippetLabel: string;
  snippet: string;
  juniorTakeaway: string;
}

export type RaciCode = 'R' | 'A' | 'C' | 'I' | '-';

export interface RaciRow {
  activity: string;
  phaseId: PhaseId;
  nodeId: string;
  note: string;
  scores: Record<string, RaciCode>;
}

export type RoleTrackId = 'all' | 'fe' | 'be' | 'sre' | 'qa' | 'designer' | 'ai';

export type BlastRadius =
  | 'Outage'
  | 'Data Breach'
  | 'Double Charge'
  | 'Slow Shipping'
  | 'Bad UX'
  | 'Burnout'
  | 'Cloud Waste';

export type CaseStudyId = 'none' | 'indie' | 'yc' | 'payments' | 'hyperscale';

export type EdgeStyle = 'bezier' | 'orthogonal';

export type FontPreset = 'geist' | 'mono' | 'readable';

export type LangMode = 'en' | 'simple' | 'hi' | 'es' | 'ja';

export interface PersistedPrefs {
  learnedIds: string[];
  bookmarkedIds: string[];
  checklistIds: string[];
  nodeNotes: Record<string, string>;
  teamToolOverrides: Record<string, string>;
  quizBestStreak: number;
  quizAnswered: number;
  theme: ThemeMode;
  monoMode: boolean;
  highContrast: boolean;
  focusMode: boolean;
  fresherOnly: boolean;
  showFlowDots: boolean;
  showBlastBadges: boolean;
  edgeStyle: EdgeStyle;
  hopDistance: 1 | 2 | 4;
  gridStyle: 'dots' | 'lines' | 'none';
  companySize: CompanySize;
  roleTrack: RoleTrackId;
  caseStudy: CaseStudyId;
  treeStyle: TreeStyle;
  fontPreset: FontPreset;
  langMode: LangMode;
  collapsedPhases: PhaseId[];
}
