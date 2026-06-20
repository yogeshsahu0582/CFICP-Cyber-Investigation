import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { getDashboardStats } from "@/lib/cficp/investigation.functions";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Activity, AlertTriangle, Network, ShieldAlert } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard/")({
  head: () => ({ meta: [{ title: "Dashboard — CFICP" }] }),
  component: DashboardOverview,
});

function DashboardOverview() {
  const fetchStats = useServerFn(getDashboardStats);
  const { data, isLoading, refetch } = useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => fetchStats(),
  });

  const [alerts, setAlerts] = useState<{ id: string; created_at: string; victim_name: string | null; risk_score: number | null; fraud_category: string | null }[]>([]);
  useEffect(() => {
    const ch = supabase
      .channel("complaints-alerts")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "complaints" }, (payload) => {
        const c = payload.new as { id: string; created_at: string; victim_name: string | null; risk_score: number | null; fraud_category: string | null };
        setAlerts((prev) => [c, ...prev].slice(0, 8));
        if ((c.risk_score ?? 0) >= 75) toast.warning(`High-risk complaint detected: ${c.fraud_category}`);
        refetch();
      })
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "complaints" }, () => refetch())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, [refetch]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold">Case Overview</h1>

      <div className="grid gap-4 md:grid-cols-4">
        <KPI icon={Activity} label="Total Complaints" value={data?.total ?? 0} loading={isLoading} />
        <KPI icon={ShieldAlert} label="High Risk (≥75)" value={data?.highRisk ?? 0} loading={isLoading} tone="warn" />
        <KPI icon={Network} label="Correlations" value={data?.networks ?? 0} loading={isLoading} />
        <KPI icon={AlertTriangle} label="Live Alerts" value={alerts.length} loading={false} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Top Fraud Categories">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data?.categories || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.02 160)" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} stroke="#888" />
                <YAxis allowDecimals={false} stroke="#888" />
                <Tooltip contentStyle={{ background: "oklch(0.18 0.015 160)", border: "1px solid oklch(0.78 0.22 150 / 0.5)" }} />
                <Bar dataKey="count" fill="oklch(0.78 0.22 150)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="14-Day Complaint Trend">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data?.trend || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.3 0.02 160)" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="#888" />
                <YAxis allowDecimals={false} stroke="#888" />
                <Tooltip contentStyle={{ background: "oklch(0.18 0.015 160)", border: "1px solid oklch(0.78 0.22 150 / 0.5)" }} />
                <Line type="monotone" dataKey="count" stroke="oklch(0.78 0.22 150)" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="District Heatmap (Top 10)">
          <ul className="space-y-2">
            {(data?.districts || []).map((d) => {
              const max = (data?.districts[0]?.count || 1);
              const pct = Math.round((d.count / max) * 100);
              return (
                <li key={d.name} className="">
                  <div className="flex justify-between text-sm"><span>{d.name}</span><span className="font-mono text-muted-foreground">{d.count}</span></div>
                  <div className="mt-1 h-2 overflow-hidden rounded bg-secondary"><div className="h-full bg-primary" style={{ width: `${pct}%` }} /></div>
                </li>
              );
            })}
            {(!data?.districts || data.districts.length === 0) && <p className="text-sm text-muted-foreground">No district data yet. Submit complaints with district to populate.</p>}
          </ul>
        </Card>

        <Card title="Live Alert Feed">
          {alerts.length === 0 ? (
            <p className="text-sm text-muted-foreground">Waiting for incoming complaints…</p>
          ) : (
            <ul className="space-y-2">
              {alerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between rounded border border-border p-2 text-sm">
                  <Link to="/dashboard/complaints/$id" params={{ id: a.id }} className="font-semibold nav-link">
                    {a.victim_name || "Anonymous"} · {a.fraud_category || "—"}
                  </Link>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${(a.risk_score ?? 0) >= 75 ? "bg-destructive/20 text-destructive" : "bg-primary/20 text-primary"}`}>
                    {a.risk_score ?? "?"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function KPI({ icon: Icon, label, value, loading, tone }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number; loading?: boolean; tone?: "warn" }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5 hover-glow">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
        <Icon className={`h-4 w-4 ${tone === "warn" ? "text-destructive" : "text-primary"}`} /> {label}
      </div>
      <div className={`mt-3 text-3xl font-extrabold ${tone === "warn" ? "text-destructive" : "neon-text"}`}>{loading ? "…" : value.toLocaleString()}</div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <h3 className="mb-4 font-bold">{title}</h3>
      {children}
    </div>
  );
}
