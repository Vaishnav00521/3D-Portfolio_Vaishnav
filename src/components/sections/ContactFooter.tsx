"use client";
import { useState } from "react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { SiteFooter } from "./SiteFooter";
import { SectionScene } from "@/components/scenery/SectionScene";
import { profile } from "@/data/profile";

export function ContactFooter() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      setStatus(res.ok ? "ok" : "error");
      if (res.ok) form.reset();
    } catch {
      setStatus("error");
    }
  }

  return (
    <footer id="contact" data-room="espresso">
      <SectionScene variant="horizon" />
      <div className="contact">
        <div className="contact__grid">
          <div className="contact__l">
            <FadeUp><p className="eyebrow">Let&apos;s Build</p></FadeUp>
            <h2 className="h2 contact__h"><RevealText text="Have a role, an internship or an idea?" duration={900} /></h2>
            <FadeUp as="p" delay={200} className="lead contact__p">I read every message. Reach out about Java, cloud or AI work.</FadeUp>
            <FadeUp delay={300}>
              <a className="mail" href={`mailto:${profile.email}`}>{profile.email}<span>↗</span></a>
            </FadeUp>
          </div>
          <FadeUp delay={200} className="contact__r">
            <form onSubmit={onSubmit} className="form">
              <input className="field" name="name" required placeholder="Your name" aria-label="Name" />
              <input className="field" name="email" type="email" required placeholder="Your email" aria-label="Email" />
              <textarea className="field" name="message" required rows={4} placeholder="Message" aria-label="Message" />
              <input name="website" tabIndex={-1} autoComplete="off" style={{ display: "none" }} aria-hidden />
              <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"} <span aria-hidden>↗</span></button>
              {status === "ok" && <p className="label" style={{ color: "var(--accent)" }}>Message sent. Thank you.</p>}
              {status === "error" && <p className="label" style={{ color: "#f87171" }}>Something went wrong. Please email me directly.</p>}
            </form>
          </FadeUp>
        </div>
      </div>
      <SiteFooter />
    </footer>
  );
}
