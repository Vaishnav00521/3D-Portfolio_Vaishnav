"use client";
import { useState } from "react";
import { FadeUp, RevealText } from "@/components/motion/Reveal";
import { SiteFooter } from "./SiteFooter";
import { SectionScene } from "@/components/scenery/SectionScene";
import { profile } from "@/data/profile";

export function ContactFooter() {
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">("idle");
  const [fallback, setFallback] = useState("");   // a ready-to-send mailto link, shown only when delivery failed

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    setFallback("");
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    // If delivery fails for any reason, the visitor's words are not lost: offer the same message as an email from their own mail app.
    const failed = () => {
      setFallback(`mailto:${profile.email}?subject=${encodeURIComponent(`Portfolio message from ${data.name ?? ""}`)}&body=${encodeURIComponent(data.message ?? "")}`);
      setStatus("error");
    };
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
      if (res.ok) { setStatus("ok"); form.reset(); } else failed();
    } catch {
      failed();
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
              <a className="cwa" href={profile.whatsapp.url} target="_blank" rel="noreferrer noopener" aria-label={`Message me on WhatsApp, ${profile.whatsapp.display}`}>
                <span className="cwa__k">WhatsApp</span>{profile.whatsapp.display}<span className="cwa__a" aria-hidden="true">↗</span>
              </a>
            </FadeUp>
          </div>
          <FadeUp delay={200} className="contact__r">
            <form onSubmit={onSubmit} method="post" action="/api/contact" className="form">
              <input className="field" name="name" required maxLength={100} placeholder="Your name" aria-label="Name" />
              <input className="field" name="email" type="email" required maxLength={200} placeholder="Your email" aria-label="Email" />
              <textarea className="field" name="message" required minLength={5} maxLength={3000} rows={4} placeholder="Message" aria-label="Message" />
              <input name="website" tabIndex={-1} autoComplete="off" style={{ display: "none" }} aria-hidden />
              <button className="btn" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"} <span aria-hidden>↗</span></button>
              <p className="label" style={{ color: "var(--muted)", textTransform: "none", letterSpacing: "normal" }}>
                Your name, email and message are sent to me privately and used only to reply to you.
              </p>
              {status === "ok" && <p className="label" style={{ color: "var(--accent)" }}>Message sent. Thank you.</p>}
              {status === "error" && (
                <p className="label" style={{ color: "#f87171" }} role="alert">
                  Something went wrong. {fallback ? <a href={fallback} style={{ textDecoration: "underline" }}>Send this message by email instead</a> : "Please email me directly."}
                </p>
              )}
            </form>
          </FadeUp>
        </div>
      </div>
      <SiteFooter />
    </footer>
  );
}
