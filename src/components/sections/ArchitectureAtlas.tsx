"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Check, ChevronLeft, ChevronRight, Pause, Play, RotateCcw, TriangleAlert } from "lucide-react";
import { FadeUp } from "@/components/motion/Reveal";
import { blueprintLinks, blueprintNodes, type Principle, type Replay } from "@/data/architectureAtlas";

/**
 * Architecture as an atlas, in two parts.
 *  1. Six patterns that repeat across my projects. Selecting one lights up the part of a reference blueprint it protects,
 *     with the evidence from the projects underneath.
 *  2. A replay of real flows from each project: a packet walks the flow step by step, then shows where it can branch.
 * All wording comes from data/architectureAtlas.ts and the project data files.
 */

const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Arrow keys, Home and End move between tabs (roving tabindex), as in the ARIA tabs pattern. */
function tabKey(e: React.KeyboardEvent, i: number, count: number, refs: React.RefObject<(HTMLButtonElement | null)[]>, select: (n: number) => void) {
  const step: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  let n = i;
  if (e.key in step) n = (i + step[e.key] + count) % count;
  else if (e.key === "Home") n = 0;
  else if (e.key === "End") n = count - 1;
  else return;
  e.preventDefault();
  select(n);
  refs.current[n]?.focus();
}

export function ArchitectureAtlas({ principles, replays }: { principles: Principle[]; replays: Replay[] }) {
  // ---- Part 1: patterns
  const [pIdx, setPIdx] = useState(0);
  const pRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const principle = principles[pIdx];
  const lit = new Set(principle.nodes);
  const nameOf = Object.fromEntries(replays.map((r) => [r.slug, r.tab]));

  // ---- Part 2: replay
  const [rIdx, setRIdx] = useState(0);
  const [fIdx, setFIdx] = useState(0);
  const flowsOf = (r: number) => replays[r].flows;
  const replay = replays[rIdx];
  const flow = replay.flows[fIdx];
  const last = flow.steps.length - 1;
  const [step, setStep] = useState(last);          // starts fully lit; the first view of the section plays it once
  const [playing, setPlaying] = useState(false);
  const running = playing && step < last;
  const rRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const replayBox = useRef<HTMLDivElement>(null);

  function pick(r: number, f: number) {
    const n = flowsOf(r)[f].steps.length - 1;
    setRIdx(r);
    setFIdx(f);
    setStep(reduced() ? n : 0);
    setPlaying(!reduced());
  }

  // Advance while running; the effect ends by itself when the last step is reached.
  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setStep((s) => Math.min(s + 1, last)), 1500);
    return () => clearInterval(t);
  }, [running, last]);

  // Play the first flow once when the replay scrolls into view (skipped for reduced motion).
  useEffect(() => {
    const el = replayBox.current;
    if (!el || reduced() || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      io.disconnect();
      setStep(0);
      setPlaying(true);
    }, { threshold: 0.45 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const totalFlows = replays.reduce((n, r) => n + r.flows.length, 0);
  const totalEvidence = principles.reduce((n, p) => n + p.evidence.length, 0);

  return (
    <div className="sa">
      <FadeUp>
        <p className="body max-w-2xl">
          The same ideas keep coming back in my work. Pick a pattern to see which part of a system it protects and where I used it, then replay a real flow from one of the projects.
        </p>
        <dl className="sa-stats">
          {[[principles.length, "patterns"], [replays.length, "systems"], [totalFlows, "replayable flows"], [totalEvidence, "evidence points"]].map(([n, l]) => (
            <div className="sa-stat" key={l}><dt>{l}</dt><dd className="display">{n}</dd></div>
          ))}
        </dl>
      </FadeUp>

      {/* ---------------- Part 1 ---------------- */}
      <FadeUp>
        <p className="sa-kicker">Part 1</p>
        <h3 className="sa-h3 display">Six patterns that repeat</h3>
        <div role="tablist" aria-label="Design patterns" className="sa-tabs">
          {principles.map((p, i) => (
            <button key={p.id} type="button" role="tab" id={`sa-t-${p.id}`} aria-selected={i === pIdx} aria-controls="sa-panel"
              tabIndex={i === pIdx ? 0 : -1} data-on={i === pIdx} className="sa-tab"
              ref={(el) => { pRefs.current[i] = el; }}
              onClick={() => setPIdx(i)} onKeyDown={(e) => tabKey(e, i, principles.length, pRefs, setPIdx)}>
              <span className="sa-tab__n display" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
              <span className="sa-tab__t">{p.short}</span>
            </button>
          ))}
        </div>

        <div id="sa-panel" role="tabpanel" aria-labelledby={`sa-t-${principle.id}`} tabIndex={0} className="sa-panel">
          <div className="sa-map" aria-hidden="true">
            {blueprintNodes.map((n) => (
              <div key={n.id} className="sa-node" data-n={n.id} data-on={lit.has(n.id)}>
                <b>{n.label}</b>
                <span>{n.sub}</span>
              </div>
            ))}
            {blueprintLinks.map((l) => <i key={l.id} className="sa-link" data-l={l.id} data-on={lit.has(l.a) && lit.has(l.b)} />)}
            <p className="sa-map__key">A reference blueprint. Bright parts are involved in the selected pattern.</p>
          </div>

          <div className="sa-panel__grid">
            <div>
              <p className="sa-kicker">Pattern {String(pIdx + 1).padStart(2, "0")}</p>
              <h4 className="sa-h4">{principle.title}</h4>
              <p className="body mt-3">{principle.claim}</p>
              <p className="sa-lights">
                <span>Lights up</span>
                {blueprintNodes.filter((n) => lit.has(n.id)).map((n) => <em key={n.id}>{n.label}</em>)}
              </p>
            </div>
            <ul className="sa-ev" aria-label={`Where I used this pattern: ${principle.short}`}>
              {principle.evidence.map((e, i) => (
                <li key={e.slug + i}>
                  <Link href={`/projects/${e.slug}`} className="sa-chip">{nameOf[e.slug]}<ArrowUpRight size={13} aria-hidden="true" /></Link>
                  <p>{e.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </FadeUp>

      {/* ---------------- Part 2 ---------------- */}
      <FadeUp>
        <p className="sa-kicker">Part 2</p>
        <h3 className="sa-h3 display">Replay a real flow</h3>
        <p className="body mt-3 max-w-2xl">Choose a project and a flow. A packet walks the path the way the system handles it, and the branches appear at the end.</p>

        <div role="tablist" aria-label="Projects" className="sa-ptabs">
          {replays.map((r, i) => (
            <button key={r.slug} type="button" role="tab" id={`sa-rt-${r.slug}`} aria-selected={i === rIdx} aria-controls="sa-replay"
              tabIndex={i === rIdx ? 0 : -1} className="sa-ptab" ref={(el) => { rRefs.current[i] = el; }}
              onClick={() => pick(i, 0)} onKeyDown={(e) => tabKey(e, i, replays.length, rRefs, (n) => pick(n, 0))}>
              {r.tab}
            </button>
          ))}
        </div>

        <div id="sa-replay" ref={replayBox} role="tabpanel" aria-labelledby={`sa-rt-${replay.slug}`} className="sa-replay">
          <div className="sa-replay__meta">
            <h4 className="sa-h4">{replay.title}</h4>
            <p className="body mt-2">{replay.tagline}</p>
            <Link href={`/projects/${replay.slug}`} className="sa-open">Open the project<ArrowUpRight size={15} aria-hidden="true" /></Link>

            {replay.flows.length > 1 && (
              <div className="sa-flows" role="group" aria-label="Flows in this project">
                {replay.flows.map((f, i) => (
                  <button key={f.name} type="button" className="sa-flow" aria-pressed={i === fIdx} onClick={() => pick(rIdx, i)}>
                    {f.name}<span>{f.steps.length} {f.steps.length === 1 ? "step" : "steps"}</span>
                  </button>
                ))}
              </div>
            )}

            <div className="sa-ctl" role="group" aria-label="Playback">
              <button type="button" aria-label="Previous step" disabled={step === 0} onClick={() => { setPlaying(false); setStep((s) => Math.max(0, s - 1)); }}><ChevronLeft size={18} aria-hidden="true" /></button>
              <button type="button" className="sa-ctl__main" aria-label={running ? "Pause" : step >= last ? "Replay" : "Play"}
                onClick={() => { if (running) setPlaying(false); else { if (step >= last) setStep(0); setPlaying(true); } }}>
                {running ? <Pause size={20} aria-hidden="true" /> : step >= last ? <RotateCcw size={19} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
              </button>
              <button type="button" aria-label="Next step" disabled={step >= last} onClick={() => { setPlaying(false); setStep((s) => Math.min(last, s + 1)); }}><ChevronRight size={18} aria-hidden="true" /></button>
              <span className="sa-ctl__count" aria-hidden="true">Step {step + 1} / {last + 1}</span>
            </div>
            <p className="sr-only" aria-live={running ? "off" : "polite"}>Step {step + 1} of {last + 1}: {flow.steps[step]}</p>
          </div>

          <div>
            <p className="sa-flowname">{flow.name}</p>
            <ol className="sa-steps">
              {flow.steps.map((s, i) => (
                <li key={`${i}-${s}`} className="sa-step" data-s={i < step ? "done" : i === step ? "now" : "todo"} aria-current={i === step ? "step" : undefined}>
                  <button type="button" onClick={() => { setPlaying(false); setStep(i); }}>
                    <span className="sa-step__dot" aria-hidden="true">{i + 1}</span>
                    <span className="sa-step__txt">{s}</span>
                  </button>
                </li>
              ))}
            </ol>
            {flow.outcomes && (
              <ul className="sa-out" hidden={step < last} aria-label="Where this flow can branch">
                {flow.outcomes.map((o) => (
                  <li key={o.label} data-ok={o.ok}>
                    <b>{o.ok ? <Check size={15} aria-hidden="true" /> : <TriangleAlert size={15} aria-hidden="true" />}{o.label}</b>
                    <span>{o.text}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </FadeUp>
    </div>
  );
}
