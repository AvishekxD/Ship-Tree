import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  ALL_NODES,
  CASE_STUDIES,
  EDGES,
  EVOLUTION_STAGES,
  GLOSSARY,
  GLOSSARY_MAP,
  I18N,
  NODE_MAP,
  PACKET_TRACES,
  PHASES,
  PHASE_MAP,
  RACI_ROWS,
  ROLES,
  ROLE_TRACKS,
  WALKTHROUGH,
  getSizeVerdict,
  traceFailureBlast,
  validateGraphData,
} from '../src/data';
import { computeGraphLayout } from '../src/lib/layout';
import { buildPosterSvg } from '../src/lib/exportPoster';
import { sanitizePrefs } from '../src/lib/sanitizePrefs';
import { DEFAULT_PREFS } from '../src/lib/storage';
import { getStandupScript } from '../src/data';

function walkFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, out);
    else if (/\.(ts|tsx|css|html|md|json|yml|yaml)$/.test(entry.name)) out.push(full);
  }
  return out;
}

describe('ShipTree Knowledge Graph Integrity', () => {
  it('passes built-in validateGraphData() with zero warnings', () => {
    expect(validateGraphData()).toEqual([]);
  });

  it('contains 12 ordered phases and 126 unique nodes', () => {
    expect(PHASES).toHaveLength(12);
    expect(ALL_NODES.length).toBe(126);
    expect(Object.keys(NODE_MAP)).toHaveLength(ALL_NODES.length);
  });

  it('ensures every node has complete fresher-first learning fields', () => {
    for (const node of ALL_NODES) {
      expect(PHASE_MAP[node.phaseId], `phase on ${node.id}`).toBeDefined();
      expect(node.plainSummary.trim().length, `plainSummary on ${node.id}`).toBeGreaterThan(20);
      expect(node.whyItMatters.trim().length, `whyItMatters on ${node.id}`).toBeGreaterThan(15);
      expect(node.juniorTask.trim().length, `juniorTask on ${node.id}`).toBeGreaterThan(10);
      expect(node.seniorTask.trim().length, `seniorTask on ${node.id}`).toBeGreaterThan(10);
      expect(node.who.length, `who on ${node.id}`).toBeGreaterThan(0);
      expect(node.fresherMistakes.length, `fresherMistakes on ${node.id}`).toBeGreaterThan(0);
      expect(node.artifact.code.trim().length, `artifact.code on ${node.id}`).toBeGreaterThan(5);
      for (const gid of node.glossaryIds) {
        expect(GLOSSARY_MAP[gid], `glossary '${gid}' on '${node.id}'`).toBeDefined();
      }
    }
  });

  it('has zero orphan or duplicate edges', () => {
    const ids = new Set<string>();
    for (const edge of EDGES) {
      expect(ids.has(edge.id), `duplicate edge ${edge.id}`).toBe(false);
      ids.add(edge.id);
      expect(NODE_MAP[edge.from], `edge ${edge.id} from`).toBeDefined();
      expect(NODE_MAP[edge.to], `edge ${edge.id} to`).toBeDefined();
    }
  });

  it('references valid node IDs in walkthrough, RACI, glossary, and evolution stages', () => {
    expect(ROLES.length).toBe(18);
    expect(GLOSSARY.length).toBe(49);
    expect(WALKTHROUGH.length).toBe(16);
    expect(EVOLUTION_STAGES.length).toBe(7);

    for (const step of WALKTHROUGH) {
      expect(NODE_MAP[step.nodeId], `walkthrough ${step.step}`).toBeDefined();
    }
    for (const row of RACI_ROWS) {
      expect(NODE_MAP[row.nodeId], `raci ${row.activity}`).toBeDefined();
    }
    for (const term of GLOSSARY) {
      for (const nid of term.relatedNodeIds) {
        expect(NODE_MAP[nid], `glossary ${term.id} -> ${nid}`).toBeDefined();
      }
    }
    for (const stage of EVOLUTION_STAGES) {
      for (const added of stage.addedNow) {
        expect(NODE_MAP[added.nodeId], `evolution ${stage.id} -> ${added.nodeId}`).toBeDefined();
      }
    }
  });

  it('computes deterministic horizontal, vertical, radial, and pyramid layouts with zero NaN coords', () => {
    for (const style of ['horizontal', 'vertical', 'radial', 'pyramid'] as const) {
      for (const edgeStyle of ['bezier', 'orthogonal'] as const) {
        const layout = computeGraphLayout([], style, {
          edgeStyle,
          focusedSector: style === 'radial' ? 'cicd' : null,
        });
        expect(layout.nodes).toHaveLength(ALL_NODES.length);
        expect(layout.width).toBeGreaterThan(500);
        expect(layout.height).toBeGreaterThan(500);
        if (style === 'radial') {
          expect(layout.branches.length).toBeGreaterThan(PHASES.length);
        }
        if (style === 'pyramid') {
          expect(layout.tierBands?.length).toBe(5);
        }
        for (const pos of layout.nodes) {
          expect(Number.isFinite(pos.x), `${style}/${edgeStyle} x ${pos.node.id}`).toBe(true);
          expect(Number.isFinite(pos.y), `${style}/${edgeStyle} y ${pos.node.id}`).toBe(true);
        }
      }
    }
  });

  it('references valid node IDs in live packet trace paths', () => {
    expect(PACKET_TRACES.length).toBe(3);
    for (const trace of PACKET_TRACES) {
      expect(trace.steps.length).toBeGreaterThan(5);
      for (const step of trace.steps) {
        expect(NODE_MAP[step.nodeId], `packet ${trace.id} -> ${step.nodeId}`).toBeDefined();
      }
    }
  });

  it('produces zero overlapping node cards across horizontal, vertical, pyramid, and radial layouts', () => {
    const scenarios: Array<['horizontal' | 'vertical' | 'pyramid' | 'radial', 'strategy' | 'cicd' | 'collab' | 'ai' | null]> = [
      ['horizontal', null],
      ['vertical', null],
      ['pyramid', null],
      ['radial', null],
      ['radial', 'strategy'],
      ['radial', 'cicd'],
      ['radial', 'collab'],
      ['radial', 'ai'],
    ];
    for (const [style, focusedSector] of scenarios) {
      const layout = computeGraphLayout([], style, { focusedSector });
      for (let i = 0; i < layout.nodes.length; i++) {
        const a = layout.nodes[i];
        for (let j = i + 1; j < layout.nodes.length; j++) {
          const b = layout.nodes[j];
          const overlap =
            a.x < b.x + b.width &&
            a.x + a.width > b.x &&
            a.y < b.y + b.height &&
            a.y + a.height > b.y;
          expect(overlap, `${style}/${focusedSector ?? 'all'} overlap ${a.node.id} x ${b.node.id}`).toBe(false);
        }
      }
    }
  });

  it('sanitizes untrusted JSON prefs strictly against prototype pollution and invalid enums', () => {
    const malicious = JSON.parse(
      '{"caseStudy":"constructor","roleTrack":"bogus","companySize":"gigantic","langMode":"klingon","theme":"neon","quizBestStreak":"NaN","quizAnswered":-5,"learnedIds":["strat-prd","fake-node","strat-prd",42],"nodeNotes":{"__proto__":"bad","strat-prd":"ok","fake-id":"drop"},"teamToolOverrides":["not-an-object"]}'
    );
    const cleaned = sanitizePrefs(malicious, DEFAULT_PREFS);
    expect(cleaned.caseStudy).toBe('none');
    expect(cleaned.roleTrack).toBe('all');
    expect(cleaned.companySize).toBe('all');
    expect(cleaned.langMode).toBe('en');
    expect(cleaned.theme).toBe('dark');
    expect(cleaned.quizBestStreak).toBe(0);
    expect(cleaned.quizAnswered).toBe(0);
    expect(cleaned.learnedIds).toEqual(['strat-prd']);
    expect(cleaned.nodeNotes).toEqual({ 'strat-prd': 'ok' });
    expect(cleaned.teamToolOverrides).toEqual({});
    expect(sanitizePrefs(['array'], DEFAULT_PREFS)).toEqual(DEFAULT_PREFS);
    expect(sanitizePrefs('string', DEFAULT_PREFS)).toEqual(DEFAULT_PREFS);
  });

  it('preserves leading uppercase acronyms in standup/interview scripts', () => {
    const sqlNode = NODE_MAP['cicd-integration'];
    expect(getStandupScript(sqlNode).interview).not.toContain('sQL');
  });

  it('references valid node IDs in role tracks and case studies and builds A0 SVG posters', () => {
    for (const track of ROLE_TRACKS) {
      for (const nid of track.nodeIds) {
        expect(NODE_MAP[nid], `roleTrack ${track.id} -> ${nid}`).toBeDefined();
      }
    }
    for (const cs of CASE_STUDIES) {
      for (const nid of cs.nodeIds) {
        expect(NODE_MAP[nid], `caseStudy ${cs.id} -> ${nid}`).toBeDefined();
      }
    }
    expect(Object.keys(I18N)).toEqual(['en', 'simple']);
    const sampleSvg = buildPosterSvg(computeGraphLayout([], 'pyramid'), 'dark');
    expect(sampleSvg.startsWith('<?xml')).toBe(true);
    expect(sampleSvg).toContain('width="1189mm"');
    expect(sampleSvg).toContain('</svg>');
  });

  it('traces downstream failure blast radius without looping or crashing', () => {
    const blast = traceFailureBlast('inf-db', 3);
    expect(blast.nodeIds.has('inf-db')).toBe(true);
    expect(blast.nodeIds.size).toBeGreaterThanOrEqual(2);
    expect(blast.edgeIds.size).toBeGreaterThanOrEqual(1);
    const empty = traceFailureBlast('non-existent-id', 3);
    expect(empty.nodeIds.size).toBe(1);
  });

  it('returns coherent Company Size Lens verdicts', () => {
    const cpo = NODE_MAP['strat-cpo'];
    const prd = NODE_MAP['strat-prd'];
    expect(getSizeVerdict(cpo, 'all')).toBeNull();
    expect(getSizeVerdict(cpo, 'startup')).toBe('optional');
    expect(getSizeVerdict(cpo, 'scaleup')).toBe('recommended');
    expect(getSizeVerdict(cpo, 'enterprise')).toBe('required');
    expect(getSizeVerdict(prd, 'startup')).toBe('required');
  });
});

describe('Repository Typography & Hygiene', () => {
  it('contains zero em dashes or en dashes across source, docs, and agent files', () => {
    const files = [
      'README.md',
      'CHANGELOG.md',
      'index.html',
      'package.json',
      ...walkFiles('src'),
      ...walkFiles('docs'),
      ...walkFiles('agent'),
    ];
    const offending: string[] = [];
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      if (/[\u2013\u2014]/.test(content)) offending.push(file);
    }
    expect(offending).toEqual([]);
  });
});
