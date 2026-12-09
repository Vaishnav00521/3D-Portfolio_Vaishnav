// Deterministic generators for the SVG scenery, so server and client render identical markup.

export function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/** Mountain ridge by midpoint displacement. Fills from the ridge down to `bottomY`, across a 1440-wide viewBox. */
export function ridgePath(seed: number, base: number, amp: number, bottomY: number, steps = 7): string {
  const r = rng(seed);
  let pts = [base + (r() - 0.5) * amp, base + (r() - 0.5) * amp];
  let disp = amp;
  for (let i = 0; i < steps; i++) {
    const next: number[] = [];
    for (let j = 0; j < pts.length - 1; j++) {
      next.push(pts[j], (pts[j] + pts[j + 1]) / 2 + (r() - 0.5) * disp);
    }
    next.push(pts[pts.length - 1]);
    pts = next;
    disp *= 0.55;
  }
  const n = pts.length - 1;
  const line = pts.map((y, i) => `L${((i / n) * 1440).toFixed(1)},${Math.min(bottomY - 4, Math.max(8, y)).toFixed(1)}`).join(" ");
  return `M0,${bottomY} ${line} L1440,${bottomY} Z`;
}

/** Scattered points joined to their nearest neighbours, for the constellation lines. */
export function constellation(seed: number, count: number, w: number, h: number) {
  const r = rng(seed);
  const pts = Array.from({ length: count }, () => ({ x: 40 + r() * (w - 80), y: 30 + r() * (h - 60) }));
  const lines: { a: number; b: number; gold: boolean }[] = [];
  const seen = new Set<string>();
  pts.forEach((p, i) => {
    pts
      .map((q, j) => ({ j, d: Math.hypot(p.x - q.x, p.y - q.y) }))
      .filter((o) => o.j !== i && o.d < 300)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .forEach((o) => {
        const key = [i, o.j].sort().join("-");
        if (!seen.has(key)) { seen.add(key); lines.push({ a: i, b: o.j, gold: r() < 0.22 }); }
      });
  });
  return { pts, lines };
}
