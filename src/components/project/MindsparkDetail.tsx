import Image from "next/image";
import { Activity, Brain, BrainCircuit, Check, Languages, Mic, MonitorSmartphone, Palette, Timer, Zap, type LucideIcon } from "lucide-react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { mindsparkDetail as d } from "@/data/mindsparkDetail";
import { MindsparkArchitecture } from "./MindsparkArchitecture";

const icons: Record<string, LucideIcon> = {
  palette: Palette, activity: Activity, monitor: MonitorSmartphone, brain: BrainCircuit,
  zap: Zap, languages: Languages, mic: Mic, timer: Timer, context: Brain,
};

/** Full detail for Mindspark AI. Shares its styles with the ATM detail. */
export function MindsparkDetail({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  const Title = titleTag;
  return (
    <article className="atm">
      <div className="atm__cover ms__cover">
        <Image src={d.media.cover} alt={d.media.alt} fill sizes="(min-width: 1100px) 1056px, 100vw" className="ms__img" />
        <div className="atm__cover-shade" aria-hidden />
      </div>

      <div className="atm__body">
        <FadeUp><p className="eyebrow">Case study</p></FadeUp>
        <Title id="mindspark-detail-title" className="atm__title display"><RevealText text={d.title} trigger={0} stagger={70} duration={800} /></Title>
        <FadeUp delay={120}><p className="ms__tag">{d.tagline}</p></FadeUp>
        <FadeUp delay={180}><ul className="atm__chips ms__badges">{d.badges.map((b) => <li key={b} className="chip">{b}</li>)}</ul></FadeUp>
        <FadeUp delay={220}><p className="atm__author label">Author: {d.author}</p></FadeUp>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Overview</h3></FadeUp>
          {d.overview.map((p, i) => (
            <FadeUp key={i} delay={80 + i * 80}><p className="atm__lead ms__p">{p}</p></FadeUp>
          ))}
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Key features</h3></FadeUp>
          {d.featureGroups.map((g) => (
            <div key={g.group} className="ms__group">
              <FadeUp><h4 className="ms__grp">{g.group}</h4></FadeUp>
              <ul className="atm__features">
                {g.items.map((f, i) => {
                  const Icon = icons[f.icon];
                  return (
                    <FadeUp key={f.title} as="li" delay={i * 90} y={22} duration={560} className="atm__feat">
                      <span className="atm__ico"><Icon size={22} strokeWidth={1.6} aria-hidden /></span>
                      <h5 className="atm__feat-t">{f.title}</h5>
                      <p className="atm__feat-d">{f.text}</p>
                    </FadeUp>
                  );
                })}
              </ul>
            </div>
          ))}
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">How it works</h3></FadeUp>
          <FadeUp as="ol" className="atm__tl" duration={400} y={0}>
            <span className="atm__tl-line" aria-hidden />
            {d.howItWorks.map((s, i) => (
              <li key={s} className="atm__step" style={{ "--i": i } as React.CSSProperties}>
                <span className="atm__step-n">{i + 1}</span>
                <p className="atm__step-t">{s}</p>
              </li>
            ))}
          </FadeUp>
          <FadeUp delay={120}>
            <p className="ms__whyt">Why Mindspark AI?</p>
            <ul className="ms__why">{d.why.map((w) => <li key={w}><Check size={16} aria-hidden />{w}</li>)}</ul>
          </FadeUp>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Tech stack</h3></FadeUp>
          <div className="ms__table" role="table" aria-label="Tech stack">
            {d.stack.map((r, i) => (
              <FadeUp key={r.component} delay={(i % 4) * 70} y={18} className="ms__row">
                <span className="ms__c">{r.component}</span>
                <span className="ms__t">{r.tech}</span>
                <span className="ms__d">{r.text}</span>
              </FadeUp>
            ))}
          </div>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Architecture</h3></FadeUp>
          <MindsparkArchitecture />
        </section>
      </div>
    </article>
  );
}
