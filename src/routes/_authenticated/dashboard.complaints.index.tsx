import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getComplaints } from "@/lib/cficp/investigation.functions";
import { useMemo, useState } from "react";
import { maskValue } from "@/lib/cficp/nlp";

export const Route = createFileRoute("/_authenticated/dashboard/complaints/")({
  head: () => ({ meta: [{ title: "Complaints — CFICP" }] }),
  component: ComplaintsList,
});

function ComplaintsList() {
  const fn = useServerFn(getComplaints);
  const { data, isLoading } = useQuery({ queryKey: ["complaints"], queryFn: () => fn() });
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");

  const cats = useMemo(() => Array.from(new Set((data || []).map((c) => c.fraud_category).filter(Boolean))) as string[], [data]);
  const filtered = (data || []).filter((c) => {
    const t = (c.victim_name || "" + c.district || "" + c.mobile || "").toLowerCase();
    if (q && !t.includes(q.toLowerCase())) return false;
    if (cat && c.fraud_category !== cat) return false;
    return true;
  });

  return (
    <div>
      <h1 className="text-2xl font-extrabold">Complaints</h1>
      <p className="text-sm text-muted-foreground">All registered cases across districts.</p>

      <div className="mt-6 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search victim, district, mobile…"
          className="flex-1 min-w-[220px] rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary">
          <option value="">All categories</option>
          {cats.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      <div className="mt-4 overflow-hidden rounded-xl border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              <th className="px-3 py-2">Victim</th>
              <th className="px-3 py-2">Category</th>
              <th className="px-3 py-2">District</th>
              <th className="px-3 py-2">Mobile</th>
              <th className="px-3 py-2">UPI</th>
              <th className="px-3 py-2">Risk</th>
              <th className="px-3 py-2">Date</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">Loading…</td></tr>}
            {!isLoading && filtered.length === 0 && <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">No complaints found.</td></tr>}
            {filtered.map((c) => (
              <tr key={c.id} className="border-t border-border hover:bg-accent/30">
                <td className="px-3 py-2 font-semibold"><Link to="/dashboard/complaints/$id" params={{ id: c.id }} className="nav-link">{c.victim_name || "—"}</Link></td>
                <td className="px-3 py-2">{c.fraud_category || "—"}</td>
                <td className="px-3 py-2">{c.district || "—"}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.mobile ? maskValue("mobile", c.mobile) : "—"}</td>
                <td className="px-3 py-2 font-mono text-xs">{c.upi_id ? maskValue("upi", c.upi_id) : "—"}</td>
                <td className="px-3 py-2"><RiskBadge score={c.risk_score} /></td>
                <td className="px-3 py-2 text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RiskBadge({ score }: { score: number | null }) {
  if (score == null) return <span className="text-muted-foreground">—</span>;
  const tone = score >= 75 ? "bg-destructive/20 text-destructive" : score >= 50 ? "bg-yellow-500/20 text-yellow-400" : "bg-primary/20 text-primary";
  return <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tone}`}>{score}</span>;
}
