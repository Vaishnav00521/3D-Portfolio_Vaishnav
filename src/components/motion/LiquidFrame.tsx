"use client";
import { useEffect, useId, useRef, type ReactNode } from "react";

const REST_FREQ = 0.009;

/**
 * Liquid hover: an SVG displacement filter that ripples while hovered. The filter attributes are driven
 * by a loose spring (tension 140, friction 13) so it wobbles and settles. Desktop with hover only.
 */
export function LiquidFrame({ children, className = "", max = 28, freq = 0.022 }: { children: ReactNode; className?: string; max?: number; freq?: number }) {
  const id = "lq" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const turb = useRef<SVGFETurbulenceElement>(null);
  const disp = useRef<SVGFEDisplacementMapElement>(null);

  useEffect(() => {
    const el = outer.current, box = inner.current, t = turb.current, d = disp.current;
    if (!el || !box || !t || !d) return;
    if (!window.matchMedia("(hover: hover) and (min-width: 769px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const TENSION = 140, FRICTION = 13;
    let x = 0, v = 0, target = 0, raf = 0, last = 0;

    const apply = (p: number) => {
      d.setAttribute("scale", String(Math.max(0, 1 + p * (max - 1))));
      t.setAttribute("baseFrequency", String(REST_FREQ + p * (freq - REST_FREQ)));
      box.style.filter = Math.abs(p) > 0.002 ? `url(#${id})` : "none";
    };
    const step = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      const n = Math.max(1, Math.ceil(dt / 0.004)), h = dt / n;
      for (let i = 0; i < n; i++) {
        v += (-TENSION * (x - target) - FRICTION * v) * h;
        x += v * h;
      }
      apply(x);
      if (Math.abs(x - target) < 0.0005 && Math.abs(v) < 0.0005) { x = target; v = 0; apply(x); raf = 0; return; }
      raf = requestAnimationFrame(step);
    };
    const go = (to: number) => () => { target = to; if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); } };
    const over = go(1), out = go(0);

    el.addEventListener("mouseenter", over);
    el.addEventListener("mouseleave", out);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("mouseenter", over);
      el.removeEventListener("mouseleave", out);
    };
  }, [id, max, freq]);

  return (
    <div ref={outer} className={`liquid ${className}`} style={{ pointerEvents: "auto" }}>
      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true" focusable="false">
        <filter id={id} colorInterpolationFilters="sRGB">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency={REST_FREQ} numOctaves={2} result="noise" />
          <feDisplacementMap ref={disp} in="SourceGraphic" in2="noise" scale={1} />
        </filter>
      </svg>
      <div ref={inner} className="liquid__inner">{children}</div>
    </div>
  );
}
