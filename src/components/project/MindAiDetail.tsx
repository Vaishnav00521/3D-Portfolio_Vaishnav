import Image from "next/image";
import { Brain, CalendarDays, Gamepad2, Leaf, ShieldCheck, Stethoscope, Users, Zap, type LucideIcon } from "lucide-react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { maDetail as d } from "@/data/mindAiDetail";
import { MindAiArchitecture } from "./MindAiArchitecture";

const icons: Record<string, LucideIcon> = {
  leaf: Leaf, steth: Stethoscope, brain: Brain, users: Users, shield: ShieldCheck, game: Gamepad2, calendar: CalendarDays, zap: Zap,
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

/** Full detail for MindAI. Shares its styles with the other project details. */
export function MindAiDetail({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  const Title = titleTag;
  return (
    <article className="atm">
      <div className="atm__cover ms__cover ms__cover--32">
        <Image src={d.media.cover} alt={d.media.alt} fill sizes="(min-width: 1100px) 1056px, 100vw" className="ms__img" />
      </div>

      <div className="atm__body">
        <FadeUp><p className="eyebrow">Case study</p></FadeUp>
        <Title id="mindai-detail-title" className="atm__title display"><RevealText text={d.title} trigger={0} stagger={70} duration={800} /></Title>
        <FadeUp delay={120}><p className="ms__tag">{d.tagline}</p></FadeUp>
        <FadeUp delay={180}><ul className="atm__chips ms__badges">{d.badges.map((b) => <li key={b} className="chip">{b}</li>)}</ul></FadeUp>
        <FadeUp delay={220}><p className="atm__author label">{d.author}</p></FadeUp>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Overview</h3></FadeUp>
          {d.overview.map((p, i) => (
            <FadeUp key={i} delay={80 + i * 80}><p className="atm__lead ms__p">{p}</p></FadeUp>
          ))}
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">{d.sidesTitle}</h3></FadeUp>
          <div className="ms__group"><Cards items={d.sides} /></div>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Core features</h3></FadeUp>
          <div className="ms__group"><Cards items={d.features} /></div>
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
          <MindAiArchitecture />
        </section>
      </div>
    </article>
  );
}
