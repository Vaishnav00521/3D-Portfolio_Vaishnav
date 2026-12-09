import { Bot, Container, Languages, Layers, MonitorSmartphone, ShieldCheck, type LucideIcon } from "lucide-react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { atmDetail as d } from "@/data/atmDetail";
import { AtmCover } from "./AtmCover";
import { AtmArchitecture } from "./AtmArchitecture";

const icons: Record<string, LucideIcon> = {
  bot: Bot, languages: Languages, shield: ShieldCheck, layers: Layers, container: Container, monitor: MonitorSmartphone,
};

/** Full detail for the ATM project. Used inside the project panel and on the project page. */
export function AtmDetail({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  const Title = titleTag;
  return (
    <article className="atm">
      <AtmCover />

      <div className="atm__body">
        <FadeUp><p className="eyebrow">Case study</p></FadeUp>
        <Title id="atm-detail-title" className="atm__title display"><RevealText text={d.title} trigger={0} stagger={55} duration={800} /></Title>
        <FadeUp delay={150}><p className="atm__author label">Author: {d.author}</p></FadeUp>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Overview</h3></FadeUp>
          <FadeUp delay={80}><p className="atm__lead">{d.overview}</p></FadeUp>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Key features</h3></FadeUp>
          <ul className="atm__features">
            {d.features.map((f, i) => {
              const Icon = icons[f.icon];
              return (
                <FadeUp key={f.title} as="li" delay={(i % 3) * 90} y={22} duration={560} className="atm__feat">
                  <span className="atm__ico"><Icon size={22} strokeWidth={1.6} aria-hidden /></span>
                  <h4 className="atm__feat-t">{f.title}</h4>
                  <p className="atm__feat-d">{f.text}</p>
                </FadeUp>
              );
            })}
          </ul>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">How Lisa works</h3></FadeUp>
          <FadeUp as="ol" className="atm__tl" duration={400} y={0}>
            <span className="atm__tl-line" aria-hidden />
            {d.lisaSteps.map((s, i) => (
              <li key={s} className="atm__step" style={{ "--i": i } as React.CSSProperties}>
                <span className="atm__step-n">{i + 1}</span>
                <p className="atm__step-t">{s}</p>
              </li>
            ))}
          </FadeUp>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Tech stack</h3></FadeUp>
          <div className="atm__stack">
            {d.stack.map((g, i) => (
              <FadeUp key={g.group} delay={i * 100} y={22} className="atm__group">
                <p className="atm__group-t">{g.group}</p>
                <ul className="atm__chips">{g.items.map((it) => <li key={it} className="chip">{it}</li>)}</ul>
              </FadeUp>
            ))}
          </div>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Architecture</h3></FadeUp>
          <AtmArchitecture />
        </section>
      </div>
    </article>
  );
}
