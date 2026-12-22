"use client";

import type { ArchitectureNode } from "@/data/profile";

interface ProjectArchitectureDiagramProps {
  nodes: ArchitectureNode[];
  compact?: boolean;
}

/**
 * Evenly aligned systems-flow schematic matching the portfolio's carbon & tungsten-copper palette.
 * Uses a deterministic CSS grid so rows never leave dangling trailing arrows.
 */
export function ProjectArchitectureDiagram({
  nodes,
  compact = false,
}: ProjectArchitectureDiagramProps) {
  const gridCols =
    nodes.length === 4
      ? "grid-cols-1 sm:grid-cols-2"
      : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

  return (
    <div
      data-overlay-scroll={compact ? "true" : undefined}
      aria-label="System architecture flow"
      className={`rounded-2xl border border-[#d18452]/20 bg-[#0d0b09]/95 ${
        compact ? "max-h-[clamp(185px,25vh,256px)] overflow-y-auto p-3.5" : "p-5"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#d18452]">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-[#e8a87c] shadow-[0_0_8px_rgba(232,168,124,0.85)]"
          />
          <span>System Architecture Flow</span>
        </span>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#948a80]">
          01 → 0{nodes.length}
        </span>
      </div>

      <div className={`grid ${gridCols} gap-2.5`}>
        {nodes.map((node, idx) => (
          <div
            key={node.label}
            className={`group relative flex flex-col justify-between overflow-hidden rounded-lg border border-[#d18452]/22 bg-[#15120f] transition-colors duration-200 hover:border-[#e8a87c]/48 hover:bg-[#191511] ${
              compact ? "px-3 py-2" : "px-3.5 py-2.5"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[9px] tabular-nums text-[#d18452]/85">
                0{idx + 1}
              </span>
              {idx < nodes.length - 1 && (
                <div
                  aria-hidden="true"
                  className="flex flex-1 items-center gap-1.5 pl-2"
                >
                  <div className="relative h-px flex-1 overflow-hidden bg-[#d18452]/20">
                    <span
                      className="arch-signal-pulse absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-[#e8a87c] to-[#f3efe9]"
                      style={{ animationDelay: `${idx * 240}ms` }}
                    />
                  </div>
                  <span className="font-mono text-[10px] text-[#d18452]/65">
                    →
                  </span>
                </div>
              )}
            </div>
            <div className="mt-1">
              <div
                className={`font-display font-bold uppercase tracking-[0.02em] text-[#f3efe9] ${
                  compact ? "text-[11px] leading-tight" : "text-xs leading-tight"
                }`}
              >
                {node.label}
              </div>
              <p
                className={`mt-0.5 font-mono text-[#9b9186] ${
                  compact ? "text-[9px] leading-snug" : "text-[10px] leading-snug"
                }`}
              >
                {node.sublabel}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
