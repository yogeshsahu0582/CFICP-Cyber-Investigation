import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { FileText } from "lucide-react";

export const listReports = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data, error } = await context.supabase
      .from("reports")
      .select("id, complaint_id, summary, generated_at")
      .order("generated_at", { ascending: false })
      .limit(100);
    if (error) throw new Error(error.message);
    return data;
  });

export const Route = createFileRoute("/_authenticated/dashboard/reports")({
  head: () => ({ meta: [{ title: "Reports — CFICP" }] }),
  component: ReportsPage,
});

function ReportsPage() {
  const fn = useServerFn(listReports);
  const { data, isLoading } = useQuery({ queryKey: ["reports"], queryFn: () => fn() });
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Generated Reports</h1>
      <div className="mt-6 overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr><th className="px-3 py-2">Case</th><th className="px-3 py-2">Summary</th><th className="px-3 py-2">Generated</th></tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={3} className="px-3 py-6 text-center text-muted-foreground">Loading…</td></tr>}
            {!isLoading && (data || []).length === 0 && (
              <tr><td colSpan={3} className="px-3 py-6 text-center text-muted-foreground">No reports yet. Open a case and click "Generate PDF".</td></tr>
            )}
            {(data || []).map((r) => (
              <tr key={r.id} className="border-t border-border hover:bg-accent/30">
                <td className="px-3 py-2"><Link to="/dashboard/complaints/$id" params={{ id: r.complaint_id }} className="nav-link inline-flex items-center gap-2 font-semibold"><FileText className="h-4 w-4 text-primary" />{r.complaint_id.slice(0, 8)}</Link></td>
                <td className="px-3 py-2">{r.summary || "—"}</td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{new Date(r.generated_at).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
