import { useCallback, useEffect, useRef, useState } from 'react';

export interface CameraState {
  x: number;
  y: number;
  scale: number;
}

const MIN_SCALE = 0.12;
const MAX_SCALE = 1.65;
const WHEEL_SETTLE_MS = 120;

function clampScale(s: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, s));
}

export function usePanZoom(
  initial: CameraState = { x: 24, y: 12, scale: 0.8 },
  onFrame?: (cam: CameraState) => void
) {
  const [camera, setCameraState] = useState<CameraState>(initial);
  const [isDragging, setIsDragging] = useState(false);

  const cameraRef = useRef<CameraState>(initial);
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  const dragRef = useRef<{ pointerId: number; startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);
  const pendingMoveRef = useRef<CameraState | null>(null);
  const rafRef = useRef<number | null>(null);
  const wheelSettleRef = useRef<number | null>(null);
  const lastDragMovedRef = useRef(false);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  const commitCamera = useCallback((next: CameraState) => {
    cameraRef.current = next;
    onFrameRef.current?.(next);
    setCameraState(next);
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      if (wheelSettleRef.current !== null) window.clearTimeout(wheelSettleRef.current);
    };
  }, []);

  const zoomBy = useCallback(
    (factor: number) => {
      const vp = viewportRef.current;
      const cx = vp ? vp.clientWidth / 2 : 500;
      const cy = vp ? vp.clientHeight / 2 : 350;
      const prev = cameraRef.current;
      const nextScale = clampScale(prev.scale * factor);
      const ratio = nextScale / prev.scale;
      commitCamera({
        x: cx - (cx - prev.x) * ratio,
        y: cy - (cy - prev.y) * ratio,
        scale: nextScale,
      });
    },
    [commitCamera]
  );

  const fitBox = useCallback(
    (boxX: number, boxY: number, boxW: number, boxH: number, pad = 36) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const vw = Math.max(200, vp.clientWidth - pad * 2);
      const vh = Math.max(200, vp.clientHeight - pad * 2);
      const scale = clampScale(Math.min(vw / boxW, vh / boxH, 1.05));
      const x = (vp.clientWidth - boxW * scale) / 2 - boxX * scale;
      const y = (vp.clientHeight - boxH * scale) / 2 - boxY * scale;
      commitCamera({ x, y, scale });
    },
    [commitCamera]
  );

  const focusPoint = useCallback(
    (worldX: number, worldY: number, targetScale?: number) => {
      const vp = viewportRef.current;
      if (!vp) return;
      const prev = cameraRef.current;
      const s = targetScale !== undefined ? clampScale(targetScale) : Math.max(prev.scale, 0.85);
      commitCamera({
        x: vp.clientWidth / 2 - worldX * s,
        y: vp.clientHeight / 2 - worldY * s,
        scale: s,
      });
    },
    [commitCamera]
  );

  const onPointerDown = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) return;
    if (e.button !== 0 && e.button !== 1) return;
    const target = e.target as HTMLElement;
    if (target.closest('button, a, input, select, [data-no-pan="true"]')) return;
    if (wheelSettleRef.current !== null) {
      window.clearTimeout(wheelSettleRef.current);
      wheelSettleRef.current = null;
    }
    lastDragMovedRef.current = false;
    const cur = cameraRef.current;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      origX: cur.x,
      origY: cur.y,
      moved: false,
    };
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;
    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      drag.moved = true;
      lastDragMovedRef.current = true;
    }
    const nextCam: CameraState = {
      x: drag.origX + dx,
      y: drag.origY + dy,
      scale: cameraRef.current.scale,
    };
    pendingMoveRef.current = nextCam;
    if (rafRef.current === null) {
      rafRef.current = window.requestAnimationFrame(() => {
        rafRef.current = null;
        const next = pendingMoveRef.current;
        if (!next) return;
        cameraRef.current = next;
        // Zero React renders during drag: update DOM directly via callback ref!
        onFrameRef.current?.(next);
      });
    }
  }, []);

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      const last = pendingMoveRef.current ?? cameraRef.current;
      pendingMoveRef.current = null;
      lastDragMovedRef.current = drag.moved;
      dragRef.current = null;
      setIsDragging(false);
      // Commit once on pointerup so viewport culling catches up cleanly
      commitCamera(last);
      try {
        e.currentTarget.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore release errors
      }
    },
    [commitCamera]
  );

  const consumeDragMoved = useCallback(() => {
    const moved = lastDragMovedRef.current;
    lastDragMovedRef.current = false;
    return moved;
  }, []);

  // Passive:false wheel listener: direct DOM updates at 60-120fps, React commit only on settle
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

      const prev = cameraRef.current;
      let next: CameraState = prev;
      if (z) {
        const nextScale = clampScale(prev.scale * z.factor);
        const ratio = nextScale / prev.scale;
        next = {
          x: z.mx - (z.mx - prev.x) * ratio,
          y: z.my - (z.my - prev.y) * ratio,
          scale: nextScale,
        };
      } else if (dx !== 0 || dy !== 0) {
        next = { ...prev, x: prev.x - dx, y: prev.y - dy };
      }

      cameraRef.current = next;
      onFrameRef.current?.(next);

      if (wheelSettleRef.current !== null) window.clearTimeout(wheelSettleRef.current);
      wheelSettleRef.current = window.setTimeout(() => {
        wheelSettleRef.current = null;
        setCameraState(cameraRef.current);
      }, WHEEL_SETTLE_MS);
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
    cameraRef,
    isDragging,
    viewportRef,
    zoomBy,
    fitBox,
    focusPoint,
    setCamera: commitCamera,
    consumeDragMoved,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}
