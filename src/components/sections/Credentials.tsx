"use client";
import { useState } from "react";
import { Section } from "@/components/ui/Section";
import { RevealText } from "@/components/motion/Reveal";
import { LiquidFrame } from "@/components/motion/LiquidFrame";
import { certifications } from "@/data/certifications";

const groups = [
  { issuer: "Microsoft" as const, role: "Azure · AI · Data · Security", mark: "MS", line: "Azure Administrator Associate, plus fundamentals across AI, data, security and the Power Platform." },
  { issuer: "Oracle" as const, role: "OCI · DevOps · Generative AI", mark: "OR", line: "Foundations, AI Foundations and Data Platform, topped by the DevOps Professional and Generative AI Professional." },
  { issuer: "Udemy" as const, role: "Full-stack Java and web", mark: "UD", line: "Two full-stack programs covering Java, JSP, Spring Boot, JavaScript and React." },
];

export function Credentials() {
  const [active, setActive] = useState(0);
  const g = groups[active];
  const list = certifications.filter((c) => c.issuer === g.issuer);

  return (
    <Section id="certifications" eyebrow="Credentials" title="Certified, not just curious." scene="rays" room="ivory">
      <div className="voices">
        <ul className="voices__list">
          {groups.map((x, i) => (
            <li key={x.issuer}>
              <button className={`voice ${i === active ? "is-active" : ""}`} onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)}>
                <span className="voice__n">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="voice__name" style={{ display: "block" }}>{x.issuer}</span>
                  <span className="voice__role" style={{ display: "block" }}>{x.role}</span>
                </span>
                <span className="voice__rule" />
              </button>
            </li>
          ))}
        </ul>

        <div className="voices__panel">
          <div>
            <blockquote>
              {/* key re-mounts the text so the word-by-word reveal replays on every change */}
              <p className="voices__quote"><RevealText key={g.issuer} text={g.line} small trigger={0} stagger={22} duration={520} /></p>
              <ul className="voices__certs" aria-label={`${g.issuer} certifications`}>
                {list.map((c) => <li key={c.name} className={c.highlight ? "is-key" : ""}>{c.name}</li>)}
              </ul>
              <footer className="voices__by">{g.issuer} — {list.length} {list.length === 1 ? "credential" : "credentials"}</footer>
            </blockquote>
          </div>
          <LiquidFrame className="badge" max={22}>
            <div className="badge__ring" />
            <div className="badge__big display">{g.mark}</div>
            <p className="badge__cap">{g.issuer}</p>
          </LiquidFrame>
        </div>
      </div>
    </Section>
  );
}
