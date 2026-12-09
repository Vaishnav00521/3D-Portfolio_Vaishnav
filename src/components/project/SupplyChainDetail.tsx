import Image from "next/image";
import { BellRing, Calculator, ChartColumn, CircleDollarSign, Globe, Lightbulb, Palette, Radar, Ship, Sun, TrendingUp, Workflow, type LucideIcon } from "lucide-react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { scDetail as d } from "@/data/supplyChainDetail";
import { SupplyChainArchitecture } from "./SupplyChainArchitecture";
import { SupplyChainPlayground } from "./SupplyChainPlayground";

const icons: Record<string, LucideIcon> = {
  trend: TrendingUp, palette: Palette, sun: Sun, money: CircleDollarSign, globe: Globe, radar: Radar,
  ship: Ship, workflow: Workflow, calc: Calculator, bell: BellRing, chart: ChartColumn, idea: Lightbulb,
};

/** Full detail for the Global Supply Chain Control Tower. Shares its styles with the other project details. */
export function SupplyChainDetail({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  const Title = titleTag;
  return (
    <article className="atm">
      <div className="atm__cover ms__cover">
        <Image src={d.media.cover} alt={d.media.alt} fill sizes="(min-width: 1100px) 1056px, 100vw" className="ms__img" />
      </div>

      <div className="atm__body">
        <FadeUp><p className="eyebrow">Case study</p></FadeUp>
        <Title id="supply-detail-title" className="atm__title display"><RevealText text={d.title} trigger={0} stagger={70} duration={800} /></Title>
        <FadeUp delay={150}><ul className="atm__chips ms__badges">{d.badges.map((b) => <li key={b} className="chip">{b}</li>)}</ul></FadeUp>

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
          <FadeUp delay={80}><p className="atm__lead ms__p">{d.workflowNote}</p></FadeUp>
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
          <FadeUp><h3 className="atm__h">Future roadmap</h3></FadeUp>
          <div className="ms__table">
            {d.roadmap.map((r, i) => (
              <FadeUp key={r.text} delay={i * 70} y={18} className="ms__row ms__row--two">
                <span className="ms__c">{r.phase}</span>
                <span className="ms__t">{r.text}</span>
              </FadeUp>
            ))}
          </div>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Architecture</h3></FadeUp>
          <SupplyChainArchitecture />
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Break it, watch it recover</h3></FadeUp>
          <FadeUp delay={80}><p className="atm__lead ms__p">Take a layer down and see what the rest of the system does about it.</p></FadeUp>
          <SupplyChainPlayground />
        </section>
      </div>
    </article>
  );
}
