// Hand-written SVG art for the "AGENT 005 // LOADING" title sequence. Everything here is an invented,
// generic technical line drawing. All animation is driven by CSS from the single --p progress value.
import type { CSSProperties } from "react";

export type Part = {
  id: string;
  s: number;              // progress at which the part starts to assemble
  l: number;              // progress span of the part
  ox: number; oy: number; // where it slides in from (SVG units)
  d: string;              // outline path
  spark: [number, number];// where it clicks into place
  call?: { line: string; x: number; y: number; text: string };
};

export const PARTS: Part[] = [
  { id: "stock", s: 12, l: 7, ox: -110, oy: 26,
    d: "M60 205 L175 190 L180 262 L150 286 L88 278 L60 250 Z M175 206 L102 216",
    spark: [178, 224], call: { line: "M110 286 V386", x: 110, y: 404, text: "JAVA 21" } },
  { id: "receiver", s: 15, l: 7, ox: 0, oy: -84,
    d: "M180 182 H440 V262 H180 Z M205 200 H300 V222 H205 Z M180 168 H440 V182 M300 262 L352 262 L338 346 L292 340 Z",
    spark: [310, 176], call: { line: "M240 262 V386", x: 240, y: 404, text: "SPRING BOOT" } },
  { id: "magazine", s: 19, l: 7, ox: 4, oy: 104,
    d: "M372 262 H432 L452 352 Q432 370 408 360 Z",
    spark: [402, 262], call: { line: "M412 360 V386", x: 412, y: 404, text: "MICROSERVICES" } },
  { id: "barrel", s: 23, l: 7, ox: 130, oy: 0,
    d: "M470 196 H790 V210 H470 Z M790 190 H842 V216 H790 Z M822 190 V216",
    spark: [470, 203], call: { line: "M650 210 V386", x: 650, y: 404, text: "AZURE / ORACLE CLOUD" } },
  { id: "handguard", s: 27, l: 7, ox: 84, oy: -46,
    d: "M440 176 H660 V252 H440 Z M470 192 V236 M500 192 V236 M530 192 V236 M560 192 V236 M590 192 V236 M620 192 V236",
    spark: [440, 214] },
  { id: "scope", s: 33, l: 7, ox: -24, oy: -96,
    d: "M236 112 H408 V148 H236 Z M214 118 H236 V142 H214 Z M408 106 H436 V154 H408 Z M268 148 V170 M376 148 V170 M436 108 A8 22 0 0 1 436 152 A8 22 0 0 1 436 108",
    spark: [330, 128], call: { line: "M322 112 V70", x: 322, y: 56, text: "GEN AI" } },
];

export function Rifle() {
  return (
    <svg className="pl__rifle" viewBox="0 0 1000 440" aria-hidden="true" focusable="false">
      {/* overall dimension line */}
      <g className="pl__dim"><path d="M60 30 H842 M60 22 V38 M842 22 V38" /><text x="451" y="20">STACK MANIFEST</text></g>
      {PARTS.map((p) => (
        <g key={p.id} className="pl__part" style={{ "--s": p.s, "--l": p.l, "--ox": `${p.ox}px`, "--oy": `${p.oy}px` } as CSSProperties}>
          <path className="pl__outline" d={p.d} pathLength={1} />
          <g transform={`translate(${p.spark[0]} ${p.spark[1]})`}><path className="pl__spark" d="M-9 0 H9 M0 -9 V9 M-5 -5 L5 5 M-5 5 L5 -5" /></g>
          {p.call && (
            <g className="pl__call">
              <path d={p.call.line} />
              <text x={p.call.x} y={p.call.y} textAnchor="middle">{p.call.text}</text>
            </g>
          )}
        </g>
      ))}
    </svg>
  );
}

// 72 tick marks around the ring (every fifth one is longer)
const TICKS = (() => {
  let d = "";
  for (let i = 0; i < 72; i++) {
    const a = (i * 5 * Math.PI) / 180, long = i % 6 === 0, r1 = 262, r2 = long ? 242 : 252;
    d += `M${(300 + Math.sin(a) * r1).toFixed(1)} ${(300 - Math.cos(a) * r1).toFixed(1)}L${(300 + Math.sin(a) * r2).toFixed(1)} ${(300 - Math.cos(a) * r2).toFixed(1)}`;
  }
  return d;
})();
const RANGES = ["100", "200", "300", "400", "500", "600", "700", "800"];

// "V" and "S" drawn as single pen strokes; they are rendered as outlined letters by layering strokes.
const V = "M238 262 L264 338 L290 262";
const S = "M372 272 C352 258 314 264 316 286 C318 306 372 302 372 326 C372 352 330 358 310 336";

export function Scope() {
  return (
    <svg className="pl__scope" viewBox="0 0 600 600" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="plGlow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" style={{ stopColor: "var(--accent)", stopOpacity: 0.3 }} />
          <stop offset="0.65" style={{ stopColor: "var(--accent)", stopOpacity: 0.07 }} />
          <stop offset="1" style={{ stopColor: "var(--accent)", stopOpacity: 0 }} />
        </radialGradient>
        <linearGradient id="plShine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: "var(--gold)", stopOpacity: 0 }} />
          <stop offset="0.5" style={{ stopColor: "var(--text)", stopOpacity: 0.95 }} />
          <stop offset="1" style={{ stopColor: "var(--gold)", stopOpacity: 0 }} />
        </linearGradient>
        <mask id="plVsMask" maskUnits="userSpaceOnUse" x="0" y="0" width="600" height="600">
          <path d={V} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
          <path d={S} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        </mask>
      </defs>

      <circle cx="300" cy="300" r="290" fill="url(#plGlow)" />
      <circle className="pl__ring" cx="300" cy="300" r="282" />
      <circle className="pl__ring pl__ring--thin" cx="300" cy="300" r="214" />

      <g className="pl__ticks">
        <circle className="pl__ring" cx="300" cy="300" r="262" />
        <path className="pl__tick" d={TICKS} />
        {RANGES.map((t, i) => (
          <text key={t} className="pl__rng" transform={`rotate(${i * 45} 300 300)`} x="300" y="78" textAnchor="middle">{t}</text>
        ))}
      </g>

      <g className="pl__cross">
        <path d="M60 300 H262 M338 300 H540 M300 60 V262 M300 338 V540" />
        <circle cx="300" cy="300" r="1.8" />
      </g>

      <g className="pl__brackets">
        <path d="M188 232 V188 H232 M368 188 H412 V232 M412 368 V412 H368 M232 412 H188 V368" />
      </g>

      <g className="pl__mono">
        {[V, S].map((d, i) => (
          <g key={i}>
            <path className="pl__vs-o" d={d} pathLength={1} />
            <path className="pl__vs-b" d={d} pathLength={1} />
            <path className="pl__vs-e" d={d} pathLength={1} />
          </g>
        ))}
        <g mask="url(#plVsMask)"><rect className="pl__shine" x="150" y="240" width="70" height="130" fill="url(#plShine)" /></g>
      </g>
    </svg>
  );
}
