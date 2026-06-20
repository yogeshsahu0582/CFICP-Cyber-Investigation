import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FraudGraph } from "@/components/cficp/FraudGraph";

export const getNetwork = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: complaints } = await context.supabase
      .from("complaints").select("id, victim_name").order("created_at", { ascending: false }).limit(150);
    const ids = (complaints || []).map((c) => c.id);
    if (ids.length === 0) return { nodes: [], links: [] };
    const { data: entities } = await context.supabase
      .from("entities").select("id, complaint_id, type, value, normalized_value").in("complaint_id", ids);

    // Build entity index by normalized_value+type
    const eMap = new Map<string, { id: string; type: string; value: string }>();
    for (const e of entities || []) {
      const key = `${e.type}:${e.normalized_value}`;
      if (!eMap.has(key)) eMap.set(key, { id: key, type: e.type, value: e.value });
    }

    const nodes = [
      ...(complaints || []).map((c) => ({ id: c.id, label: c.victim_name || "Case", group: "complaint" })),
      ...Array.from(eMap.values()).map((e) => ({ id: e.id, label: e.value, group: e.type })),
    ];
    const links = (entities || []).map((e) => ({ source: e.complaint_id, target: `${e.type}:${e.normalized_value}` }));
    return { nodes, links };
  });

export const Route = createFileRoute("/_authenticated/dashboard/network")({
  head: () => ({ meta: [{ title: "Fraud Network — CFICP" }] }),
  component: NetworkPage,
});

function NetworkPage() {
  const fn = useServerFn(getNetwork);
  const { data, isLoading } = useQuery({ queryKey: ["network"], queryFn: () => fn() });

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Global Fraud Network</h1>
      <p className="text-sm text-muted-foreground">All victims, complaints and shared indicators across the grid.</p>
      <div className="mt-6">
        {isLoading ? <div className="text-sm text-muted-foreground">Loading graph…</div> :
          <FraudGraph nodes={data?.nodes || []} links={data?.links || []} height={620} />}
      </div>
    </div>
  );
}
