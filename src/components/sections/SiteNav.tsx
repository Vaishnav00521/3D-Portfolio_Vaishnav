"use client";
import { useState } from "react";
import Link from "next/link";
import { profile } from "@/data/profile";

const links = [
  ["Story", "/#story"],
  ["Skills", "/#skills"],
  ["Experience", "/#experience"],
  ["Projects", "/#projects"],
  ["Impact", "/#impact"],
  ["Credentials", "/#certifications"],
  ["Contact", "/#contact"],
] as const;

export function SiteNav() {
  const [open, setOpen] = useState(false);
  const initials = profile.name.split(" ").filter((_, i, a) => i === 0 || i === a.length - 1).map((w) => w[0]).join("");

  return (
    <>
      <header className="nav">
        <nav className="nav__bar" aria-label="Main">
          <Link href="/#top" className="nav__logo" onClick={() => setOpen(false)}>
            <span className="nav__mark">{initials}</span>
            <span className="nav__name">{profile.name.replace(" Pankaj", "")}</span>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "1.5rem" }}>
            <ul className="nav__links">
              {links.map(([label, href]) => (
                <li key={href}><Link href={href} className="nav__link">{label}</Link></li>
              ))}
            </ul>
            <button className="nav__kbd" onClick={() => window.dispatchEvent(new Event("open-palette"))} aria-label="⌘K, open command palette">⌘K</button>
            <button className={`burger ${open ? "is-open" : ""}`} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} onClick={() => setOpen((o) => !o)}>
              <span /><span /><span />
            </button>
          </div>
        </nav>
      </header>
      <div className={`menu ${open ? "is-open" : ""}`} aria-hidden={!open}>
        {links.map(([label, href], i) => (
          <Link key={href} href={href} className="display" style={{ "--i": i } as React.CSSProperties} tabIndex={open ? 0 : -1} onClick={() => setOpen(false)}>
            {label}
          </Link>
        ))}
      </div>
    </>
  );
}
