'use client';

import { useEffect, useRef, useState } from 'react';

export function CustomCursor() {
  const [isVisible, setIsVisible] = useState(false);
  const [isPointer, setIsPointer] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Check if mobile and hide cursor on mobile
    const checkMobile = () => {
      setIsMobile(window.matchMedia('(max-width: 768px)').matches);
    };
    checkMobile();
    const mediaQuery = window.matchMedia('(max-width: 768px)');
    mediaQuery.addEventListener('change', checkMobile);
    return () => mediaQuery.removeEventListener('change', checkMobile);
  }, []);

  useEffect(() => {
    const check = () =>
      setIsDark(document.documentElement.classList.contains('dark'));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const checkModal = () => {
      setModalOpen(document.body.hasAttribute('data-modal-open'));
    };
    checkModal();
    const observer = new MutationObserver(checkModal);
    observer.observe(document.body, {
      attributes: true,
      attributeFilter: ['data-modal-open'],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // Mouse events fire far more often than the screen refreshes. Batch them
    // into one update per frame, and only inspect the element under the
    // cursor when it changes (getComputedStyle forces a style recalculation).
    let frame = 0;
    let lastX = 0;
    let lastY = 0;
    let lastTarget: Element | null = null;
    let lastIsPointer = false;

    const update = () => {
      frame = 0;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${lastX}px, ${lastY}px)`;
      }
    };

    let visible = false;
    const onMove = (e: MouseEvent) => {
      // Show the dot on any movement. 'mouseenter' on the document is not
      // reliable, so after leaving the window or switching browser tabs the
      // dot could stay hidden.
      if (!visible) {
        visible = true;
        setIsVisible(true);
      }
      lastX = e.clientX;
      lastY = e.clientY;
      if (!frame) frame = requestAnimationFrame(update);

      const el = e.target instanceof Element ? e.target : null;
      if (el && el !== lastTarget) {
        lastTarget = el;
        const isClick =
          !!el.closest('a, button, [role="button"], label, select, summary') ||
          window.getComputedStyle(el).cursor === 'pointer';
        if (isClick !== lastIsPointer) {
          lastIsPointer = isClick;
          setIsPointer(isClick);
        }
      }
    };

    const onEnter = () => { visible = true; setIsVisible(true); };
    const onLeave = () => { visible = false; setIsVisible(false); };

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseenter', onEnter);
    document.addEventListener('mouseleave', onLeave);

    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseenter', onEnter);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  const size = isPointer ? 10 : 7;
  const glow = isPointer
    ? '0 0 14px rgb(var(--accent) / 0.95), 0 0 28px rgb(var(--accent) / 0.55)'
    : '0 0 8px rgb(var(--accent) / 0.85), 0 0 16px rgb(var(--accent) / 0.4)';

  if (modalOpen || isMobile) return null;

  return (
    <div
      ref={dotRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        marginTop: `-${size / 2}px`,
        marginLeft: `-${size / 2}px`,
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        pointerEvents: 'none',
        zIndex: 99999,
        opacity: isVisible ? 1 : 0,
        background: isDark
          ? 'radial-gradient(circle, #ffffff 0%, rgb(var(--accent)) 65%)'
          : 'rgb(var(--accent))',
        boxShadow: isDark ? glow : 'none',
        transition:
          'width 0.12s ease, height 0.12s ease, opacity 0.2s ease, box-shadow 0.15s ease, margin 0.12s ease',
        willChange: 'transform',
      }}
    />
  );
}
