import Image from "next/image";
import { BatteryCharging, Car, CloudUpload, Cpu, ShieldCheck, TriangleAlert, type LucideIcon } from "lucide-react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { vkDetail as d } from "@/data/vakasaDetail";
import { VakasaArchitecture } from "./VakasaArchitecture";

const icons: Record<string, LucideIcon> = {
  cpu: Cpu, car: Car, battery: BatteryCharging, shield: ShieldCheck, cloud: CloudUpload, alert: TriangleAlert,
};

/** Full detail for VAKASA. Shares its styles with the other project details. */
export function VakasaDetail({ titleTag = "h2" }: { titleTag?: "h1" | "h2" }) {
  const Title = titleTag;
  return (
    <article className="atm">
      <div className="atm__cover ms__cover">
        <Image src={d.media.cover} alt={d.media.alt} fill sizes="(min-width: 1100px) 1056px, 100vw" className="ms__img" />
      </div>

      <div className="atm__body">
        <FadeUp><p className="eyebrow">Case study</p></FadeUp>
        <Title id="vakasa-detail-title" className="atm__title display"><RevealText text={d.title} trigger={0} stagger={70} duration={800} /></Title>
        <FadeUp delay={120}><p className="ms__tag">{d.tagline}</p></FadeUp>
        <FadeUp delay={150}><p className="ms__gint">{d.subline}</p></FadeUp>
        <FadeUp delay={180}><ul className="atm__chips ms__badges">{d.badges.map((b) => <li key={b} className="chip">{b}</li>)}</ul></FadeUp>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Overview</h3></FadeUp>
          {d.overview.map((p, i) => (
            <FadeUp key={i} delay={80 + i * 80}><p className="atm__lead ms__p">{p}</p></FadeUp>
          ))}
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">Core features</h3></FadeUp>
          <div className="ms__group">
            <ul className="atm__features">
              {d.features.map((f, i) => {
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
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">{d.philosophyTitle}</h3></FadeUp>
          <FadeUp delay={80}><p className="atm__lead ms__p">{d.philosophy}</p></FadeUp>
          <FadeUp as="ol" className="atm__tl" duration={400} y={0}>
            <span className="atm__tl-line" aria-hidden />
            {d.stages.map((s, i) => (
              <li key={s} className="atm__step" style={{ "--i": i } as React.CSSProperties}>
                <span className="atm__step-n">{i + 1}</span>
                <p className="atm__step-t">{s}</p>
              </li>
            ))}
          </FadeUp>
        </section>

        <section className="atm__sec">
          <FadeUp><h3 className="atm__h">{d.impactTitle}</h3></FadeUp>
          <FadeUp delay={80}><p className="atm__lead ms__p">{d.impactNote}</p></FadeUp>
          <div className="vk__stats">
            {d.impact.map((s, i) => (
              <FadeUp key={s.title} delay={(i % 2) * 100} y={24} className="vk__stat">
                <p className="vk__val display">{s.value}</p>
                <h5 className="vk__st">{s.title}</h5>
                <p className="vk__sd">{s.text}</p>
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
          <VakasaArchitecture />
          <FadeUp delay={100}><p className="atm__author label" style={{ marginTop: "2.5rem" }}>{d.closing}</p></FadeUp>
        </section>
      </div>
    </article>
  );
}
