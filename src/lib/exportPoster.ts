import { PHASE_MAP } from '../data';
import type { GraphLayout } from './layout';
import type { ThemeMode } from '../types/production';

function escapeXml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

/** Generate a razor-sharp monochrome print-ready A0 poster SVG of the current layout. */
export function buildPosterSvg(layout: GraphLayout, theme: ThemeMode = 'dark'): string {
  const isLight = theme === 'light';
  const bg = isLight ? '#ffffff' : '#000000';
  const panel = isLight ? '#fafafa' : '#0a0a0a';
  const nodeBg = isLight ? '#ffffff' : '#111111';
  const border = isLight ? '#d4d4d8' : '#333333';
  const ink = isLight ? '#09090b' : '#ffffff';
  const muted = isLight ? '#52525b' : '#a1a1aa';

  const pad = 120;
  const headerH = 140;
  const vbW = Math.ceil(layout.width + pad * 2);
  const vbH = Math.ceil(layout.height + pad * 2 + headerH);

  const parts: string[] = [];
  parts.push('<?xml version="1.0" encoding="UTF-8"?>');
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1189mm" height="841mm" viewBox="0 0 ${vbW} ${vbH}" font-family="Geist Sans, -apple-system, Segoe UI, sans-serif">`
  );
  parts.push(`<rect x="0" y="0" width="${vbW}" height="${vbH}" fill="${bg}" />`);

  // Poster Title Block
  parts.push(`<g transform="translate(${pad}, 48)">`);
  parts.push(
    `<text x="0" y="42" font-size="40" font-weight="700" fill="${ink}">ShipTree: A to Z Engineering Production Blueprint</text>`
  );
  parts.push(
    `<text x="0" y="76" font-size="18" font-family="Geist Mono, monospace" fill="${muted}">LAYOUT: ${escapeXml(layout.style.toUpperCase())} | 12 PHASES | ${layout.nodes.length} NODES | ${layout.edges.length} EDGES</text>`
  );
  parts.push(`<line x1="0" y1="100" x2="${layout.width}" y2="100" stroke="${border}" stroke-width="2" />`);
  parts.push('</g>');

  parts.push(`<g transform="translate(${pad}, ${headerH + 24})">`);

  // Columns / Phase Containers
  for (const col of layout.columns) {
    if (layout.style === 'radial') {
      parts.push(
        `<rect x="${col.x}" y="${col.y}" width="${col.width}" height="${col.height}" rx="28" fill="${panel}" stroke="${border}" stroke-width="2" />`
      );
      parts.push(
        `<text x="${col.x + col.width / 2}" y="${col.y + col.height / 2 + 5}" text-anchor="middle" font-size="14" font-weight="600" fill="${ink}">${escapeXml(`${col.phase.index} ${col.phase.shortTitle}`)}</text>`
      );
    } else {
      parts.push(
        `<rect x="${col.x}" y="${col.y}" width="${col.width}" height="${col.height}" rx="8" fill="${panel}" stroke="${border}" stroke-width="1.5" />`
      );
      parts.push(
        `<text x="${col.x + 16}" y="${col.y + 30}" font-size="14" font-weight="700" fill="${ink}">${escapeXml(`PHASE ${col.phase.index}: ${col.phase.title}`)}</text>`
      );
    }
  }

  // Radial Center Core & Branches
  if (layout.style === 'radial' && layout.centerX !== undefined && layout.centerY !== undefined) {
    for (const br of layout.branches) {
      parts.push(
        `<path d="${br.d}" fill="none" stroke="${br.isCoreSpoke ? br.accent : border}" stroke-width="${br.isCoreSpoke ? 2.2 : 1}" opacity="${br.isCoreSpoke ? 0.7 : 0.3}" />`
      );
    }
    parts.push(
      `<circle cx="${layout.centerX}" cy="${layout.centerY}" r="118" fill="${nodeBg}" stroke="${ink}" stroke-width="3" />`
    );
    parts.push(
      `<text x="${layout.centerX}" y="${layout.centerY + 6}" text-anchor="middle" font-size="22" font-weight="700" fill="${ink}">ShipTree Core</text>`
    );
  }

  // Directed Edges
  for (const edge of layout.edges) {
    parts.push(
      `<path d="${edge.d}" fill="none" stroke="${edge.type === 'escalation' ? '#ef4444' : muted}" stroke-width="1.2" opacity="0.5" ${
        edge.type === 'gate' || edge.type === 'feedback' || edge.type === 'review' ? 'stroke-dasharray="5 4"' : ''
      } />`
    );
  }

  // Nodes
  for (const pos of layout.nodes) {
    const accent = PHASE_MAP[pos.node.phaseId].accent;
    const rx = pos.node.shape === 'pill' ? pos.height / 2 : pos.node.shape === 'circle' ? 16 : 6;
    parts.push(
      `<rect x="${pos.x}" y="${pos.y}" width="${pos.width}" height="${pos.height}" rx="${rx}" fill="${nodeBg}" stroke="${border}" stroke-width="1.5" />`
    );
    parts.push(`<rect x="${pos.x + 10}" y="${pos.y + 12}" width="6" height="6" rx="1" fill="${accent}" />`);
    parts.push(
      `<text x="${pos.x + 22}" y="${pos.y + 19}" font-size="9.5" font-family="Geist Mono, monospace" fill="${muted}">${escapeXml(pos.node.shortCode)}</text>`
    );
    parts.push(
      `<text x="${pos.x + 10}" y="${pos.y + 40}" font-size="12" font-weight="600" fill="${ink}">${escapeXml(pos.node.title)}</text>`
    );
    parts.push(
      `<text x="${pos.x + 10}" y="${pos.y + 58}" font-size="9.5" fill="${muted}">${escapeXml(pos.node.tagline.slice(0, 42))}</text>`
    );
  }

  parts.push('</g>');
  parts.push('</svg>');
  return parts.join('\n');
}

export function downloadPosterSvg(layout: GraphLayout, theme: ThemeMode): void {
  const svg = buildPosterSvg(layout, theme);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `shiptree-a0-${layout.style}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}
