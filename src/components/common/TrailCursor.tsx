'use client';

import { useEffect, useRef } from 'react';

const RING_SIZE = 22;
const DOT_SIZE = 46;
const TRAIL_EASE = 0.075;
const FRAME_MS = 1000 / 60;

const CLICKABLE = 'a, button, [role="button"], label, select, summary, input, textarea';

export function TrailCursor() {
  const rootRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    const ring = ringRef.current;
    const dot = dotRef.current;
    if (!root || !ring || !dot) return;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let mouseX = -100;
    let mouseY = -100;
    let dotX = -100;
    let dotY = -100;
    let frame = 0;
    let lastTime = 0;
    let visible = false;
    let lastTarget: Element | null = null;
    let hovering = false;

    const tick = (now: number) => {
      frame = 0;
      const elapsed = lastTime ? Math.min(now - lastTime, 100) : FRAME_MS;
      lastTime = now;
      const k = reduceMotion.matches ? 1 : 1 - Math.pow(1 - TRAIL_EASE, elapsed / FRAME_MS);
      dotX += (mouseX - dotX) * k;
      dotY += (mouseY - dotY) * k;
      if (Math.abs(mouseX - dotX) < 0.1 && Math.abs(mouseY - dotY) < 0.1) {
        dotX = mouseX;
        dotY = mouseY;
        lastTime = 0;
      } else {
        frame = requestAnimationFrame(tick);
      }
      ring.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      dot.style.transform = `translate3d(${dotX}px, ${dotY}px, 0)`;
    };

    const show = (on: boolean) => {
      if (visible === on) return;
      visible = on;
      root.style.opacity = on ? '1' : '0';
    };

    const onMove = (e: MouseEvent) => {
      if (!visible) {
        if (dotX < 0) {
          dotX = e.clientX;
          dotY = e.clientY;
        }
        show(true);
      }
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!frame) frame = requestAnimationFrame(tick);

      const el = e.target instanceof Element ? e.target : null;
      if (el && el !== lastTarget) {
        lastTarget = el;
        const isClick =
          !!el.closest(CLICKABLE) || window.getComputedStyle(el).cursor === 'pointer';
        if (isClick !== hovering) {
          hovering = isClick;
          root.toggleAttribute('data-hover', isClick);
        }
      }
    };

    const onLeave = () => show(false);
    const onDown = () => root.toggleAttribute('data-down', true);
    const onUp = () => root.toggleAttribute('data-down', false);

    const syncModal = () => {
      root.style.display =
        fine.matches && !document.body.hasAttribute('data-modal-open') ? '' : 'none';
    };
    const modalObserver = new MutationObserver(syncModal);
    modalObserver.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-modal-open'],
    });
    syncModal();

    const attach = () => {
      window.addEventListener('mousemove', onMove, { passive: true });
      window.addEventListener('mousedown', onDown, { passive: true });
      window.addEventListener('mouseup', onUp, { passive: true });
      document.documentElement.addEventListener('mouseleave', onLeave);
      window.addEventListener('blur', onLeave);
    };
    const detach = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      show(false);
    };

    const onPointerTypeChange = () => {
      syncModal();
      if (fine.matches) attach();
      else detach();
    };
    fine.addEventListener('change', onPointerTypeChange);
    if (fine.matches) attach();

    return () => {
      fine.removeEventListener('change', onPointerTypeChange);
      modalObserver.disconnect();
      detach();
    };
  }, []);

  return (
    <div ref={rootRef} className="trail-cursor" aria-hidden="true" style={{ opacity: 0 }}>
      <div ref={dotRef} className="trail-cursor__dot">
        <span style={{ width: DOT_SIZE, height: DOT_SIZE }} />
      </div>
      <div ref={ringRef} className="trail-cursor__ring">
        <span style={{ width: RING_SIZE, height: RING_SIZE }} />
      </div>
    </div>
  );
}
