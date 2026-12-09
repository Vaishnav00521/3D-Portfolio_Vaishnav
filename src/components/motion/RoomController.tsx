"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Chooses the active colour "room" from the scroll position and sets it on <html data-room="...">.
 * The room is the last section whose top has passed the middle of the screen. The colour tokens in
 * globals.css are registered, so the change cross-fades smoothly. Pages without rooms use sapphire.
 */
export function RoomController() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    let raf = 0;

    const pick = () => {
      raf = 0;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-room]"));
      let room = els.length ? "emerald" : "sapphire";
      const line = window.innerHeight * 0.5;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= line) room = el.dataset.room ?? room;
      }
      if (root.dataset.room !== room) root.dataset.room = room;
    };
    const schedule = () => { if (!raf) raf = requestAnimationFrame(pick); };

    pick();
    const late = setTimeout(pick, 400); // after the page content has mounted
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      clearTimeout(late);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [pathname]);

  return null;
}
