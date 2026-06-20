"use client";
import { useEffect, useRef, useState } from "react";

type Node = { id: string; label: string; group: string; color?: string };
type Link = { source: string; target: string };

const COLORS: Record<string, string> = {
  complaint: "#00E676",
  victim: "#7CF6B5",
  mobile: "#F59E0B",
  email: "#3B82F6",
  upi: "#A855F7",
  domain: "#EF4444",
  account: "#06B6D4",
};

export function FraudGraph({ nodes, links, height = 480 }: { nodes: Node[]; links: Link[]; height?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [Component, setComponent] = useState<React.ComponentType<Record<string, unknown>> | null>(null);
  const [width, setWidth] = useState(800);

  useEffect(() => {
    let mounted = true;
    import("react-force-graph-2d").then((mod) => {
      if (mounted) setComponent(() => mod.default as React.ComponentType<Record<string, unknown>>);
    });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!ref.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setWidth(e.contentRect.width);
    });
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);

  const coloredNodes = nodes.map((n) => ({ ...n, color: n.color || COLORS[n.group] || "#888" }));

  return (
    <div ref={ref} className="rounded-lg border border-border bg-background/40">
      {Component ? (
        <Component
          graphData={{ nodes: coloredNodes, links }}
          width={width}
          height={height}
          nodeLabel={(n: Node) => `${n.group}: ${n.label}`}
          nodeRelSize={5}
          linkColor={() => "rgba(0,230,118,0.35)"}
          backgroundColor="rgba(0,0,0,0)"
          nodeCanvasObjectMode={() => "after"}
          nodeCanvasObject={(node: Node & { x: number; y: number }, ctx: CanvasRenderingContext2D) => {
            ctx.fillStyle = "#e5fff0";
            ctx.font = "10px Calibri, sans-serif";
            ctx.fillText(node.label.length > 16 ? node.label.slice(0, 14) + "…" : node.label, (node.x ?? 0) + 8, (node.y ?? 0) + 3);
          }}
        />
      ) : (
        <div className="flex items-center justify-center text-sm text-muted-foreground" style={{ height }}>
          Loading graph…
        </div>
      )}
    </div>
  );
}
