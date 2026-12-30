import { PHASE_MAP } from '../data';
import type { GraphLayout } from './layout';
import { downloadBlob } from './storage';
import type { ThemeMode } from '../types/production';

function escapeXml(raw: string): string {
  return raw
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function truncateToWidth(text: string, maxPx: number, charPx: number): string {
  const maxChars = Math.max(6, Math.floor(maxPx / charPx));
  return text.length > maxChars ? `${text.slice(0, maxChars - 1)}...` : text;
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
  parts.push('<defs>');
  parts.push(
    `<marker id="poster-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M 0 1.5 L 7 4 L 0 6.5 z" fill="${muted}" /></marker>`
  );
  for (const pos of layout.nodes) {
    parts.push(
      `<clipPath id="clip-${escapeXml(pos.node.id)}"><rect x="${pos.x + 6}" y="${pos.y + 4}" width="${Math.max(10, pos.width - 12)}" height="${Math.max(10, pos.height - 8)}" /></clipPath>`
    );
  }
  parts.push('</defs>');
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

  // Pyramid Tier Labels
  if (layout.style === 'pyramid' && layout.tierBands) {
    for (const band of layout.tierBands) {
      parts.push(
        `<text x="${layout.width / 2}" y="${band.y + 18}" text-anchor="middle" font-size="13" font-family="Geist Mono, monospace" font-weight="600" fill="${muted}">${escapeXml(band.label.toUpperCase())}</text>`
      );
    }
  }

  // Non-radial Columns / Phase Containers
  if (layout.style !== 'radial') {
    for (const col of layout.columns) {
      parts.push(
        `<rect x="${col.x}" y="${col.y}" width="${col.width}" height="${col.height}" rx="8" fill="${panel}" stroke="${border}" stroke-width="1.5" />`
      );
      if (col.collapsed && layout.style === 'horizontal') {
        const cx = col.x + col.width / 2;
        const cy = col.y + 84;
        parts.push(
          `<text x="${cx}" y="${cy}" text-anchor="middle" font-size="12" font-family="Geist Mono, monospace" font-weight="700" fill="${ink}">${escapeXml(col.phase.index)}</text>`
        );
        parts.push(
          `<text x="${cx}" y="${cy + 36}" transform="rotate(-90 ${cx} ${cy + 110})" font-size="11" fill="${muted}">${escapeXml(col.phase.shortTitle)}</text>`
        );
      } else {
        parts.push(
          `<text x="${col.x + 16}" y="${col.y + 30}" font-size="14" font-weight="700" fill="${ink}">${escapeXml(truncateToWidth(`PHASE ${col.phase.index}: ${col.phase.title}`, col.width - 32, 8))}</text>`
        );
      }
    }
  }

  // Radial Guide Rings & Branches drawn BEFORE hubs so text stays crisp on top
  if (layout.style === 'radial' && layout.centerX !== undefined && layout.centerY !== undefined) {
    for (const r of layout.guideRadii ?? [620, 1020]) {
      parts.push(
        `<circle cx="${layout.centerX}" cy="${layout.centerY}" r="${r}" fill="none" stroke="${border}" stroke-width="1.2" stroke-dasharray="8 8" opacity="0.5" />`
      );
    }
    for (const br of layout.branches) {
      parts.push(
        `<path d="${br.d}" fill="none" stroke="${br.isCoreSpoke ? br.accent : border}" stroke-width="${br.isCoreSpoke ? 2.2 : 1}" opacity="${br.isCoreSpoke ? 0.72 : 0.3}" />`
      );
    }
    // Hubs drawn AFTER branches
    for (const col of layout.columns) {
      parts.push(
        `<rect x="${col.x}" y="${col.y}" width="${col.width}" height="${col.height}" rx="28" fill="${panel}" stroke="${border}" stroke-width="2" />`
      );
      parts.push(
        `<text x="${col.x + col.width / 2}" y="${col.y + col.height / 2 + 5}" text-anchor="middle" font-size="13.5" font-weight="600" fill="${ink}">${escapeXml(`${col.phase.index} ${col.phase.shortTitle}`)}</text>`
      );
    }
    parts.push(
      `<circle cx="${layout.centerX}" cy="${layout.centerY}" r="118" fill="${nodeBg}" stroke="${ink}" stroke-width="3" />`
    );
    parts.push(
      `<text x="${layout.centerX}" y="${layout.centerY + 6}" text-anchor="middle" font-size="22" font-weight="700" fill="${ink}">ShipTree Core</text>`
    );
  }

  // Directed Edges with arrowheads & labels
  for (const edge of layout.edges) {
    parts.push(
      `<path d="${edge.d}" fill="none" stroke="${edge.type === 'escalation' ? '#ef4444' : muted}" stroke-width="1.2" opacity="0.52" marker-end="url(#poster-arrow)" ${
        edge.type === 'gate' || edge.type === 'feedback' || edge.type === 'review' ? 'stroke-dasharray="5 4"' : ''
      } />`
    );
    if (edge.label) {
      const lw = edge.label.length * 6.2 + 10;
      parts.push(
        `<rect x="${edge.labelX - lw / 2}" y="${edge.labelY - 7}" width="${lw}" height="14" rx="3" fill="${bg}" stroke="${border}" stroke-width="0.8" />`
      );
      parts.push(
        `<text x="${edge.labelX}" y="${edge.labelY + 3}" text-anchor="middle" font-size="9" font-family="Geist Mono, monospace" fill="${muted}">${escapeXml(edge.label)}</text>`
      );
    }
  }

  // Nodes with semantic shapes & text clip paths
  for (const pos of layout.nodes) {
    const accent = PHASE_MAP[pos.node.phaseId].accent;
    const isDiamond = pos.node.shape === 'diamond';
    const rx = pos.node.shape === 'pill' ? pos.height / 2 : pos.node.shape === 'circle' ? 16 : 6;
    const dash = isDiamond ? ' stroke-dasharray="5 3"' : '';
    parts.push(
      `<rect x="${pos.x}" y="${pos.y}" width="${pos.width}" height="${pos.height}" rx="${rx}" fill="${nodeBg}" stroke="${border}" stroke-width="1.5"${dash} />`
    );
    parts.push(`<g clip-path="url(#clip-${escapeXml(pos.node.id)})">`);
    if (isDiamond) {
      parts.push(
        `<rect x="${pos.x + 12}" y="${pos.y + 11}" width="8" height="8" rx="1" transform="rotate(45 ${pos.x + 16} ${pos.y + 15})" fill="${accent}" />`
      );
    } else {
      parts.push(`<rect x="${pos.x + 10}" y="${pos.y + 12}" width="6" height="6" rx="1" fill="${accent}" />`);
    }
    parts.push(
      `<text x="${pos.x + 24}" y="${pos.y + 19}" font-size="9.5" font-family="Geist Mono, monospace" fill="${muted}">${escapeXml(pos.node.shortCode)}</text>`
    );
    parts.push(
      `<text x="${pos.x + 10}" y="${pos.y + 39}" font-size="11.5" font-weight="600" fill="${ink}">${escapeXml(truncateToWidth(pos.node.title, pos.width - 20, 6.8))}</text>`
    );
    parts.push(
      `<text x="${pos.x + 10}" y="${pos.y + 56}" font-size="9.2" fill="${muted}">${escapeXml(truncateToWidth(pos.node.tagline, pos.width - 20, 5.4))}</text>`
    );
    parts.push('</g>');
  }

  parts.push('</g>');
  parts.push('</svg>');
  return parts.join('\n');
}

export function downloadPosterSvg(layout: GraphLayout, theme: ThemeMode): void {
  const svg = buildPosterSvg(layout, theme);
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  downloadBlob(blob, `shiptree-a0-${layout.style}.svg`);
}
