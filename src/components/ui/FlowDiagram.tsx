"use client";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import type { FlowNode } from "@/data/projectDetails";

/** Linear architecture flow. Hover or focus a node to read what it does. */
export function FlowDiagram({ nodes }: { nodes: FlowNode[] }) {
  const [active, setActive] = useState(0);
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        {nodes.map((n, i) => (
          <div key={n.label} className="flex items-center gap-2">
            <button
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              className={`rounded-lg border px-4 py-2.5 font-mono text-xs transition sm:text-sm ${
                active === i ? "border-accent2 bg-accent/15 text-foreground" : "border-border bg-surface text-muted hover:text-foreground"
              }`}
            >
              {n.label}
            </button>
            {i < nodes.length - 1 && <ChevronRight size={16} className="text-muted" aria-hidden />}
          </div>
        ))}
      </div>
      <p className="glass mt-4 rounded-lg p-4 text-sm text-muted" aria-live="polite">
        <span className="font-mono text-accent2">{nodes[active].label}</span>: {nodes[active].desc}
      </p>
    </div>
  );
}
