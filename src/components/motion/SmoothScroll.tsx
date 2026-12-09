"use client";
import { useEffect } from "react";
import Lenis from "lenis";

/** Lenis smooth scroll. Stays locked until the preloader reports it is done. */
export function SmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({ smoothWheel: true });
    if (document.documentElement.dataset.ready !== "1") lenis.stop();

    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    });

    const onReady = () => lenis.start();
    window.addEventListener("preloader:done", onReady);

    // Overlays (the project panel) pause the page scroll while they are open.
    const onLock = () => lenis.stop();
    const onUnlock = () => { if (document.documentElement.dataset.ready === "1") lenis.start(); };
    window.addEventListener("scroll:lock", onLock);
    window.addEventListener("scroll:unlock", onUnlock);

    // In-page anchors scroll smoothly through Lenis.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const url = new URL(a.href, location.href);
      if (!url.hash || url.origin !== location.origin || url.pathname !== location.pathname) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target);
      history.pushState(null, "", url.hash);
    };
    document.addEventListener("click", onClick, true);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("preloader:done", onReady);
      window.removeEventListener("scroll:lock", onLock);
      window.removeEventListener("scroll:unlock", onUnlock);
      document.removeEventListener("click", onClick, true);
      lenis.destroy();
    };
  }, []);
  return null;
}
