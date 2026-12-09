"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

// How long the case-file opening plays before the panel content appears. Matches .cf in globals.css.
const GATE_MS = 1100;

const FOCUSABLE = 'a[href], button:not([disabled]), input, textarea, select, video[controls], [tabindex]:not([tabindex="-1"])';

/**
 * Makes its parent card open a detail panel. Full screen on phones. Closes with Escape, the close button or a
 * click on the backdrop; locks the page behind it; keeps focus inside; returns focus to the card on close.
 */
export function DetailLauncher({ label, titleId, children }: { label: string; titleId: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [gated, setGated] = useState(false);   // the case-file opening is playing
  const trigger = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    const instant = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setGated(false);
    if (instant) { setOpen(false); return; }
    setClosing(true);
    setTimeout(() => { setOpen(false); setClosing(false); }, 260);
  }, []);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const trig = trigger.current;
    window.dispatchEvent(new Event("scroll:lock"));
    document.body.style.overflow = "hidden";
    closeBtn.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); close(); return; }
      if (e.key !== "Tab" || !sheet.current) return;
      const items = Array.from(sheet.current.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener("keydown", onKey);

    // Safety net: whatever the cause, content that is on screen must never stay hidden. While the panel is open,
    // a light check (every 300ms, only touching blocks that are still hidden) reveals anything inside the visible
    // area that the scroll-triggered animation has not revealed. It looks the scroller up fresh each time and does
    // not depend on scroll events arriving.
    const revealVisible = () => {
      const scroller = document.querySelector<HTMLElement>(".panel__scroll");
      if (!scroller) return;
      const box = scroller.getBoundingClientRect();
      scroller.querySelectorAll<HTMLElement>(".cf-draw:not(.is-drawn)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.bottom > box.top && r.top < box.bottom) el.classList.add("is-drawn");
      });
      scroller.querySelectorAll<HTMLElement>(".fu:not(.is-in), .rt:not(.is-in)").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.height > 0 && r.bottom > box.top && r.top < box.bottom) el.classList.add("is-in");
      });
    };
    const safety = setInterval(revealVisible, 300);

    return () => {
      clearInterval(safety);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("scroll:unlock"));
      (prev ?? trig)?.focus?.();
    };
  }, [open, close]);

  // The case-file opening ends on its own, or when clicked.
  useEffect(() => {
    if (!open || !gated) return;
    const t = setTimeout(() => setGated(false), GATE_MS);
    return () => clearTimeout(t);
  }, [open, gated]);

  // Architecture diagrams draw themselves, node by node and line by line, as they scroll into view.
  useEffect(() => {
    if (!open || gated) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof IntersectionObserver === "undefined") return;
    const scroller = sheet.current?.querySelector<HTMLElement>(".panel__scroll");
    if (!scroller) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("is-drawn"); io.unobserve(e.target); } });
    }, { root: scroller, threshold: 0.12 });
    scroller.querySelectorAll<HTMLElement>(".arch, .pipes").forEach((g) => {
      g.querySelectorAll<HTMLElement>(".node, .drop, .hop, .arch__way i").forEach((n, i) => n.style.setProperty("--n", String(i)));
      g.classList.add("cf-draw");
      io.observe(g);
    });
    return () => io.disconnect();
  }, [open, gated]);

  return (
    <>
      <button ref={trigger} type="button" className="card__open" aria-haspopup="dialog" aria-label={`Open project details: ${label}`} onClick={() => { setGated(!window.matchMedia("(prefers-reduced-motion: reduce)").matches); setOpen(true); }} />
      {open && createPortal(
        <div className={`panel ${closing ? "is-closing" : ""}`} onMouseDown={(e) => { if (e.target === e.currentTarget) close(); }}>
          <div ref={sheet} className={`panel__sheet ${gated ? "is-gated" : ""}`} role="dialog" aria-modal="true" aria-labelledby={titleId}>
            <button ref={closeBtn} type="button" className="panel__close" aria-label="Close project details" onClick={close}><X size={20} /></button>
            {/* data-lenis-prevent: the panel scrolls natively, the page behind stays put */}
            <div className="panel__scroll" data-lenis-prevent>{gated ? null : children}</div>
            {gated && (
              <div className="cf" aria-hidden="true" onClick={() => setGated(false)}>
                <p className="cf__top">CASE FILE <span>{"//"}</span> {label.toUpperCase()}</p>
                <div className="cf__mid"><span className="cf__name display">{label}</span><i className="cf__bar" /></div>
                <p className="cf__stamp">DECLASSIFIED</p>
              </div>
            )}
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
