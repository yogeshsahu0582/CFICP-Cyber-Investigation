import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { getComplaintDetail } from "@/lib/cficp/investigation.functions";
import { FraudGraph } from "@/components/cficp/FraudGraph";
import { generateReportPdf } from "@/lib/cficp/pdf";
import { Download, Activity, FileText, Network } from "lucide-react";
import { useState } from "react";
import { maskValue } from "@/lib/cficp/nlp";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/dashboard/complaints/$id")({
  head: () => ({ meta: [{ title: "Case Detail — CFICP" }] }),
  component: Detail,
});

function Detail() {
  const { id } = Route.useParams();
  const fn = useServerFn(getComplaintDetail);
  const { data, isLoading } = useQuery({
    queryKey: ["complaint", id],
    queryFn: () => fn({ data: { id } }),
  });
  const [unmasked, setUnmasked] = useState(false);

  if (isLoading || !data) return <div className="text-muted-foreground">Loading case…</div>;
  const { complaint, entities, correlations, related } = data;

  const nodes = [
    { id: complaint.id, label: complaint.victim_name || "Victim", group: "victim" },
    ...entities.map((e) => ({ id: `e-${e.id}`, label: e.value, group: e.type })),
    ...related.map((r) => ({ id: r.id, label: r.victim_name || "Linked Case", group: "complaint" })),
  ];
  const links = [
    ...entities.map((e) => ({ source: complaint.id, target: `e-${e.id}` })),
    ...correlations.map((c) => ({ source: c.complaint_id_a, target: c.complaint_id_b })),
  ];

  const recs = [
    "Issue freeze request for linked bank account / UPI handle.",
    "Cross-verify mobile and UPI against CCRP / NCRB database.",
    "Notify district cyber cells holding correlated complaints.",
    "Pull telecom CDR for suspect mobile via Section 91 CrPC.",
    "If domain present, file URL takedown with CERT-In.",
  ];

  const onPdf = async () => {
    const { data: u } = await supabase.auth.getUser();
    await supabase.from("audit_events").insert({
      user_id: u.user?.id,
      action: "generate_report",
      target_id: complaint.id,
      metadata: { category: complaint.fraud_category },
    });
    await supabase.from("reports").insert({
      complaint_id: complaint.id,
      generated_by: u.user?.id,
      summary: `Risk ${complaint.risk_score}/100 · ${related.length} linked cases`,
    });
    generateReportPdf({
      complaintId: complaint.id,
      victim: complaint.victim_name || "—",
      category: complaint.fraud_category || "Unknown",
      confidence: complaint.classification_confidence || 0,
      riskScore: complaint.risk_score || 0,
      district: complaint.district,
      createdAt: complaint.created_at,
      text: complaint.complaint_text,
      entities: entities.map((e) => ({ type: e.type, value: e.value })),
      related,
      recommendations: recs,
      officer: u.user?.email || "—",
    });
    toast.success("Investigation report generated.");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold">{complaint.victim_name || "Case"}</h1>
          <p className="text-xs text-muted-foreground font-mono">{complaint.id}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => setUnmasked((v) => !v)} className="rounded-md border border-border px-3 py-2 text-sm hover-glow">
            {unmasked ? "Mask PII" : "Reveal PII"}
          </button>
          <button onClick={onPdf} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover-glow">
            <Download className="h-4 w-4" /> Generate PDF
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Category" value={complaint.fraud_category || "—"} />
        <Stat label="Confidence" value={`${complaint.classification_confidence ?? 0}%`} />
        <Stat label="Risk Score" value={`${complaint.risk_score ?? 0}/100`} tone={(complaint.risk_score ?? 0) >= 75 ? "warn" : "ok"} />
        <Stat label="Linked Cases" value={related.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-1">
          <h3 className="mb-3 flex items-center gap-2 font-bold"><FileText className="h-4 w-4 text-primary" /> Complaint</h3>
          <p className="text-sm whitespace-pre-wrap leading-6 text-foreground/90">{complaint.complaint_text}</p>
          <dl className="mt-5 space-y-1 text-xs">
            <Row k="Mobile" v={complaint.mobile} mask="mobile" unmasked={unmasked} />
            <Row k="Email" v={complaint.email} mask="email" unmasked={unmasked} />
            <Row k="UPI" v={complaint.upi_id} mask="upi" unmasked={unmasked} />
            <Row k="Domain" v={complaint.website} />
            <Row k="Account" v={complaint.account_number} mask="account" unmasked={unmasked} />
            <Row k="Amount" v={complaint.transaction_amount != null ? `₹${complaint.transaction_amount}` : null} />
            <Row k="District" v={complaint.district} />
          </dl>
        </div>

        <div className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
          <h3 className="mb-3 flex items-center gap-2 font-bold"><Network className="h-4 w-4 text-primary" /> Fraud Network</h3>
          <FraudGraph nodes={nodes} links={links} height={420} />
          <div className="mt-3 flex flex-wrap gap-3 text-xs text-muted-foreground">
            {["victim","mobile","email","upi","domain","account","complaint"].map((k) => (
              <span key={k} className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full" style={{ background: `var(--legend-${k},#888)` }} />{k}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 font-bold">Extracted Entities ({entities.length})</h3>
          <ul className="space-y-1 text-sm">
            {entities.map((e) => (
              <li key={e.id} className="flex items-center justify-between rounded border border-border/50 px-2 py-1">
                <span className="font-mono">{unmasked ? e.value : maskValue(e.type, e.value)}</span>
                <span className="rounded bg-secondary px-2 py-0.5 text-xs uppercase">{e.type}</span>
              </li>
            ))}
            {entities.length === 0 && <li className="text-muted-foreground text-sm">No indicators extracted.</li>}
          </ul>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 flex items-center gap-2 font-bold"><Activity className="h-4 w-4 text-primary" /> Linked Cases ({related.length})</h3>
          <ul className="space-y-2 text-sm">
            {related.map((r) => (
              <li key={r.id} className="flex items-center justify-between rounded border border-border/50 p-2">
                <Link to="/dashboard/complaints/$id" params={{ id: r.id }} className="nav-link font-semibold">
                  {r.victim_name || "—"} · {r.fraud_category || "—"}
                </Link>
                <span className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</span>
              </li>
            ))}
            {related.length === 0 && <li className="text-muted-foreground">No correlated cases yet.</li>}
          </ul>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: "warn" | "ok" }) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="text-xs uppercase text-muted-foreground">{label}</div>
      <div className={`mt-1 text-xl font-extrabold ${tone === "warn" ? "text-destructive" : "neon-text"}`}>{value}</div>
    </div>
  );
}

function Row({ k, v, mask, unmasked }: { k: string; v: string | number | null; mask?: "mobile"|"email"|"upi"|"account"; unmasked?: boolean }) {
  if (v == null || v === "") return null;
  const display = mask && !unmasked ? maskValue(mask, String(v)) : String(v);
  return (
    <div className="flex justify-between gap-3 border-b border-border/30 py-1">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-mono text-foreground/90">{display}</dd>
    </div>
  );
}
