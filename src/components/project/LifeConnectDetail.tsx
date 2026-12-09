import Image from "next/image";
import { Activity, BellRing, Gauge, HeartPulse, Hourglass, KeyRound, Lock, Radio, Ruler, Siren, Target, Users, type LucideIcon } from "lucide-react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { lcDetail as d } from "@/data/lifeConnectDetail";
import { LifeConnectArchitecture } from "./LifeConnectArchitecture";

const icons: Record<string, LucideIcon> = {
  ruler: Ruler, target: Target, lock: Lock, key: KeyRound, gauge: Gauge, radio: Radio, bell: BellRing,
  heart: HeartPulse, hourglass: Hourglass, activity: Activity, users: Users, siren: Siren,
};

type Card = { icon: string; title: string; text: string };
function Cards({ items }: { items: Card[] }) {
  return (
    <ul className="atm__features">
      {items.map((f, i) => {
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
  );
}

/** Full detail for LifeConnect. Shares its styles with the other project details. */
export function LifeConnectDetail({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  const Title = titleTag;
  return (
    <article className="atm">
      <div className="atm__cover ms__cover">
        <Image src={d.media.cover} alt={d.media.alt} fill sizes="(min-width: 1100px) 1056px, 100vw" className="ms__img" />
      </div>

      <div className="atm__body">
        <FadeUp><p className="eyebrow">Case study</p></FadeUp>
        <Title id="lifeconnect-detail-title" className="atm__title display"><RevealText text={d.title} trigger={0} stagger={70} duration={800} /></Title>
        <FadeUp delay={120}><p className="ms__tag">{d.tagline}</p></FadeUp>
        <FadeUp delay={180}><ul className="atm__chips ms__badges">{d.badges.map((b) => <li key={b} className="chip">{b}</li>)}</ul></FadeUp>
        <FadeUp delay={220}><p className="atm__author label">{d.byline}</p></FadeUp>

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
              <Cards items={g.items} />
            </div>
          ))}
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">{d.modulesTitle}</h3></FadeUp>
          <div className="ms__group"><Cards items={d.modules} /></div>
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
          <FadeUp><h3 className="atm__h">{d.apiDocs.title}</h3></FadeUp>
          <FadeUp delay={80}><p className="atm__lead ms__p">{d.apiDocs.text}</p></FadeUp>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Architecture</h3></FadeUp>
          <LifeConnectArchitecture />
          <FadeUp delay={100}><p className="atm__author label" style={{ marginTop: "2.5rem" }}>{d.closing}</p></FadeUp>
        </section>
      </div>
    </article>
  );
}
