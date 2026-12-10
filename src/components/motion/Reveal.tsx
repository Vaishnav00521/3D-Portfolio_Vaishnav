"use client";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ElementType, type ReactNode, type Ref } from "react";

type Trigger = "view" | "ready" | number;

/** Flips to true once: when the element first enters the viewport, when the intro hands over ("ready"), or after a fixed delay (ms) from mount. */
export function useReveal<T extends HTMLElement>(trigger: Trigger) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (typeof trigger === "number") {
      const t = setTimeout(() => setOn(true), trigger);
      return () => clearTimeout(t);
    }
    if (trigger === "ready") {
      // Starts the moment the intro opens (or at once if it was skipped). Never leaves content hidden.
      if (document.documentElement.dataset.ready === "1") {
        const t = setTimeout(() => setOn(true), 0);
        return () => clearTimeout(t);
      }
      const go = () => setOn(true);
      window.addEventListener("preloader:done", go);
      const fallback = setTimeout(go, 9000);
      return () => { window.removeEventListener("preloader:done", go); clearTimeout(fallback); };
    }
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {   // very old browsers: just show the content
      const t = setTimeout(() => setOn(true), 0);
      return () => clearTimeout(t);
    }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setOn(true); io.disconnect(); }
    });
    io.observe(el);
    return () => io.disconnect();
  }, [trigger]);

  return [ref, on] as const;
}

type TagProps = {
  ref?: Ref<HTMLElement>;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  id?: string;
  "aria-label"?: string;
};

/**
 * Masked text reveal. `letters` rises letter by letter, `words` word by word
 * (used for headings, which wrap onto several lines).
 */
export function RevealText({
  text, as = "span", mode = "words", trigger = "view", delay = 0, stagger = 60, duration = 800, className = "", small = false,
}: {
  text: string;
  as?: string;
  mode?: "letters" | "words";
  trigger?: Trigger;
  delay?: number;
  stagger?: number;
  duration?: number;
  className?: string;
  small?: boolean;
}) {
  const Tag = as as ElementType<TagProps>;
  const [ref, on] = useReveal<HTMLElement>(trigger);
  const words = text.split(" ");
  const starts = words.map((_, i) => words.slice(0, i).reduce((s, w) => s + [...w].length, 0));
  const d = (n: number) => ({ "--d": `${delay + n * stagger}ms` }) as CSSProperties;

  return (
    <Tag ref={ref} className={`rt ${small ? "rt--small" : ""} ${on ? "is-in" : ""} ${className}`} style={{ "--rt-dur": `${duration}ms` } as CSSProperties}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, wi) => (
          <Fragment key={wi}>
            {wi > 0 && " "}
            {mode === "letters" ? (
              <span className="rt-word">
                {[...w].map((ch, ci) => (
                  <span key={ci} className="rt-w"><span className="rt-i" style={d(starts[wi] + ci)}>{ch}</span></span>
                ))}
              </span>
            ) : (
              <span className="rt-w"><span className="rt-i" style={d(wi)}>{w}</span></span>
            )}
          </Fragment>
        ))}
      </span>
    </Tag>
  );
}

/** Fade + slide up block, played once. */
export function FadeUp({
  children, as = "div", trigger = "view", delay = 0, y = 28, x = 0, duration = 600, className = "",
}: {
  children: ReactNode;
  as?: string;
  trigger?: Trigger;
  delay?: number;
  y?: number;
  x?: number;
  duration?: number;
  className?: string;
}) {
  const Tag = as as ElementType<TagProps>;
  const [ref, on] = useReveal<HTMLElement>(trigger);
  return (
    <Tag ref={ref} className={`fu ${on ? "is-in" : ""} ${className}`} style={{ "--d": `${delay}ms`, "--y": `${y}px`, "--x": `${x}px`, "--dur": `${duration}ms` } as CSSProperties}>
      {children}
    </Tag>
  );
}
