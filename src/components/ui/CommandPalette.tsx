"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { profile } from "@/data/profile";
import { projects } from "@/data/projects";

type Cmd = { label: string; hint: string; run: () => void };

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  function close() { setOpen(false); setQuery(""); setIndex(0); }

  const commands: Cmd[] = useMemo(() => {
    const go = (hash: string) => () => { router.push(`/${hash}`); };
    return [
      { label: "Story", hint: "section", run: go("#story") },
      { label: "Skills", hint: "section", run: go("#skills") },
      { label: "Experience", hint: "section", run: go("#experience") },
      { label: "Projects", hint: "section", run: go("#projects") },
      { label: "Architecture", hint: "section", run: go("#architecture") },
      { label: "Impact", hint: "section", run: go("#impact") },
      { label: "Certifications", hint: "section", run: go("#certifications") },
      { label: "Contact", hint: "section", run: go("#contact") },
      ...projects.map((p) => ({ label: p.title, hint: "project", run: () => router.push(`/projects/${p.slug}`) })),
      { label: "Open resume", hint: "action", run: () => window.open(profile.resume, "_blank") },
      { label: "Send email", hint: "action", run: () => { window.location.href = `mailto:${profile.email}`; } },
      { label: "WhatsApp", hint: "link", run: () => window.open(profile.whatsapp.url, "_blank", "noopener,noreferrer") },
      { label: "GitHub", hint: "link", run: () => window.open(profile.github, "_blank") },
      { label: "LinkedIn", hint: "link", run: () => window.open(profile.linkedin, "_blank") },
    ];
  }, [router]);

  const results = commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase()));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    const onOpen = () => setOpen(true);
    window.addEventListener("open-palette", onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("open-palette", onOpen); };
  }, []);

  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && results[index]) { results[index].run(); close(); }
  }

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center bg-black/50 p-4 pt-[15vh]" onClick={close}>
      <div role="dialog" aria-label="Command palette" className="glass w-full max-w-lg overflow-hidden rounded-xl shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-border px-4">
          <Search size={16} className="text-muted" />
          <input ref={input} value={query} onChange={(e) => { setQuery(e.target.value); setIndex(0); }} onKeyDown={onInputKey}
            placeholder="Type a command or search…" aria-label="Search commands" className="w-full bg-transparent py-3.5 text-sm outline-none" />
        </div>
        <ul className="max-h-80 overflow-y-auto p-2">
          {results.length === 0 && <li className="px-3 py-6 text-center text-sm text-muted">No results</li>}
          {results.map((c, i) => (
            <li key={c.label + c.hint}>
              <button onMouseEnter={() => setIndex(i)} onClick={() => { c.run(); close(); }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${i === index ? "bg-accent/15" : ""}`}>
                <span>{c.label}</span>
                <span className="font-mono text-xs text-muted">{c.hint}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
