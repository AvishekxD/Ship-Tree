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
  validateGraphData,
} from '../src/data';
import { computeGraphLayout } from '../src/lib/layout';
import { buildPosterSvg } from '../src/lib/exportPoster';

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
    expect(Object.keys(I18N)).toEqual(['en', 'simple', 'hi', 'es', 'ja']);
    const sampleSvg = buildPosterSvg(computeGraphLayout([], 'pyramid'), 'dark');
    expect(sampleSvg.startsWith('<?xml')).toBe(true);
    expect(sampleSvg).toContain('width="1189mm"');
    expect(sampleSvg).toContain('</svg>');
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
