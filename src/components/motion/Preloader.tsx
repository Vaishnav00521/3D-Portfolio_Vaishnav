"use client";
import { useEffect, useRef, useState } from "react";
import { Rifle, Scope } from "./AgentIntroArt";

// "AGENT 005 // LOADING": a title sequence driven by one progress value (the 0 to 100 counter).
// The counter writes --p on the overlay and every visual is a CSS function of it (see globals.css),
// so the counter and the stages can never drift apart.
const DURATION = 2600;        // ms, counter 0 -> 100 (desktop)
const DURATION_PHONE = 2200;  // shorter on phones
const TRACER_MS = 420;
const EXIT_MS = 750;
const FAILSAFE_MS = 7000;     // never keep the page covered longer than this
const STATUS = ["initializing portfolio...", "loading Spring Boot modules...", "connecting Azure...", "access granted"];

type Phase = "run" | "tracer" | "exit" | "done";
type Ui = { status: number; locked: boolean; bar: boolean; clear: boolean; stamp: boolean };
const UI0: Ui = { status: 0, locked: false, bar: false, clear: false, stamp: false };

const uiAt = (p: number): Ui => ({
  status: p < 67 ? 0 : p < 76 ? 1 : p < 85 ? 2 : 3,
  locked: p >= 66,
  bar: p >= 68 && p < 75,
  clear: p >= 75,
  stamp: p >= 90,
});
const same = (a: Ui, b: Ui) => a.status === b.status && a.locked === b.locked && a.bar === b.bar && a.clear === b.clear && a.stamp === b.stamp;

export function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const exit = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<Phase>("run");
  const [ui, setUi] = useState<Ui>(UI0);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const html = document.documentElement;
    let finished = false;
    const timers: ReturnType<typeof setTimeout>[] = [];
    let raf = 0;

    // Hands the page over: unlocks scrolling and tells the hero and 3D backdrop to start. Runs once.
    const finish = () => {
      if (finished) return;
      finished = true;
      html.dataset.ready = "1";
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("preloader:done"));
    };
    const end = () => { finish(); setPhase("done"); };
    const startExit = () => {
      if (finished) return;
      setPhase("exit");
      finish();                                   // the hero's entrance starts as the doors begin to open
      timers.push(setTimeout(() => setPhase("done"), EXIT_MS));
    };
    exit.current = () => {                        // Skip intro / Escape / Enter
      if (finished) return;
      cancelAnimationFrame(raf);                  // stop the counter loop so it cannot overwrite the skip
      root.current?.style.setProperty("--p", "100");
      if (count.current) count.current.textContent = "100";
      startExit();
    };

    try {
      timers.push(setTimeout(end, FAILSAFE_MS));  // failsafe: never trap the page

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) {
        // Still monogram in a still scope ring, then fade out in about a second.
        timers.push(setTimeout(() => {
          setStill(true);
          setUi(uiAt(100));
          if (count.current) count.current.textContent = "100";
        }, 0));
        timers.push(setTimeout(startExit, 600));
        return () => { timers.forEach(clearTimeout); };
      }

      window.scrollTo(0, 0);
      document.body.style.overflow = "hidden";
      const dur = window.matchMedia("(max-width: 768px)").matches ? DURATION_PHONE : DURATION;
      const start = performance.now();
      let last = UI0;

      const tick = (now: number) => {
        if (finished) return;
        const p = Math.min(100, Math.max(0, ((now - start) / dur) * 100));
        root.current?.style.setProperty("--p", p.toFixed(2));
        if (count.current) count.current.textContent = String(Math.round(p)).padStart(3, "0");
        const next = uiAt(p);
        if (!same(next, last)) { last = next; setUi(next); }
        if (p < 100) { raf = requestAnimationFrame(tick); return; }
        // The shot: one tracer streaks through the lens, then the doors open.
        setPhase("tracer");
        timers.push(setTimeout(startExit, TRACER_MS));
      };
      raf = requestAnimationFrame(tick);
    } catch {
      end();                                      // if anything fails, show the page
    }

    return () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); };
  }, []);

  // Skip with Escape or Enter while the intro is showing.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" || e.key === "Enter") exit.current(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (phase === "done") return null;

  return (
    <div id="preloader" ref={root} className={`pl pl--${phase} ${still ? "pl--still" : ""}`}>
      <p className="sr-only" role="status">Loading</p>
      <div className="pl__half pl__half--t" />
      <div className="pl__half pl__half--b" />

      <div className="pl__scene" aria-hidden="true">
        <div className="pl__scan" />
        <div className="pl__grid" />
        <div className="pl__hair" />

        <div className="pl__tl">
          <span className="pl__ty pl__ty1">SECURE CHANNEL ESTABLISHED</span>
          <span className="pl__ty pl__ty2">FILE: AGENT 005</span>
        </div>

        <div className="pl__stage">
          <div className="pl__side pl__side--l">
            <span className="pl__lab">AGENT 005</span>
            <span className="pl__lab pl__lab--big">VAISHNAV SHAH</span>
            <span className="pl__clear">
              {ui.bar && <span className="pl__redact" />}
              {ui.clear && <span className="pl__clear-t">CLEARANCE LEVEL: MAXIMUM</span>}
            </span>
          </div>

          <div className="pl__lensbox">
            <div className="pl__lens"><Scope /></div>
            <div className="pl__ro">
              <span>TARGET: PORTFOLIO</span>
              <span>STATUS: {ui.locked ? "LOCKED" : "ACQUIRING"}</span>
            </div>
            <p key={ui.status} className="pl__st">{STATUS[ui.status]}</p>
            {ui.stamp && <p className="pl__stamp">MISSION: AUTHORISED</p>}
          </div>

          <div className="pl__side pl__side--r">
            {["JAVA", "CLOUD", "FULL STACK", "GEN AI"].map((w) => <span key={w} className="pl__lab">{w}</span>)}
          </div>

          <div className="pl__holo"><Rifle /></div>
        </div>

        <div className="pl__tracer" />
        <p className="pl__counter"><span className="pl__cl">DECRYPTING</span><span ref={count} className="pl__cn">000</span></p>
      </div>

      <button type="button" className="pl__skip" onClick={() => exit.current()}>Skip intro</button>
    </div>
  );
}
