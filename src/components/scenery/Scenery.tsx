"use client";
import { useEffect, useRef } from "react";
import { ridgePath } from "@/lib/scenery";

const far = ridgePath(3, 170, 130, 400);
const mid = ridgePath(8, 235, 115, 400);
const near = ridgePath(15, 305, 90, 400);

const FIREFLY_DESKTOP = 40;
const FIREFLY_MOBILE = 14;

/**
 * Fixed night landscape behind the whole page: sky, aurora, three misty mountain layers, drifting fog
 * and gold fireflies. A single scroll listener publishes --p (0 to 1) for the parallax and progress bar.
 */
export function Scenery() {
  const canvas = useRef<HTMLCanvasElement>(null);

  // Scroll progress for the parallax layers and the progress bar.
  useEffect(() => {
    const root = document.documentElement;
    let ticking = false;
    const update = () => {
      const max = root.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      root.style.setProperty("--p", p.toFixed(4));
      ticking = false;
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, []);

  // Gold fireflies.
  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;

    const mobile = window.matchMedia("(max-width: 768px)").matches;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = mobile ? FIREFLY_MOBILE : FIREFLY_DESKTOP;
    const dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1 : 1.5);
    let w = 0, h = 0;

    // One pre-rendered gold glow, stamped for every particle.
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 48;
    const sg = sprite.getContext("2d")!;
    const grad = sg.createRadialGradient(24, 24, 0, 24, 24, 24);
    grad.addColorStop(0, "rgba(232, 208, 150, 1)");
    grad.addColorStop(0.25, "rgba(201, 169, 97, 0.55)");
    grad.addColorStop(1, "rgba(201, 169, 97, 0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 48, 48);

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      cv.width = w * dpr; cv.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const flies = Array.from({ length: count }, () => ({
      x: Math.random() * w, y: Math.random() * h,
      size: 5 + Math.random() * 9,
      vx: (Math.random() - 0.5) * 7, vy: -(2 + Math.random() * 6),
      phase: Math.random() * Math.PI * 2, tw: 0.25 + Math.random() * 0.4,
    }));

    const draw = (t: number, dt: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flies) {
        f.x += (f.vx + Math.sin(t * 0.3 + f.phase) * 5) * dt;
        f.y += f.vy * dt;
        if (f.y < -20) { f.y = h + 20; f.x = Math.random() * w; }
        if (f.x < -20) f.x = w + 20; else if (f.x > w + 20) f.x = -20;
        ctx.globalAlpha = 0.18 + 0.5 * (0.5 + 0.5 * Math.sin(t * f.tw + f.phase));   // slow, soft pulse
        ctx.drawImage(sprite, f.x - f.size, f.y - f.size, f.size * 2, f.size * 2);
      }
      ctx.globalAlpha = 1;
    };

    if (reduced) { draw(0, 0); return; }          // static dots, no motion

    let raf = 0, last = performance.now(), frame = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden) { last = now; return; }
      if (mobile && ++frame % 2) return;           // half the frame rate on phones
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(now / 1000, dt);
    };
    raf = requestAnimationFrame(loop);
    window.addEventListener("resize", resize);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", resize); };
  }, []);

  return (
    <>
      <div className="sc" aria-hidden="true">
        <div className="sc-sky" />
        <div className="sc-aurora" />

        <svg className="sc-m sc-m1" viewBox="0 0 1440 400" preserveAspectRatio="none">
          <defs><linearGradient id="gFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--mtn-far-top)" }} /><stop offset="1" style={{ stopColor: "var(--mtn-far-bot)" }} /></linearGradient></defs>
          <path d={far} fill="url(#gFar)" />
        </svg>
        <div className="sc-mist sc-mist1" />
        <svg className="sc-m sc-m2" viewBox="0 0 1440 400" preserveAspectRatio="none">
          <defs><linearGradient id="gMid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--mtn-mid-top)" }} /><stop offset="1" style={{ stopColor: "var(--mtn-mid-bot)" }} /></linearGradient></defs>
          <path d={mid} fill="url(#gMid)" />
        </svg>
        <div className="sc-mist sc-mist2" />
        <svg className="sc-m sc-m3" viewBox="0 0 1440 400" preserveAspectRatio="none">
          <defs><linearGradient id="gNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={{ stopColor: "var(--mtn-near-top)" }} /><stop offset="1" style={{ stopColor: "var(--mtn-near-bot)" }} /></linearGradient></defs>
          <path d={near} fill="url(#gNear)" />
        </svg>

        <div className="sc-fog sc-fog--a" />
        <div className="sc-fog sc-fog--b" />
        <canvas ref={canvas} className="sc-flies" />
        <div className="sc-veil" />
      </div>
      <div className="progress" aria-hidden="true"><span /></div>
    </>
  );
}
