'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

// Position and size of a floating window, kept inside the viewport and saved in
// localStorage so it opens where the visitor left it.

export type Rect = { x: number; y: number; w: number; h: number };
export type ResizeDir = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

const STORAGE_KEY = 'kathiravanbot-window';
const MARGIN = 8;
export const MIN_W = 300;
export const MIN_H = 360;
const MAX_W = 760;
const MAX_H = 900;
const DEFAULT_W = 340;
const DEFAULT_H = 480;

function viewport() {
  return { vw: window.innerWidth, vh: window.innerHeight };
}

export function defaultRect(): Rect {
  const { vw, vh } = viewport();
  const w = Math.min(DEFAULT_W, vw - MARGIN * 2);
  const h = Math.min(DEFAULT_H, vh - MARGIN * 2);
  // Matches the old fixed placement: 24px from the right, 80px from the bottom.
  return { w, h, x: vw - w - 24, y: vh - h - 80 };
}

export function clampRect(r: Rect): Rect {
  const { vw, vh } = viewport();
  const maxW = Math.max(MIN_W, Math.min(MAX_W, vw - MARGIN * 2));
  const maxH = Math.max(MIN_H, Math.min(MAX_H, vh - MARGIN * 2));
  const w = Math.min(Math.max(r.w, MIN_W), maxW);
  const h = Math.min(Math.max(r.h, MIN_H), maxH);
  const x = Math.min(Math.max(r.x, MARGIN), Math.max(MARGIN, vw - w - MARGIN));
  const y = Math.min(Math.max(r.y, MARGIN), Math.max(MARGIN, vh - h - MARGIN));
  return { x, y, w, h };
}

function load(): Rect | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const r = JSON.parse(raw) as Partial<Rect>;
    if ([r.x, r.y, r.w, r.h].every((n) => typeof n === 'number' && Number.isFinite(n))) {
      return clampRect(r as Rect);
    }
  } catch {
    // Ignore broken or blocked storage.
  }
  return null;
}

function save(r: Rect) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(r));
  } catch {
    // Storage can be full or blocked; the window still works.
  }
}

type Gesture =
  | { kind: 'move'; startX: number; startY: number; start: Rect }
  | { kind: 'resize'; dir: ResizeDir; startX: number; startY: number; start: Rect };

export function useFloatingWindow(enabled: boolean) {
  const [rect, setRect] = useState<Rect | null>(null);
  const [active, setActive] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  const latest = useRef<Rect | null>(null);
  latest.current = rect;

  // Restore the saved rect (or the default) when the feature turns on.
  useEffect(() => {
    if (!enabled) return;
    setRect(load() ?? defaultRect());
  }, [enabled]);

  // Keep the window on screen when the browser is resized.
  useEffect(() => {
    if (!enabled) return;
    const onResize = () => setRect((r) => (r ? clampRect(r) : r));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [enabled]);

  const onPointerMove = useCallback((e: PointerEvent) => {
    const g = gesture.current;
    if (!g) return;
    const dx = e.clientX - g.startX;
    const dy = e.clientY - g.startY;
    const s = g.start;
    if (g.kind === 'move') {
      setRect(clampRect({ ...s, x: s.x + dx, y: s.y + dy }));
      return;
    }
    let { x, y, w, h } = s;
    if (g.dir.includes('e')) w = s.w + dx;
    if (g.dir.includes('s')) h = s.h + dy;
    if (g.dir.includes('w')) {
      w = Math.max(MIN_W, s.w - dx);
      x = s.x + (s.w - w);
    }
    if (g.dir.includes('n')) {
      h = Math.max(MIN_H, s.h - dy);
      y = s.y + (s.h - h);
    }
    // Clamp the size first, then keep the opposite edge where it was.
    const c = clampRect({ x, y, w, h });
    if (g.dir.includes('w')) c.x = Math.max(MARGIN, s.x + s.w - c.w);
    if (g.dir.includes('n')) c.y = Math.max(MARGIN, s.y + s.h - c.h);
    setRect(c);
  }, []);

  const end = useCallback(() => {
    gesture.current = null;
    setActive(false);
    document.body.style.userSelect = '';
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', end);
    window.removeEventListener('pointercancel', end);
    if (latest.current) save(latest.current);
  }, [onPointerMove]);

  const begin = useCallback(
    (e: ReactPointerEvent, g: Omit<Gesture, 'startX' | 'startY' | 'start'> & { dir?: ResizeDir }) => {
      if (!enabled || !latest.current || e.button !== 0) return;
      e.preventDefault();
      gesture.current = { ...(g as Gesture), startX: e.clientX, startY: e.clientY, start: latest.current };
      setActive(true);
      document.body.style.userSelect = 'none';
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    },
    [enabled, onPointerMove, end],
  );

  useEffect(() => end, [end]);

  const startMove = useCallback(
    (e: ReactPointerEvent) => {
      // Clicks on the header's buttons should not start a drag.
      if ((e.target as HTMLElement).closest('button, a, input')) return;
      begin(e, { kind: 'move' });
    },
    [begin],
  );

  const startResize = useCallback(
    (dir: ResizeDir) => (e: ReactPointerEvent) => {
      e.stopPropagation();
      begin(e, { kind: 'resize', dir });
    },
    [begin],
  );

  const reset = useCallback(() => {
    const r = defaultRect();
    setRect(r);
    save(r);
  }, []);

  return { rect, active, startMove, startResize, reset };
}
