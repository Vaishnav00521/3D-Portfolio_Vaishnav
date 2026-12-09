import Image from "next/image";
import Link from "next/link";
import { Section } from "@/components/ui/Section";
import { FadeUp } from "@/components/motion/Reveal";
import { LiquidFrame } from "@/components/motion/LiquidFrame";
import { ParallaxList } from "@/components/motion/ParallaxList";
import { projects } from "@/data/projects";
import { AtmDetail } from "@/components/project/AtmDetail";
import { MindsparkDetail } from "@/components/project/MindsparkDetail";
import { QcommerceDetail } from "@/components/project/QcommerceDetail";
import { SupplyChainDetail } from "@/components/project/SupplyChainDetail";
import { TraveloopDetail } from "@/components/project/TraveloopDetail";
import { LifeConnectDetail } from "@/components/project/LifeConnectDetail";
import { VakasaDetail } from "@/components/project/VakasaDetail";
import { MindAiDetail } from "@/components/project/MindAiDetail";
import { DetailLauncher } from "@/components/project/DetailLauncher";

// Projects that open a full detail panel on click (all others link to their project page).
const panels: Record<string, { titleId: string; node: React.ReactNode }> = {
  "atm-web3": { titleId: "atm-detail-title", node: <AtmDetail /> },
  "mindspark-ai": { titleId: "mindspark-detail-title", node: <MindsparkDetail /> },
  "qcommerce-insurance": { titleId: "qcommerce-detail-title", node: <QcommerceDetail /> },
  "supply-chain": { titleId: "supply-detail-title", node: <SupplyChainDetail /> },
  traveloop: { titleId: "traveloop-detail-title", node: <TraveloopDetail /> },
  "life-connect": { titleId: "lifeconnect-detail-title", node: <LifeConnectDetail /> },
  vakasa: { titleId: "vakasa-detail-title", node: <VakasaDetail /> },
  "mind-ai": { titleId: "mindai-detail-title", node: <MindAiDetail /> },
};

/**
 * Projects as alternating rows: cover left and info right, then cover right and info left, and so on.
 * Each row has scroll parallax (cover and info drift at different speeds) and a staggered reveal:
 * the cover slides in from its side, then the info lines rise one after another.
 */
export function Projects() {
  return (
    <Section id="projects" eyebrow="Selected Projects" title="Things I've built." scene="spotlight" room="oxblood">
      <ParallaxList className="rows">
        {projects.map((p, i) => {
          const flip = i % 2 === 1;                 // odd rows: cover on the right
          const side = flip ? 1 : -1;                // the cover enters from its own side
          const x = 20 + ((i * 37) % 60), y = 10 + ((i * 23) % 50);
          const panel = panels[p.slug];
          return (
            <li key={p.slug} className={`prow ${flip ? "prow--flip" : ""}`}>
              <article className="card">
                {panel && <DetailLauncher label={p.title} titleId={panel.titleId}>{panel.node}</DetailLauncher>}

                <div className="prow__cover">
                  <FadeUp x={side * 110} y={36} duration={950}>
                    <LiquidFrame className={`cover ${p.cover ? "cover--photo" : ""} ${p.cover && p.coverChips === false ? "cover--clean" : ""} ${p.coverWide ? "cover--wide" : ""}`} max={26}>
                      {p.cover ? (
                        <>
                          <Image src={p.cover} alt={p.coverAlt ?? p.title} fill sizes="(min-width: 768px) 38vw, 100vw" className="cover__img" />
                          <div className="cover__shade" />
                        </>
                      ) : (
                        <>
                          <div className="cover__art" style={{ "--bg": `radial-gradient(120% 120% at ${x}% ${y}%, color-mix(in srgb, var(--accent) 20%, var(--surface-2)), var(--background) 72%)` } as React.CSSProperties} />
                          <div className="cover__grid" />
                          <p className="cover__num display" aria-hidden>{String(i + 1).padStart(2, "0")}</p>
                        </>
                      )}
                      {p.coverChips !== false && <div className="cover__stack">{p.stack.slice(0, 3).map((s) => <span key={s} className="chip">{s}</span>)}</div>}
                    </LiquidFrame>
                  </FadeUp>
                </div>

                <div className="prow__info">
                  <FadeUp x={-side * 36} y={22} delay={260} duration={700}>
                    <p className="prow__meta"><span className="prow__n display">{String(i + 1).padStart(2, "0")}</span><span className="label">{p.category.join(" · ")}</span></p>
                  </FadeUp>
                  <FadeUp as="h3" x={-side * 36} y={22} delay={380} duration={700} className="card__t">
                    {panel ? p.title : <Link href={`/projects/${p.slug}`}>{p.title}</Link>}
                  </FadeUp>
                  <FadeUp as="p" x={-side * 36} y={22} delay={500} duration={700} className="card__d">{p.tagline}</FadeUp>
                  <FadeUp as="ul" x={-side * 36} y={22} delay={620} duration={700} className="card__feat">
                    {p.highlights.slice(0, 3).map((h) => <li key={h}>{h}</li>)}
                  </FadeUp>
                  <FadeUp y={16} delay={780} duration={700}>
                    <span className="card__go">{panel ? "View details" : "Case study"} <span aria-hidden>↗</span></span>
                  </FadeUp>
                </div>
              </article>
            </li>
          );
        })}
      </ParallaxList>
    </Section>
  );
}
