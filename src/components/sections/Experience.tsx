"use client";
import { useEffect, useRef } from "react";
import { MapPin, Wifi } from "lucide-react";
import { Section } from "@/components/ui/Section";
import { FadeUp } from "@/components/motion/Reveal";
import { experience } from "@/data/experience";

/**
 * Experience as a "mission log": a vertical gold line that draws itself as you scroll, an emerald waypoint per role,
 * a big month counter and a month gauge that fills in one tick per month. The last waypoint is an open one.
 * Only fields that exist in data/experience.ts are rendered.
 */
export function Experience() {
  const wrap = useRef<HTMLDivElement>(null);

  // The gold line fills as the section scrolls through the middle of the screen.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.style.setProperty("--xp", "1"); return; }
    let raf = 0;
    const update = () => {
      raf = 0;
      const b = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.62 - b.top) / Math.max(1, b.height);
      el.style.setProperty("--xp", Math.min(1, Math.max(0, p)).toFixed(3));
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", kick); window.removeEventListener("resize", kick); };
  }, []);

  return (
    <Section id="experience" eyebrow="Experience" title="Where I've worked." scene="mist" room="espresso">
      <div ref={wrap} className="xp">
        <span className="xp__rail" aria-hidden="true"><span className="xp__fill" /></span>
        <ol className="xp__list">
          {experience.map((r, i) => (
            <FadeUp as="li" key={r.company + i} className="xp__item" duration={700}>
              <span className="xp__dot" aria-hidden="true" />
              <div className="xp__card">
                <div className="xp__fig" aria-hidden="true">
                  <span className="xp__num display">{r.months}</span>
                  <span className="xp__unit">{r.months === 1 ? "month" : "months"}</span>
                </div>
                <div className="xp__body">
                  <h3 className="xp__company display">{r.company}</h3>
                  {r.title && <p className="xp__title">{r.title}</p>}
                  <ul className="xp__meta" aria-label="Details">
                    <li>{r.months} {r.months === 1 ? "month" : "months"}</li>
                    {r.dates && <li>{r.dates}</li>}
                    {r.remote && <li><Wifi size={14} aria-hidden="true" />Remote</li>}
                    <li><MapPin size={14} aria-hidden="true" />{r.location}</li>
                  </ul>
                  <div className="xp__gauge" aria-hidden="true">
                    {Array.from({ length: r.months }, (_, m) => (
                      <span key={m} className="xp__seg" style={{ "--i": m } as React.CSSProperties}><em>M{String(m + 1).padStart(2, "0")}</em></span>
                    ))}
                  </div>
                  {r.bullets && r.bullets.length > 0 && (
                    <ul className="xp__bullets">{r.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
                  )}
                  {r.tech && r.tech.length > 0 && (
                    <ul className="xp__tech" aria-label="Technologies">{r.tech.map((t) => <li key={t}>{t}</li>)}</ul>
                  )}
                </div>
              </div>
            </FadeUp>
          ))}
          <FadeUp as="li" className="xp__item xp__item--next" duration={700} delay={120}>
            <span className="xp__dot xp__dot--open" aria-hidden="true" />
            <p className="xp__next"><span>Next</span> Open to a Java Cloud Developer role or internship.</p>
          </FadeUp>
        </ol>
      </div>
    </Section>
  );
}
