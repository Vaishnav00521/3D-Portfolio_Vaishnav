"use client";
import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { LiquidFrame } from "@/components/motion/LiquidFrame";
import { profile } from "@/data/profile";

// three.js is large: load it on the client only, so it never blocks the first paint or the preloader.
const HeroBackdrop = dynamic(() => import("@/components/hero/HeroBackdrop"), { ssr: false });

const roles = ["Java", "Cloud", "Full Stack", "Gen AI"];
const first = profile.name.split(" ")[0].toUpperCase();

export function Hero() {
  const heroRef = useRef<HTMLElement>(null);

  // Gentle mouse depth (desktop only): publishes --mx / --my (-1 to 1) that the wrappers below turn into a few px of shift.
  useEffect(() => {
    const el = heroRef.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (min-width: 1025px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const target = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
    let raf = 0;
    const step = () => {
      eased.x += (target.x - eased.x) * 0.06;
      eased.y += (target.y - eased.y) * 0.06;
      el.style.setProperty("--mx", eased.x.toFixed(4));
      el.style.setProperty("--my", eased.y.toFixed(4));
      raf = Math.abs(target.x - eased.x) > 0.001 || Math.abs(target.y - eased.y) > 0.001 ? requestAnimationFrame(step) : 0;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      target.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.y = (e.clientY / window.innerHeight) * 2 - 1;
      if (!raf) raf = requestAnimationFrame(step);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => { window.removeEventListener("pointermove", onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <section id="top" className="hero" ref={heroRef} data-room="emerald">
      <HeroBackdrop />
      <div className="hero__top">
        <h2 className="hero__roles">
          {roles.map((r, i) => (
            <RevealText key={r} text={r} as="span" trigger="ready" delay={200 + i * 80} duration={760} />
          ))}
        </h2>
        <FadeUp as="p" trigger="ready" delay={400} y={16} duration={520} className="hero__desc">
          Computer Science student building scalable, cloud-native applications with Spring Boot, Azure and Oracle Cloud, from REST APIs and microservices to AI-powered products.
        </FadeUp>
      </div>

      <div className="hero__portrait">
        <div className="hero__depth hero__depth--portrait">
          <LiquidFrame max={30}>
            <Image src="/hero-portrait.webp" alt={`Portrait of ${profile.name}`} fill priority sizes="(min-width: 1024px) 50vw, 100vw"
              style={{ objectFit: "contain", objectPosition: "center bottom" }} />
          </LiquidFrame>
        </div>
      </div>

      <div className="hero__fade" aria-hidden />

      <h1 className="hero__name" aria-label={profile.name.replace(" Pankaj", "")}>
        <span className="hero__depth hero__depth--name">
          <RevealText text={first} mode="letters" trigger="ready" stagger={52} duration={900} />
        </span>
      </h1>

      <FadeUp trigger="ready" delay={900} y={12} duration={600} className="hero__cue">Scroll to enter</FadeUp>
    </section>
  );
}
