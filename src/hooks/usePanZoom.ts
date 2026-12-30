import { useCallback, useEffect, useRef, useState } from 'react';

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.2;
const MAX_SCALE = 1.65;

function clampScale(s: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
}

export function usePanZoom(initial: CameraState = { x: 24, y: 12, scale: 0.8 }) {
  const [camera, setCamera] = useState<CameraState>(initial);
  const [isDragging, setIsDragging] = useState(false);
  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);
  const pendingMoveRef = useRef<{ x: number; y: number } | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastDragMovedRef = useRef(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const zoomBy = useCallback((factor: number) => {
    setCamera((prev) => {
      const vp = viewportRef.current;
      const cx = vp ? vp.clientWidth / 2 : 500;
      const cy = vp ? vp.clientHeight / 2 : 350;
      const nextScale = clampScale(prev.scale * factor);
      const ratio = nextScale / prev.scale;
      return {
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
        scale: nextScale,
      };
    });
  }, []);

  const fitBox = useCallback((boxX: number, boxY: number, boxW: number, boxH: number, pad = 36) => {
    const vp = viewportRef.current;
    if (!vp) return;
    const vw = Math.max(200, vp.clientWidth - pad * 2);
    const vh = Math.max(200, vp.clientHeight - pad * 2);
    const scale = clampScale(Math.min(vw / boxW, vh / boxH, 1.05));
    const x = (vp.clientWidth - boxW * scale) / 2 - boxX * scale;
    const y = (vp.clientHeight - boxH * scale) / 2 - boxY * scale;
    setCamera({ x, y, scale });
  }, []);

  const focusPoint = useCallback((worldX: number, worldY: number, targetScale?: number) => {
    const vp = viewportRef.current;
    if (!vp) return;
    setCamera((prev) => {
      const s = targetScale !== undefined ? clampScale(targetScale) : Math.max(prev.scale, 0.85);
      return {
        x: vp.clientWidth / 2 - worldX * s,
        y: vp.clientHeight / 2 - worldY * s,
        scale: s,
      };
    });
  }, []);

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) return;
    if (e.button !== 0 && e.button !== 1) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, [data-no-pan="true"]')) return;
    lastDragMovedRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: camera.x,
      origY: camera.y,
      moved: false,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }, [camera.x, camera.y]);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
      lastDragMovedRef.current = true;
    }
    pendingMoveRef.current = { x: drag.origX + dx, y: drag.origY + dy };
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const next = pendingMoveRef.current;
        if (!next) return;
        setCamera((prev) => (prev.x === next.x && prev.y === next.y ? prev : { ...prev, x: next.x, y: next.y }));
      });
    }
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    const last = pendingMoveRef.current;
    if (last) {
      setCamera((prev) => ({ ...prev, x: last.x, y: last.y }));
      pendingMoveRef.current = null;
    }
    lastDragMovedRef.current = drag.moved;
    dragRef.current = null;
    setIsDragging(false);
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore release errors
    }
  }, []);

  const consumeDragMoved = useCallback(() => {
    const moved = lastDragMovedRef.current;
    lastDragMovedRef.current = false;
    return moved;
  }, []);

  // Passive:false wheel listener with rAF batching for buttery cursor-anchored zoom & trackpad pan
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let wheelRaf: number | null = null;
    let accDx = 0;
    let accDy = 0;
    let lastZoomEvent: { mx: number; my: number; factor: number } | null = null;

    const flush = () => {
      wheelRaf = null;
      const z = lastZoomEvent;
      const dx = accDx;
      const dy = accDy;
      lastZoomEvent = null;
      accDx = 0;
      accDy = 0;

      if (z) {
        setCamera((prev) => {
          const nextScale = clampScale(prev.scale * z.factor);
          const ratio = nextScale / prev.scale;
          return {
            x: z.mx - (z.mx - prev.x) * ratio,
            y: z.my - (z.my - prev.y) * ratio,
            scale: nextScale,
          };
        });
      } else if (dx !== 0 || dy !== 0) {
        setCamera((prev) => ({
          ...prev,
          x: prev.x - dx,
          y: prev.y - dy,
        }));
      }
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        const factor = e.deltaY < 0 ? 1.12 : 0.89;
        lastZoomEvent = {
          mx: e.clientX - rect.left,
          my: e.clientY - rect.top,
          factor: lastZoomEvent ? lastZoomEvent.factor * factor : factor,
        };
      } else {
        accDx += e.deltaX;
        accDy += e.deltaY;
      }
      if (wheelRaf === null) wheelRaf = window.requestAnimationFrame(flush);
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      el.removeEventListener('wheel', handleWheel);
      if (wheelRaf !== null) window.cancelAnimationFrame(wheelRaf);
    };
  }, []);

  return {
    camera,
    setCamera,
    isDragging,
    viewportRef,
    zoomBy,
    fitBox,
    focusPoint,
    consumeDragMoved,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
