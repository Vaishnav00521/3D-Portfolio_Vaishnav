import Image from "next/image";
import { CalendarClock, ChartNoAxesCombined, Check, CloudLightning, Columns2, MapPinCheck, MousePointerClick, Palette, ShieldCheck, X, type LucideIcon } from "lucide-react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { qcDetail as d } from "@/data/qcommerceDetail";
import { QcommerceArchitecture } from "./QcommerceArchitecture";

const icons: Record<string, LucideIcon> = {
  split: Columns2, storm: CloudLightning, pin: MapPinCheck, chart: ChartNoAxesCombined,
  palette: Palette, calendar: CalendarClock, touch: MousePointerClick, shield: ShieldCheck,
};

/** Full detail for the Q-Commerce parametric insurance project. Shares its styles with the ATM and Mindspark details. */
export function QcommerceDetail({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  const Title = titleTag;
  return (
    <article className="atm">
      <div className="atm__cover ms__cover ms__cover--32">
        <Image src={d.media.cover} alt={d.media.alt} fill sizes="(min-width: 1100px) 1056px, 100vw" className="ms__img" />
      </div>

      <div className="atm__body">
        <FadeUp><p className="eyebrow">Case study</p></FadeUp>
        <Title id="qcommerce-detail-title" className="atm__title display"><RevealText text={d.title} trigger={0} stagger={55} duration={800} /></Title>
        <FadeUp delay={120}><p className="ms__tag">{d.tagline}</p></FadeUp>
        <FadeUp delay={180}><ul className="atm__chips ms__badges">{d.badges.map((b) => <li key={b} className="chip">{b}</li>)}</ul></FadeUp>
        <FadeUp delay={220}><p className="atm__author label">{d.byline}</p></FadeUp>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Overview</h3></FadeUp>
          {d.overview.map((p, i) => (
            <FadeUp key={i} delay={80 + i * 80}><p className="atm__lead ms__p">{p}</p></FadeUp>
          ))}

          <FadeUp delay={100}>
            <p className="ms__whyt">{d.scope.title}</p>
            <div className="qc__scope">
              <p className="qc__yes"><Check size={20} aria-hidden /><span>{d.scope.covered.lead} <strong>{d.scope.covered.strong}</strong> {d.scope.covered.rest}</span></p>
              <p className="qc__no"><X size={20} aria-hidden /><span>{d.scope.excluded.lead} <strong>{d.scope.excluded.strong}</strong> {d.scope.excluded.rest}</span></p>
            </div>
          </FadeUp>

          <FadeUp delay={100} y={26}>
            <div className="qc__persona">
              <p className="ms__whyt">{d.persona.title}</p>
              <p className="qc__persona-t">{d.persona.text}</p>
            </div>
          </FadeUp>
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
                    <FadeUp key={f.title} as="li" delay={(i % 3) * 90} y={22} duration={560} className="atm__feat">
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
          <FadeUp><h3 className="atm__h">{d.workflowTitle}</h3></FadeUp>
          <FadeUp as="ol" className="atm__tl" duration={400} y={0}>
            <span className="atm__tl-line" aria-hidden />
            {d.workflow.map((s, i) => (
              <li key={s} className="atm__step" style={{ "--i": i } as React.CSSProperties}>
                <span className="atm__step-n">{i + 1}</span>
                <p className="atm__step-t">{s}</p>
              </li>
            ))}
          </FadeUp>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Deliverables roadmap</h3></FadeUp>
          <div className="ms__table">
            {d.roadmap.map((r, i) => (
              <FadeUp key={r.text} delay={(i % 3) * 70} y={18} className="ms__row ms__row--two">
                <span className="ms__c">{r.phase}</span>
                <span className="ms__t">{r.text}</span>
              </FadeUp>
            ))}
          </div>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Tech stack</h3></FadeUp>
          <div className="ms__table" role="table" aria-label="Tech stack">
            {d.stack.map((r, i) => (
              <FadeUp key={r.tech} delay={(i % 4) * 70} y={18} className="ms__row">
                <span className="ms__c">{r.component}</span>
                <span className="ms__t">{r.tech}</span>
                <span className="ms__d">{r.text}</span>
              </FadeUp>
            ))}
          </div>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Architecture</h3></FadeUp>
          <QcommerceArchitecture />
        </section>
      </div>
    </article>
  );
}
