import { constellation, ridgePath } from "@/lib/scenery";

type Variant = "about" | "constellation" | "spotlight" | "rays" | "horizon" | "mist";

const stars = constellation(21, 30, 1440, 760);
const aboutRidge = ridgePath(41, 150, 110, 300);
const horizonRidge = ridgePath(57, 112, 70, 150);

/** Decorative per-section backdrop. Pure CSS and SVG, sits behind the content. */
export function SectionScene({ variant }: { variant: Variant }) {
  return (
    <div className={`scene scene--${variant}`} aria-hidden="true">
      {variant === "about" && (
        <>
          <svg viewBox="0 0 1440 300" preserveAspectRatio="none">
            <defs><linearGradient id="gAbout" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--tint-2)", stopOpacity: 0.16 }} /><stop offset="1" style={{ stopColor: "var(--bg-mid)", stopOpacity: 0 }} /></linearGradient></defs>
            <path d={aboutRidge} fill="url(#gAbout)" />
          </svg>
          <div className="scene__mist" />
        </>
      )}

      {variant === "constellation" && (
        <svg viewBox="0 0 1440 760" preserveAspectRatio="xMidYMid slice" className="const">
          {stars.lines.map((l) => (
            <line key={`${l.a}-${l.b}`} className={l.gold ? "g" : ""} x1={stars.pts[l.a].x} y1={stars.pts[l.a].y} x2={stars.pts[l.b].x} y2={stars.pts[l.b].y} />
          ))}
          {stars.pts.map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r={i % 5 === 0 ? 2.2 : 1.5} style={{ "--t": `${6 + (i % 5) * 1.6}s`, "--d": `${-(i % 7) * 1.1}s` } as React.CSSProperties} />
          ))}
        </svg>
      )}

      {variant === "spotlight" && (
        <>
          <div className="spot spot--l" style={{ top: "4%" }} />
          <div className="spot spot--r" style={{ top: "26%" }} />
          <div className="spot spot--l" style={{ top: "50%" }} />
          <div className="spot spot--r" style={{ top: "72%" }} />
        </>
      )}

      {variant === "rays" && <div className="rays" />}

      {variant === "horizon" && (
        <svg viewBox="0 0 1440 300" preserveAspectRatio="xMidYMax slice">
          <defs>
            <linearGradient id="gHz" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style={{ stopColor: "var(--gold)", stopOpacity: 0 }} /><stop offset="0.5" style={{ stopColor: "var(--gold)", stopOpacity: 0.85 }} /><stop offset="1" style={{ stopColor: "var(--gold)", stopOpacity: 0 }} /></linearGradient>
            <radialGradient id="gGlow" cx="0.5" cy="1" r="0.7"><stop offset="0" style={{ stopColor: "var(--tint)", stopOpacity: 0.3 }} /><stop offset="1" style={{ stopColor: "var(--tint)", stopOpacity: 0 }} /></radialGradient>
            <linearGradient id="gRidge" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--tint-2)", stopOpacity: 0.6 }} /><stop offset="1" style={{ stopColor: "var(--bg-deep)", stopOpacity: 0.95 }} /></linearGradient>
            <linearGradient id="gFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" stopOpacity="1" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <mask id="mFade"><rect x="0" y="150" width="1440" height="150" fill="url(#gFade)" /></mask>
          </defs>
          <rect x="0" y="40" width="1440" height="110" fill="url(#gGlow)" />
          <path d={horizonRidge} fill="url(#gRidge)" />
          {/* calm water: the ridge mirrored, fading downward, with faint ripples */}
          <g mask="url(#mFade)">
            <g transform="translate(0 300) scale(1 -1)" opacity="0.32"><path d={horizonRidge} fill="url(#gRidge)" /></g>
            <rect x="0" y="150" width="1440" height="150" style={{ fill: "var(--bg-mid)" }} opacity="0.35" />
            <g className="ripples" style={{ stroke: "var(--tint)" }} strokeOpacity="0.28" strokeWidth="1">
              {[166, 182, 200, 220, 244, 270].map((y, i) => (
                <line key={y} x1={140 + i * 60} y1={y} x2={1300 - i * 70} y2={y} />
              ))}
            </g>
          </g>
          <rect x="0" y="149" width="1440" height="1.6" fill="url(#gHz)" />
        </svg>
      )}

      {variant === "mist" && <div className="scene__mist scene__mist--soft" />}
    </div>
  );
}
