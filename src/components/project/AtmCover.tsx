"use client";
import { useEffect, useRef } from "react";
import { atmDetail } from "@/data/atmDetail";

/** Muted, looping, inline video with the poster image. Stays on the poster for reduced motion. */
export function AtmCover() {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (v && window.matchMedia("(prefers-reduced-motion: reduce)").matches) v.pause();
  }, []);

  return (
    <div className="atm__cover">
      <video ref={ref} className="atm__video" autoPlay muted loop playsInline preload="metadata" poster={atmDetail.media.poster} aria-label={atmDetail.media.alt}>
        <source src={atmDetail.media.video} type="video/mp4" />
      </video>
      <div className="atm__cover-shade" aria-hidden />
    </div>
  );
}
