"use client";
import { useEffect, useState } from "react";

const api = process.env.NEXT_PUBLIC_API_URL;

/** Counts a visit via the Spring Boot backend. Renders nothing when the backend isn't configured. */
export function VisitorCount() {
  const [n, setN] = useState<number | null>(null);

  useEffect(() => {
    if (!api) return;
    const key = "visited";
    const counted = sessionStorage.getItem(key) === "1";
    fetch(`${api}/api/stats${counted ? "" : "/visit"}`, { method: counted ? "GET" : "POST" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => { if (d) { setN(d.visits); sessionStorage.setItem(key, "1"); } })
      .catch(() => {});
  }, []);

  if (n === null) return null;
  return <span> · {n.toLocaleString()} visits</span>;
}
