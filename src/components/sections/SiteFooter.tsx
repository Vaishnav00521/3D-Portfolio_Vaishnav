import { VisitorCount } from "@/components/ui/VisitorCount";
import { profile } from "@/data/profile";

export function SiteFooter({ page = false }: { page?: boolean }) {
  const links = [
    ["LinkedIn", profile.linkedin],
    ["GitHub", profile.github],
    ["WhatsApp", profile.whatsapp.url],
    ["Resume (PDF)", profile.resume],
  ];
  return (
    <footer className={`foot ${page ? "foot--page" : ""}`}>
      <div className="foot__sig">
        <p className="display">{profile.name}</p>
        <p className="label">Designed &amp; built with care.</p>
      </div>
      <nav aria-label="Social"><ul className="foot__soc">
        {links.map(([l, h]) => (
          <li key={l}><a href={h} target="_blank" rel="noreferrer noopener">{l}</a></li>
        ))}
      </ul></nav>
      <p className="foot__copy label">© 2026 {profile.name}. All rights reserved.<VisitorCount /></p>
    </footer>
  );
}
