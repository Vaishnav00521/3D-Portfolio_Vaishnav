"use client";
import { useEffect, useRef, type ReactNode } from "react";

/**
 * A list whose rows get a scroll-linked --p (-1 to 1, 0 when the row is centred on screen).
 * CSS turns --p into parallax (see .prow). A single rAF-throttled scroll listener serves every row,
 * and rows far outside the screen are skipped.
 */
export function ParallaxList({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const ul = ref.current;
    if (!ul) return;
    const rows = Array.from(ul.children) as HTMLElement[];
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      for (const row of rows) {
        const b = row.getBoundingClientRect();
        if (b.bottom < -300 || b.top > vh + 300) continue;
        const centre = b.top + b.height / 2;
        const p = Math.max(-1, Math.min(1, (centre - vh / 2) / (vh * 0.6)));
        row.style.setProperty("--p", p.toFixed(3));
      }
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(update); };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return <ul ref={ref} className={className}>{children}</ul>;
}
