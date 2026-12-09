"use client";
import { useEffect, useRef } from "react";

// Things the reticle can lock on to.
const LOCKABLE = 'a[href], button:not([disabled]), [role="button"], summary, input, textarea, select, [data-lock]';
const FREE = 40;      // px, size of the ring when it is free
const PAD = 8;        // px, space around a locked element
const EASE = 0.2;     // how quickly the reticle follows (0 to 1 per frame)

/**
 * A faint gold scope ring that follows the mouse and "locks on" to links, buttons and cards with corner brackets.
 * Desktop only (a fine pointer that can hover) and off for reduced motion. The real cursor stays visible, and the
 * reticle never takes pointer events, so nothing about clicking or focus changes.
 */
export function ScopeCursor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm) return;

    let mx = -100, my = -100;           // mouse
    let x = -100, y = -100, w = FREE, h = FREE; // what is drawn
    let target: HTMLElement | null = null;
    let seen = false, raf = 0;

    const pick = (t: EventTarget | null) => {
      const node = t instanceof Element ? (t.closest(LOCKABLE) as HTMLElement | null) : null;
      if (!node) return null;
      const r = node.getBoundingClientRect();
      // Very large elements (a whole card grid, say) would swallow the screen: keep the free ring for those.
      return r.width * r.height > window.innerWidth * window.innerHeight * 0.4 ? null : node;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY;
      target = pick(e.target);
      if (!seen) { seen = true; x = mx; y = my; el.classList.add("is-on"); }
    };
    const onDown = () => el.classList.add("is-down");
    const onUp = () => el.classList.remove("is-down");
    const onLeave = (e: MouseEvent) => { if (!e.relatedTarget) { el.classList.remove("is-on"); seen = false; } };

    const tick = () => {
      let tx = mx, ty = my, tw = FREE, th = FREE;
      if (target && target.isConnected) {
        const r = target.getBoundingClientRect();
        tx = r.left + r.width / 2; ty = r.top + r.height / 2;
        tw = r.width + PAD * 2; th = r.height + PAD * 2;
      } else target = null;
      x += (tx - x) * EASE; y += (ty - y) * EASE;
      w += (tw - w) * EASE; h += (th - h) * EASE;
      el.style.setProperty("--x", `${x.toFixed(1)}px`);
      el.style.setProperty("--y", `${y.toFixed(1)}px`);
      el.style.setProperty("--w", `${w.toFixed(1)}px`);
      el.style.setProperty("--h", `${h.toFixed(1)}px`);
      el.classList.toggle("is-lock", !!target);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    document.documentElement.addEventListener("mouseout", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      document.documentElement.removeEventListener("mouseout", onLeave);
    };
  }, []);

  return (
    <div ref={root} className="scp" aria-hidden="true">
      <svg className="scp__ring" viewBox="0 0 40 40" focusable="false">
        <circle cx="20" cy="20" r="14" />
        <path d="M20 1V9M20 31V39M1 20H9M31 20H39" />
      </svg>
      <i className="scp__dot" />
      <b className="scp__c scp__c--tl" /><b className="scp__c scp__c--tr" /><b className="scp__c scp__c--bl" /><b className="scp__c scp__c--br" />
    </div>
  );
}
