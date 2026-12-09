"use client";
import { useState } from "react";
import { Section } from "@/components/ui/Section";

type N = { id: string; label: string; x: number; y: number; desc: string };

const nodes: N[] = [
  { id: "ui", label: "React UI", x: 70, y: 180, desc: "ATM interface deployed on Vercel. Sends every request to the API with a JWT." },
  { id: "api", label: "Spring Boot API", x: 270, y: 180, desc: "Docker-containerised backend that validates the token and routes each operation." },
  { id: "jwt", label: "JWT Auth", x: 270, y: 60, desc: "Stateless authentication. No server session, so it scales across containers." },
  { id: "fiat", label: "Fiat Ledger", x: 490, y: 110, desc: "Records traditional money transactions." },
  { id: "chain", label: "Blockchain Ledger", x: 490, y: 250, desc: "Records Web3 / cryptocurrency transactions." },
  { id: "lisa", label: "Lisa (AI Agent)", x: 700, y: 180, desc: "NLP agent that carries out financial operations through the API and supports several languages." },
];
const edges: [string, string][] = [["ui", "api"], ["api", "jwt"], ["api", "fiat"], ["api", "chain"], ["lisa", "api"]];
const pos = Object.fromEntries(nodes.map((n) => [n.id, n]));

export function Architecture() {
  const [active, setActive] = useState("api");
  const current = pos[active];

  return (
    <Section id="architecture" eyebrow="Architecture" title="How I think about systems." scene="mist" room="oxblood">
      <p className="body mb-6 mt-8 max-w-2xl">
        A simplified view of my ATM Simulation with Web3 Security project. Select a component to see what it does.
      </p>
      <div className="glass overflow-x-auto rounded-2xl p-4">
        <svg viewBox="0 0 800 320" className="mx-auto min-w-[640px]" role="img" aria-label="Architecture diagram of the ATM Web3 system">
          {edges.map(([a, b]) => {
            const hot = active === a || active === b;
            return (
              <line key={a + b} x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y}
                stroke={hot ? "var(--accent-2)" : "var(--border)"} strokeWidth={hot ? 2.5 : 1.5} strokeDasharray={hot ? "6 4" : undefined} />
            );
          })}
          {nodes.map((n) => {
            const on = n.id === active;
            return (
              <g key={n.id} tabIndex={0} role="button" aria-label={n.label} className="cursor-pointer outline-none"
                onMouseEnter={() => setActive(n.id)} onFocus={() => setActive(n.id)} onClick={() => setActive(n.id)}>
                <rect x={n.x - 62} y={n.y - 22} width={124} height={44} rx={10}
                  fill={on ? "color-mix(in srgb, var(--accent) 25%, var(--surface))" : "var(--surface)"}
                  stroke={on ? "var(--accent-2)" : "var(--border)"} strokeWidth={on ? 2 : 1.5} />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize={12} fill="var(--foreground)" fontFamily="var(--font-onest)">{n.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="glass mt-4 rounded-lg p-4 text-sm text-muted" aria-live="polite">
        <span className="font-mono text-accent2">{current.label}</span>: {current.desc}
      </p>
    </Section>
  );
}
