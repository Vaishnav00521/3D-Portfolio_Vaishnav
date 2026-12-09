"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// A small, simplified model of the Supply Chain Control Tower architecture (see the diagram above it):
// React client -> Spring Boot API (RestControllers) -> Services -> MySQL, with the Flowable engine ("the Brain")
// approving orders. Click a layer to take it down and watch requests fail, degrade and recover.
// It is an illustration, not live telemetry.

type Id = "client" | "api" | "flow" | "svc" | "db";
type Kind = "read" | "order" | "approve";

const NODES: Record<Id, { x: number; y: number; name: string; sub: string }> = {
  client: { x: 90, y: 215, name: "React client", sub: "fetch() calls" },
  api: { x: 290, y: 215, name: "RestControllers", sub: "API layer" },
  flow: { x: 405, y: 75, name: "Flowable engine", sub: "the Brain" },
  svc: { x: 520, y: 215, name: "Services", sub: "stock + alerts" },
  db: { x: 750, y: 215, name: "MySQL", sub: "orders, inventory, fleet" },
};
const LINKS: [Id, Id][] = [["client", "api"], ["api", "svc"], ["svc", "db"], ["api", "flow"], ["flow", "svc"]];
const ROUTES: Record<Kind, Id[]> = { read: ["client", "api", "svc", "db"], order: ["client", "api", "svc", "db"], approve: ["svc", "flow"] };
const OFFSET: Record<Kind, number> = { read: -7, order: 7, approve: 0 };
const SPEED = 240;        // SVG units per second
const BOUNCE = 16;        // how far before a down layer a request turns back

type Pk = { id: number; kind: Kind; s: number; dir: 1 | -1; failed: boolean; drain: boolean; turned: boolean; done: boolean };
type View = { id: number; x: number; y: number; kind: Kind; failed: boolean };
type Stats = { served: number; failed: number; pending: number; approved: number };

function geometry(route: Id[]) {
  const pts = route.map((id) => NODES[id]);
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  return { pts, cum, L: cum[cum.length - 1] };
}
const GEO: Record<Kind, ReturnType<typeof geometry>> = { read: geometry(ROUTES.read), order: geometry(ROUTES.order), approve: geometry(ROUTES.approve) };

function pointAt(kind: Kind, s: number) {
  const g = GEO[kind];
  let i = 1;
  while (i < g.cum.length - 1 && s > g.cum[i]) i++;
  const t = Math.min(1, Math.max(0, (s - g.cum[i - 1]) / (g.cum[i] - g.cum[i - 1])));
  const a = g.pts[i - 1], b = g.pts[i];
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + OFFSET[kind] };
}

function describe(down: Set<Id>): string {
  if (!down.size) return "All layers are up. Reads and orders flow through the API, Services and MySQL, and the Flowable engine approves each new order.";
  if (down.has("api")) return "The API layer is down, so the React client cannot reach anything: every request fails at the first hop.";
  const out: string[] = [];
  if (down.has("svc")) out.push("Services are down: the API has nothing to call, so reads and orders both fail, and no order can be approved.");
  else if (down.has("db")) out.push("MySQL is down: Services cannot read or store anything, so reads and orders both fail.");
  if (down.has("flow")) out.push(down.has("svc") || down.has("db")
    ? "The Flowable engine is down too."
    : "The Flowable engine is down: reads still work and new orders are still accepted, but they wait for approval. Bring it back and the queue drains by itself.");
  return out.join(" ");
}

export function SupplyChainPlayground() {
  const [down, setDown] = useState<Set<Id>>(new Set());
  const [stats, setStats] = useState<Stats>({ served: 0, failed: 0, pending: 0, approved: 0 });
  const [view, setView] = useState<View[]>([]);
  const [running, setRunning] = useState(true);
  const [visible, setVisible] = useState(false);
  const [reduced, setReduced] = useState(false);

  const wrap = useRef<HTMLDivElement>(null);
  const downRef = useRef<Set<Id>>(new Set());
  const statsRef = useRef<Stats>({ served: 0, failed: 0, pending: 0, approved: 0 });
  const packets = useRef<Pk[]>([]);
  const nextId = useRef(1);
  const mix = useRef(0);

  const bump = useCallback((patch: Partial<Stats>) => {
    const s = statsRef.current;
    statsRef.current = { served: s.served + (patch.served ?? 0), failed: s.failed + (patch.failed ?? 0), pending: Math.max(0, s.pending + (patch.pending ?? 0)), approved: s.approved + (patch.approved ?? 0) };
    setStats(statsRef.current);
  }, []);
  const spawn = useCallback((kind: Kind, drain = false) => {
    if (packets.current.length > 14) return;
    packets.current.push({ id: nextId.current++, kind, s: 0, dir: 1, failed: false, drain, turned: false, done: false });
  }, []);

  // Visible on screen? Only then does the simulation run.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = calm ? setTimeout(() => setReduced(true), 0) : 0;
    if (typeof IntersectionObserver === "undefined") { const v = setTimeout(() => setVisible(true), 0); return () => { clearTimeout(v); clearTimeout(t); }; }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(t); };
  }, []);

  const active = running && visible && !reduced;
  useEffect(() => {
    if (!active) return;
    let raf = 0, last = performance.now(), spawnT = 0.6, drainT = 0;
    const kinds: Kind[] = ["read", "order", "read", "read", "order"];

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const d = downRef.current;

      spawnT += dt;
      if (spawnT > 0.9) { spawnT = 0; spawn(kinds[mix.current++ % kinds.length]); }
      drainT += dt;
      if (statsRef.current.pending > 0 && !d.has("flow") && !d.has("svc") && !d.has("db") && drainT > 0.6) {
        drainT = 0;
        if (packets.current.filter((p) => p.drain).length < statsRef.current.pending) spawn("approve", true);
      }

      for (const p of packets.current) {
        const g = GEO[p.kind];
        const prev = p.s;
        p.s += p.dir * SPEED * dt;
        if (p.dir === 1) {
          for (let k = 1; k < g.cum.length; k++) {
            if (prev < g.cum[k] && p.s >= g.cum[k] && d.has(ROUTES[p.kind][k])) {
              p.s = g.cum[k] - BOUNCE; p.failed = true; p.dir = -1; p.turned = true;
              if (p.kind === "approve" && !p.drain) bump({ pending: 1 });
              break;
            }
          }
          if (!p.turned && p.s >= g.L) {
            p.s = g.L; p.dir = -1; p.turned = true;
            if (p.kind === "approve") bump(p.drain ? { pending: -1, approved: 1 } : { approved: 1 });
            if (p.kind === "order") spawn("approve");
          }
        } else if (p.s <= 0) {
          p.s = 0;
          if (p.kind !== "approve") bump(p.failed ? { failed: 1 } : { served: 1 });
          p.done = true;
        }
      }
      packets.current = packets.current.filter((p) => !p.done);
      setView(packets.current.map((p) => ({ id: p.id, kind: p.kind, failed: p.failed, ...pointAt(p.kind, Math.max(0, p.s)) })));
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [active, bump, spawn]);

  const toggle = (id: Id) => {
    if (id === "client") return;
    const n = new Set(downRef.current);
    if (n.has(id)) n.delete(id); else n.add(id);
    downRef.current = n;
    setDown(n);
    // Without animation, the queue just clears when everything needed is back.
    if (reduced && !n.has("flow") && !n.has("svc") && !n.has("db") && statsRef.current.pending > 0) bump({ approved: statsRef.current.pending, pending: -statsRef.current.pending });
  };
  const restore = () => {
    downRef.current = new Set();
    setDown(new Set());
    if (reduced && statsRef.current.pending > 0) bump({ approved: statsRef.current.pending, pending: -statsRef.current.pending });
  };

  const send = (kind: "read" | "order") => {
    if (!reduced) { spawn(kind); return; }
    // Reduced motion: no animation, so resolve the request straight away.
    const d = downRef.current;
    const blocked = ROUTES[kind].slice(1).some((id) => d.has(id));
    if (blocked) { bump({ failed: 1 }); return; }
    bump({ served: 1 });
    if (kind === "order") bump(d.has("flow") ? { pending: 1 } : { approved: 1 });
  };

  return (
    <div className="pg" ref={wrap}>
      <div className="pg__bar">
        <dl className="pg__stats">
          <div><dt>Served</dt><dd>{stats.served}</dd></div>
          <div><dt>Failed</dt><dd className={stats.failed ? "is-bad" : ""}>{stats.failed}</dd></div>
          <div><dt>Awaiting approval</dt><dd className={stats.pending ? "is-warn" : ""}>{stats.pending}</dd></div>
          <div><dt>Approved</dt><dd>{stats.approved}</dd></div>
        </dl>
        <div className="pg__btns">
          <button type="button" className="pg__btn" onClick={() => send("read")}>Send read</button>
          <button type="button" className="pg__btn" onClick={() => send("order")}>Send order</button>
          {!reduced && <button type="button" className="pg__btn" aria-pressed={!running} onClick={() => setRunning((r) => !r)}>{running ? "Pause traffic" : "Resume traffic"}</button>}
          <button type="button" className="pg__btn pg__btn--go" onClick={restore} disabled={!down.size}>Restore all</button>
        </div>
      </div>

      <div className="pg__scroll">
        <svg className="pg__svg" viewBox="0 0 900 300" role="group" aria-label="Interactive model of the Supply Chain architecture. Each layer is a button: activate it to take that layer down or bring it back.">
          {LINKS.map(([a, b]) => {
            const bad = down.has(a) || down.has(b);
            return <line key={a + b} x1={NODES[a].x} y1={NODES[a].y} x2={NODES[b].x} y2={NODES[b].y} className={`pg__link ${bad ? "is-down" : ""}`} />;
          })}
          {view.map((p) => (
            <circle key={p.id} cx={p.x} cy={p.y} r={p.kind === "approve" ? 5 : 6} className={`pg__pk pg__pk--${p.failed ? "fail" : p.kind}`} />
          ))}
          {(Object.keys(NODES) as Id[]).map((id) => {
            const n = NODES[id], isDown = down.has(id), live = id !== "client";
            const props = live ? { role: "button", tabIndex: 0, "aria-pressed": isDown, "aria-label": `${n.name}: ${isDown ? "down. Activate to bring it back" : "up. Activate to take it down"}`, onClick: () => toggle(id), onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggle(id); } } } : {};
            return (
              <g key={id} className={`pg__node ${live ? "is-live" : ""} ${isDown ? "is-down" : ""}`} transform={`translate(${n.x - 75} ${n.y - 28})`} {...props}>
                <rect width="150" height="56" rx="6" />
                <text x="75" y="24" className="pg__name">{n.name}</text>
                <text x="75" y="42" className="pg__sub">{n.sub}</text>
                {isDown && <text x="75" y="-8" className="pg__tag">DOWN</text>}
              </g>
            );
          })}
        </svg>
      </div>

      <p className="pg__status" aria-live="polite">{describe(down)}</p>
      <p className="pg__note">A simplified model of the architecture above, for illustration (not live telemetry). {reduced ? "Use the buttons to send requests." : "Click a layer to take it down."}</p>
    </div>
  );
}
