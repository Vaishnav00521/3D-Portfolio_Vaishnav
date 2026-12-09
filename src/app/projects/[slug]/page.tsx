import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { SiteNav } from "@/components/sections/SiteNav";
import { SiteFooter } from "@/components/sections/SiteFooter";
import { Badge } from "@/components/ui/Badge";
import { FlowDiagram } from "@/components/ui/FlowDiagram";
import { GithubIcon } from "@/components/ui/BrandIcons";
import { projects } from "@/data/projects";
import { projectDetails } from "@/data/projectDetails";
import { AtmDetail } from "@/components/project/AtmDetail";
import { MindsparkDetail } from "@/components/project/MindsparkDetail";
import { QcommerceDetail } from "@/components/project/QcommerceDetail";
import { SupplyChainDetail } from "@/components/project/SupplyChainDetail";
import { TraveloopDetail } from "@/components/project/TraveloopDetail";
import { LifeConnectDetail } from "@/components/project/LifeConnectDetail";
import { VakasaDetail } from "@/components/project/VakasaDetail";
import { MindAiDetail } from "@/components/project/MindAiDetail";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) return {};
  return { title: `${p.title} | Vaishnav Shah`, description: p.tagline };
}

// Projects with a full detail view; all others use the generic layout below.
const detailViews: Record<string, React.ReactNode> = {
  "atm-web3": <AtmDetail titleTag="h1" />,
  "mindspark-ai": <MindsparkDetail titleTag="h1" />,
  "qcommerce-insurance": <QcommerceDetail titleTag="h1" />,
  "supply-chain": <SupplyChainDetail titleTag="h1" />,
  traveloop: <TraveloopDetail titleTag="h1" />,
  "life-connect": <LifeConnectDetail titleTag="h1" />,
  vakasa: <VakasaDetail titleTag="h1" />,
  "mind-ai": <MindAiDetail titleTag="h1" />,
};

export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const idx = projects.findIndex((x) => x.slug === slug);
  if (idx === -1) notFound();
  const p = projects[idx];
  const d = projectDetails[slug];
  const next = projects[(idx + 1) % projects.length];
  const detail = detailViews[slug];

  return (
    <>
      <SiteNav />
      <main id="main" className="mx-auto w-full max-w-4xl px-5 pb-24 pt-28 sm:px-8">
        <Link href="/#projects" className="inline-flex items-center gap-2 text-sm text-muted hover:text-foreground">
          <ArrowLeft size={16} /> All projects
        </Link>
        {detail ? (
          <div className="mt-8">{detail}</div>
        ) : (
          <>
        <p className="eyebrow mt-8">{`// ${p.category.join(" · ")}`}</p>
        <h1 className="display mt-2 text-6xl leading-[0.95] sm:text-8xl">{p.title}</h1>
        <p className="mt-4 text-lg text-muted">{p.tagline}</p>
        <div className="mt-6 flex flex-wrap gap-2">{p.stack.map((s) => <Badge key={s}>{s}</Badge>)}</div>
        <div className="mt-6 flex gap-4">
          {p.github && <a href={p.github} className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 text-sm hover:border-accent"><GithubIcon /> Source</a>}
          {p.live && <a href={p.live} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm text-on-accent"><ExternalLink size={16} /> Live demo</a>}
        </div>

        {d && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold">The problem</h2>
            <p className="mt-3 text-muted">{d.problem}</p>
          </section>
        )}

        {d && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold">Architecture</h2>
            <div className="mt-4"><FlowDiagram nodes={d.architecture} /></div>
          </section>
        )}

        <section className="mt-14">
          <h2 className="text-xl font-semibold">Key features</h2>
          <ul className="mt-4 space-y-2 text-muted">
            {p.highlights.map((h) => <li key={h} className="flex gap-2"><span className="text-accent2">▹</span>{h}</li>)}
          </ul>
        </section>

        {d?.challenges && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold">Challenges</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{d.challenges.map((c) => <li key={c}>{c}</li>)}</ul>
          </section>
        )}
        {d?.learned && (
          <section className="mt-14">
            <h2 className="text-xl font-semibold">What I learned</h2>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-muted">{d.learned.map((c) => <li key={c}>{c}</li>)}</ul>
          </section>
        )}

          </>
        )}

        <Link href={`/projects/${next.slug}`} className="glass mt-16 block rounded-xl p-5 transition hover:border-accent">
          <p className="font-mono text-xs text-muted">next project</p>
          <p className="mt-1 text-lg font-semibold">{next.title} →</p>
        </Link>
      </main>
      <SiteFooter page />
    </>
  );
}
