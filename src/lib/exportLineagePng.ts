import { INCOMING_EDGES, NODE_MAP, OUTGOING_EDGES, PHASE_MAP, getBlastRadius } from '../data';
import { downloadBlob } from './storage';
import type { ThemeMode } from '../types/production';

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function truncateText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let out = text;
  while (out.length > 1 && ctx.measureText(`${out}...`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}...`;
}

/** Generate a crisp 1200x630 social/README PNG card of a node and its immediate lineage. */
export async function exportLineagePng(nodeId: string, theme: ThemeMode): Promise<void> {
  const node = NODE_MAP[nodeId];
  if (!node) return;
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }
  const phase = PHASE_MAP[node.phaseId];
  const blast = getBlastRadius(node);
  const incoming = (INCOMING_EDGES[node.id] ?? []).map((e) => NODE_MAP[e.from]).filter(Boolean).slice(0, 4);
  const outgoing = (OUTGOING_EDGES[node.id] ?? []).map((e) => NODE_MAP[e.to]).filter(Boolean).slice(0, 4);

  const W = 1200;
  const H = 630;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const isLight = theme === 'light';
  const bg = isLight ? '#ffffff' : '#000000';
  const panel = isLight ? '#f4f4f5' : '#0d0d0d';
  const border = isLight ? '#d4d4d8' : '#333333';
  const ink = isLight ? '#09090b' : '#ffffff';
  const muted = isLight ? '#52525b' : '#a1a1aa';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Exposed subtle grid border
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, W - 64, H - 64);

  // Top meta line
  ctx.fillStyle = phase.accent;
  ctx.fillRect(68, 72, 12, 12);
  ctx.fillStyle = muted;
  ctx.font = '600 18px "Geist Mono", monospace';
  ctx.fillText(`SHIPTREE  |  PHASE ${phase.index}: ${phase.title.toUpperCase()}  |  ${node.shortCode}`, 92, 85);

  // Blast pill
  const pillText = `RISK: ${blast.toUpperCase()}`;
  ctx.font = '600 14px "Geist Mono", monospace';
  const pw = ctx.measureText(pillText).width + 32;
  ctx.fillStyle = panel;
  ctx.strokeStyle = border;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(W - 68 - pw, 58, pw, 36, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.fillText(pillText, W - 68 - pw / 2, 81);
  ctx.textAlign = 'left';

  // Title & tagline
  ctx.fillStyle = ink;
  ctx.font = '700 48px "Geist Sans", sans-serif';
  ctx.fillText(truncateText(ctx, node.title, W - 136), 68, 162);

  ctx.fillStyle = muted;
  ctx.font = '400 22px "Geist Sans", sans-serif';
  ctx.fillText(truncateText(ctx, node.tagline, W - 136), 68, 204);

  // Plain summary
  ctx.fillStyle = ink;
  ctx.font = '400 18px "Geist Sans", sans-serif';
  const sumLines = wrapText(ctx, node.plainSummary, W - 136).slice(0, 3);
  for (let i = 0; i < sumLines.length; i++) {
    ctx.fillText(sumLines[i], 68, 256 + i * 28);
  }

  // Upstream & Downstream boxes
  const boxY = 368;
  const boxW = 496;
  const boxH = 166;
  const drawBox = (x: number, heading: string, items: typeof incoming) => {
    ctx.fillStyle = panel;
    ctx.strokeStyle = border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, boxY, boxW, boxH, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = muted;
    ctx.font = '600 14px "Geist Mono", monospace';
    ctx.fillText(heading, x + 22, boxY + 34);

    ctx.fillStyle = ink;
    ctx.font = '500 18px "Geist Sans", sans-serif';
    if (items.length === 0) {
      ctx.fillStyle = muted;
      ctx.fillText('None (entry / terminal node)', x + 22, boxY + 74);
    } else {
      items.forEach((item, idx) => {
        ctx.fillText(truncateText(ctx, `• ${item.title} (${item.shortCode})`, boxW - 44), x + 22, boxY + 72 + idx * 28);
      });
    }
  };

  drawBox(68, 'UPSTREAM HANDOFFS', incoming);
  drawBox(636, 'DOWNSTREAM HANDOFFS', outgoing);

  // Footer
  ctx.fillStyle = muted;
  ctx.font = '500 15px "Geist Mono", monospace';
  ctx.fillText(`Tools: ${node.tools.slice(0, 4).join('  ·  ')}`, 68, 574);
  ctx.textAlign = 'right';
  ctx.fillText('shiptree-blueprint', W - 68, 574);

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
  if (blob) downloadBlob(blob, `shiptree-${node.id}.png`);
}
