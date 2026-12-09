"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { PARTS } from "@/components/motion/AgentIntroArt";

// Each part of the rifle from the intro is one layer of the stack. Scrolling assembles them in order.
const STAGES = [
  { part: "stock", name: "Java 21", role: "The foundation", stack: "Core Java and J2EE, solid OOP, SQL" },
  { part: "receiver", name: "Spring Boot", role: "The action", stack: "Spring MVC, Spring Security, Hibernate, REST APIs" },
  { part: "magazine", name: "Microservices", role: "The rounds", stack: "REST, SOAP, JSON, XML, stateless JWT, Web3" },
  { part: "barrel", name: "Azure / Oracle Cloud", role: "The reach", stack: "Azure AZ-104, OCI DevOps Professional, AKS, Docker" },
  { part: "handguard", name: "Data layer", role: "The grip", stack: "MySQL, PostgreSQL, Oracle, MongoDB, Supabase, Firebase" },
  { part: "scope", name: "Gen AI", role: "The sight", stack: "NLP, Gemini, Groq, Ollama, OCI Generative AI Professional" },
] as const;

// The intro leaves the handguard unlabelled; here every part gets a label.
const EXTRA_CALL: Record<string, { line: string; x: number; y: number; text: string }> = {
  handguard: { line: "M530 252 V410", x: 530, y: 428, text: "DATA LAYER" },
};

const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

/**
 * "The Loadout": the rifle from the intro, assembled again as you scroll. Each part lights up one layer of the
 * stack. The section is tall and its content is pinned, so scroll position is the progress (--k, 0 to 1).
 * With reduced motion it is shown fully assembled with no pinning.
 */
export function Loadout() {
  const sec = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const el = sec.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Not pinned and fully assembled. Deferred so state is not set synchronously inside the effect.
      const t = setTimeout(() => setStill(true), 0);
      return () => clearTimeout(t);
    }
    let raf = 0, lastK = -1, lastActive = -1;
    const update = () => {
      raf = 0;
      const dist = el.offsetHeight - window.innerHeight;
      const k = dist > 0 ? clamp(-el.getBoundingClientRect().top / dist) : 1;
      if (k !== lastK) { lastK = k; el.style.setProperty("--k", k.toFixed(4)); }
      const a = Math.min(STAGES.length - 1, Math.floor(k * STAGES.length));
      if (a !== lastActive) { lastActive = a; setActive(a); }
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  return (
    <section ref={sec} id="loadout" className={`ld ${still ? "ld--static" : ""}`} data-room="sapphire" aria-labelledby="loadout-title">
      <div className="ld__pin">
        <div className="ld__head">
          <FadeUp><p className="eyebrow">The Loadout</p></FadeUp>
          <h2 id="loadout-title" className="h2 h2--md"><RevealText text="Assembled piece by piece." duration={900} /></h2>
        </div>

        <div className="ld__grid">
          <figure className="ld__fig" aria-hidden="true">
            <svg viewBox="40 40 820 400" focusable="false" className="ld__svg">
              <g className="ld__scene">
                {PARTS.map((p, i) => {
                  const call = p.call ?? EXTRA_CALL[p.id];
                  return (
                    <g key={p.id} className={`ld__part ${i === active && !still ? "is-on" : ""}`} style={{ "--a": (i * 0.15).toFixed(3), "--ox": `${p.ox}px`, "--oy": `${p.oy}px` } as CSSProperties}>
                      <path className="ld__outline" d={p.d} pathLength={1} />
                      <g transform={`translate(${p.spark[0]} ${p.spark[1]})`}><path className="ld__spark" d="M-9 0 H9 M0 -9 V9 M-5 -5 L5 5 M-5 5 L5 -5" /></g>
                      {call && (
                        <g className="ld__call">
                          <path d={call.line} />
                          <text x={call.x} y={call.y} textAnchor="middle">{call.text}</text>
                        </g>
                      )}
                    </g>
                  );
                })}
                {/* the scope locks on once everything is in place */}
                <g className="ld__lock">
                  <circle cx="330" cy="130" r="46" />
                  <path d="M330 72V188M272 130H388" />
                </g>
              </g>
            </svg>
          </figure>

          <ol className="ld__list">
            {STAGES.map((s, i) => (
              <li key={s.part} className={i === active || still ? "is-on" : ""}>
                <span className="ld__n">{String(i + 1).padStart(2, "0")}</span>
                <div>
                  <h3 className="ld__t">{s.name}</h3>
                  <p className="ld__d"><span>{s.role}.</span> {s.stack}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="ld__prog" aria-hidden="true"><i /></div>
      </div>
    </section>
  );
}
