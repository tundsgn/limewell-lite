import { useEffect, useRef } from 'react';

/** Lets a mouse drag a sideways-scrolling area (touch already swipes). A drag never counts as a click. */
export function useDragScroll<T extends HTMLElement>(ignore?: string) {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let x0 = 0;
    let left0 = 0;
    let down = false;
    let moved = false;
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth <= el.clientWidth) return;
      if (ignore && (e.target as Element).closest(ignore)) return;
      down = true;
      moved = false;
      x0 = e.clientX;
      left0 = el.scrollLeft;
    };
    const onMove = (e: PointerEvent) => {
      if (!down) return;
      const dx = e.clientX - x0;
      if (!moved && Math.abs(dx) < 5) return;
      if (!moved) {
        el.classList.add('is-dragging');
        el.style.scrollSnapType = 'none'; // snapping fights the drag
      }
      moved = true;
      el.scrollLeft = left0 - dx;
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      down = false;
      el.classList.remove('is-dragging');
      if (!moved) return;
      // A snapping row would spring back to where the drag started: settle on the next item in the drag direction instead.
      const snap = getComputedStyle(el).scrollSnapType;
      if (!snap || snap === 'none') return;
      const dx = e.clientX - x0;
      const starts = [...el.children].map((c) => (c as HTMLElement).offsetLeft - el.offsetLeft);
      const cur = el.scrollLeft;
      const target =
        dx < 0
          ? starts.find((s) => s > left0 + 1) ?? cur
          : [...starts].reverse().find((s) => s < left0 - 1) ?? 0;
      el.style.scrollSnapType = 'none';
      el.scrollLeft = cur;
      el.scrollTo({ left: Math.min(target, el.scrollWidth - el.clientWidth), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      window.setTimeout(() => (el.style.scrollSnapType = ''), 450);
    };
    const onClick = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault();
        e.stopPropagation();
        moved = false;
      }
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    el.addEventListener('click', onClick, true);
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      el.removeEventListener('click', onClick, true);
    };
  }, [ignore]);
  return ref;
}
