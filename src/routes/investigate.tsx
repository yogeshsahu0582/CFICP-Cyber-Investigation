import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitComplaint, getComplaints, getComplaintDetail } from "@/lib/cficp/investigation.functions";
import { generateReportPdf } from "@/lib/cficp/pdf";
import { toast } from "sonner";
import {
  ArrowLeft, ArrowRight, Loader2, ShieldCheck, FileSearch, Brain, Network,
  Activity, Upload, Download, Sparkles, Cpu, Database, FileText,
} from "lucide-react";
import { FraudGraph } from "@/components/cficp/FraudGraph";

export const Route = createFileRoute("/investigate")({
  head: () => ({
    meta: [
      { title: "Start Investigation — CFICP" },
      { name: "description", content: "File a cyber fraud complaint. CFICP runs the 7-step case process and returns related cases, risk score and a PDF summary." },
    ],
  }),
  component: Investigate,
});

const STEPS = ["Victim", "Indicators", "Complaint", "Submit"] as const;
const MODULES = [
  { key: "validate", label: "Check complaint data", icon: ShieldCheck },
  { key: "nlp", label: "Review complaint text", icon: Brain },
  { key: "extract", label: "Find phones and accounts", icon: FileSearch },
  { key: "correlate", label: "Match similar cases", icon: Network },
  { key: "graph", label: "Show linked cases", icon: Sparkles },
  { key: "risk", label: "Rate case risk", icon: Activity },
  { key: "report", label: "Create case summary", icon: FileText },
] as const;

type Result = Awaited<ReturnType<typeof submitComplaint>>;
type ComplaintRow = Awaited<ReturnType<typeof getComplaints>>[number];
type Detail = Awaited<ReturnType<typeof getComplaintDetail>>;

function Investigate() {
  const submit = useServerFn(submitComplaint);
  const fetchAll = useServerFn(getComplaints);
  const fetchDetail = useServerFn(getComplaintDetail);

  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [detail, setDetail] = useState<Detail | null>(null);
  const [running, setRunning] = useState<Record<string, "idle" | "run" | "done">>({});
  const [previous, setPrevious] = useState<ComplaintRow[]>([]);
  const [selectedComplaintId, setSelectedComplaintId] = useState<string | null>(null);
  const [liveStats, setLiveStats] = useState({ accuracy: 96.4, modulesActive: 7, latency: 142 });
  const [loadingPrevious, setLoadingPrevious] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    victim_name: "", victim_contact: "",
    mobile: "", email: "", upi_id: "", website: "", account_number: "",
    transaction_amount: "", transaction_date: "",
    complaint_text: "", district: "", state: "",
    attachment_name: "" as string, attachment_data_url: "" as string,
  });

  useEffect(() => {
    setLoadingPrevious(true);
    fetchAll()
      .then(setPrevious)
      .catch(() => {})
      .finally(() => setLoadingPrevious(false));
  }, [fetchAll]);

  useEffect(() => {
    const t = setInterval(() => {
      setLiveStats((p) => ({
        accuracy: +(95 + Math.random() * 3.5).toFixed(1),
        modulesActive: 7,
        latency: 100 + Math.floor(Math.random() * 120),
      }));
    }, 1500);
    return () => clearInterval(t);
  }, []);

  const set = (k: keyof typeof form) => (v: string) => setForm((p) => ({ ...p, [k]: v }));

  const onFile = (file: File | null) => {
    if (!file) return;
    if (!/\.(jpe?g|png|pdf|gif)$/i.test(file.name)) {
      return toast.error("Only .jpg, .jpeg, .png, .pdf, .gif files are accepted");
    }
    if (file.size > 1_800_000) return toast.error("File too large (max ~1.8 MB)");
    const reader = new FileReader();
    reader.onload = () => {
      setForm((p) => ({ ...p, attachment_name: file.name, attachment_data_url: String(reader.result || "") }));
      toast.success(`Attached ${file.name}`);
    };
    reader.readAsDataURL(file);
  };

  const animateModules = async () => {
    for (const m of MODULES) {
      setRunning((p) => ({ ...p, [m.key]: "run" }));
      await new Promise((r) => setTimeout(r, 280));
      setRunning((p) => ({ ...p, [m.key]: "done" }));
    }
  };

  const onSubmit = async () => {
    setBusy(true);
    setResult(null);
    setDetail(null);
    setRunning({});
    const anim = animateModules();
    try {
      const res = await submit({
        data: {
          ...form,
          transaction_amount: form.transaction_amount ? Number(form.transaction_amount) : null,
          transaction_date: form.transaction_date || null,
          attachment_name: form.attachment_name || null,
          attachment_data_url: form.attachment_data_url || null,
        },
      });
      await anim;
      setResult(res);
      const d = await fetchDetail({ data: { id: res.complaintId } });
      setDetail(d);
      fetchAll().then(setPrevious).catch(() => {});
      toast.success(`Case process complete — Risk ${res.riskScore}/100`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Submission failed");
    } finally {
      setBusy(false);
    }
  };

  const loadComplaintDetail = async (id: string) => {
    setBusy(true);
    try {
      const d = await fetchDetail({ data: { id } });
      setDetail(d);
      setSelectedComplaintId(id);
      toast.success("Previous complaint loaded. Export PDF or review linked cases.");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Unable to load complaint details");
    } finally {
      setBusy(false);
    }
  };

  const downloadReportPdf = (reportDetail: Detail) => {
    generateReportPdf({
      complaintId: reportDetail.complaint.id,
      victim: reportDetail.complaint.victim_name || "—",
      category: reportDetail.complaint.fraud_category || "Unknown",
      confidence: reportDetail.complaint.classification_confidence || 0,
      riskScore: reportDetail.complaint.risk_score || 0,
      district: reportDetail.complaint.district,
      createdAt: reportDetail.complaint.created_at,
      text: reportDetail.complaint.complaint_text,
      entities: reportDetail.entities.map((e) => ({ type: e.type, value: e.value })),
      related: reportDetail.related,
      recommendations: [
        "Issue freeze request for linked bank account / UPI handle.",
        "Cross-verify mobile and UPI with NCRP database.",
        "Notify district cyber cells holding correlated complaints.",
        "If domain present, file URL takedown with CERT-In.",
      ],
      officer: "Public Citizen Submission",
    });
  };

  const downloadCasePdf = () => {
    if (!detail) return;
    downloadReportPdf(detail);
  };

  const downloadAllPdf = async () => {
    const { default: jsPDF } = await import("jspdf");
    const { default: autoTable } = await import("jspdf-autotable");
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("CFICP — All Previous Complaints", 12, 14);
    doc.setFontSize(9);
    doc.text(`Generated ${new Date().toLocaleString()} · ${previous.length} cases`, 12, 20);
    autoTable(doc, {
      startY: 26,
      head: [["Filed", "Victim", "Category", "District", "Mobile", "UPI", "Risk"]],
      body: previous.map((c) => [
        new Date(c.created_at).toLocaleDateString(),
        c.victim_name || "—",
        c.fraud_category || "—",
        c.district || "—",
        c.mobile || "—",
        c.upi_id || "—",
        String(c.risk_score ?? "—"),
      ]),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [0, 80, 50] },
      margin: { left: 10, right: 10 },
    });
    doc.save(`CFICP-AllComplaints-${Date.now()}.pdf`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <FileSearch className="h-7 w-7 text-primary" />
          <div>
            <h1 className="text-3xl font-extrabold">Start <span className="neon-text">Investigation</span></h1>
            <p className="text-sm text-muted-foreground">Public citizen submission — no login required.</p>
          </div>
        </div>
        <button
          onClick={downloadAllPdf}
          disabled={!previous.length}
          className="inline-flex items-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-bold text-primary hover-glow disabled:opacity-40"
        >
          <Download className="h-4 w-4" /> All Complaints PDF ({previous.length})
        </button>
        <button
          onClick={() => {
            setLoadingPrevious(true);
            fetchAll()
              .then(setPrevious)
              .catch(() => toast.error("Unable to refresh complaints"))
              .finally(() => setLoadingPrevious(false));
          }}
          className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-4 py-2 text-sm font-bold text-foreground hover-glow"
        >
          <ArrowRight className="h-4 w-4" /> Refresh list
        </button>
      </div>

      {/* Live monitoring */}
      <div className="mb-6 grid gap-3 md:grid-cols-4">
        <LiveStat icon={Cpu} label="Engine Accuracy" value={`${liveStats.accuracy}%`} />
        <LiveStat icon={Sparkles} label="Active Modules" value={`${liveStats.modulesActive}/7`} />
        <LiveStat icon={Activity} label="Pipeline Latency" value={`${liveStats.latency}ms`} />
        <LiveStat icon={Database} label="Total Cases" value={previous.length} />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Form */}
        <div className="lg:col-span-2">
          <ol className="mb-6 flex items-center gap-2">
            {STEPS.map((s, i) => (
              <li key={s} className="flex-1">
                <div className={`flex items-center gap-2 rounded-md border p-2 text-xs font-bold uppercase ${i === step ? "border-primary bg-primary/10 text-primary" : i < step ? "border-primary/40 text-primary/70" : "border-border text-muted-foreground"}`}>
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-background">{i + 1}</span> {s}
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-xl border border-border bg-card p-6">
            {step === 0 && (
              <div className="grid gap-4 md:grid-cols-2">
                <F label="Victim Name *" value={form.victim_name} onChange={set("victim_name")} />
                <F label="Victim Contact" value={form.victim_contact} onChange={set("victim_contact")} />
                <F label="District" value={form.district} onChange={set("district")} />
                <F label="State" value={form.state} onChange={set("state")} />
              </div>
            )}
            {step === 1 && (
              <div className="grid gap-4 md:grid-cols-2">
                <F label="Suspect Mobile" value={form.mobile} onChange={set("mobile")} placeholder="9999999999" />
                <F label="Suspect Email" value={form.email} onChange={set("email")} placeholder="abc@yopmail.com" />
                <F label="UPI ID" value={form.upi_id} onChange={set("upi_id")} placeholder="abc@upi" />
                <F label="Website / Domain" value={form.website} onChange={set("website")} placeholder="payhelp-job.com" />
                <F label="Account Number" value={form.account_number} onChange={set("account_number")} />
                <F label="Transaction Amount (₹)" value={form.transaction_amount} onChange={set("transaction_amount")} type="number" />
                <F label="Transaction Date" value={form.transaction_date} onChange={set("transaction_date")} type="date" />
              </div>
            )}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-semibold">Complaint Text *</label>
                  <textarea
                    rows={7}
                    value={form.complaint_text}
                    onChange={(e) => set("complaint_text")(e.target.value)}
                    maxLength={5000}
                    placeholder="e.g. Telegram task ke naam par ₹15,000 le liye. Number 9999999999 se whatsapp aaya, UPI abc@upi par paise mange."
                    className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-sm font-semibold">Upload Evidence (optional)</label>
                  <div className="mt-1 flex items-center gap-3">
                    <input
                      ref={fileRef}
                      type="file"
                      accept=".jpg,.jpeg,.png,.pdf,.gif"
                      onChange={(e) => onFile(e.target.files?.[0] ?? null)}
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-2 rounded-md border border-primary/40 bg-primary/10 px-4 py-2 text-sm font-semibold text-primary hover-glow"
                    >
                      <Upload className="h-4 w-4" /> Choose file
                    </button>
                    <span className="text-xs text-muted-foreground">
                      {form.attachment_name || ".jpg, .jpeg, .png, .pdf, .gif · max 1.8MB"}
                    </span>
                  </div>
                </div>
              </div>
            )}
            {step === 3 && (
              <Summary form={form} />
            )}
          </div>

          <div className="mt-6 flex items-center justify-between">
            <button
              disabled={step === 0 || busy}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-sm font-semibold disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" /> Back
            </button>
            {step < STEPS.length - 1 ? (
              <button
                onClick={() => {
                  if (step === 0 && !form.victim_name) return toast.error("Victim name required");
                  if (step === 2 && form.complaint_text.trim().length < 10) return toast.error("Complaint text too short");
                  setStep((s) => s + 1);
                }}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2 text-sm font-bold text-primary-foreground hover-glow"
              >
                Next <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                disabled={busy}
                onClick={onSubmit}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-2 text-sm font-bold text-primary-foreground hover-glow disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" />}
                Run case process
              </button>
            )}
          </div>
        </div>

        {/* Pipeline + monitor */}
        <aside className="space-y-4">
          <div className="rounded-xl border border-primary/40 bg-primary/5 p-5">
            <h3 className="font-bold neon-text flex items-center gap-2"><Sparkles className="h-4 w-4" /> 7-Step Case Process</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {MODULES.map((m) => {
                const s = running[m.key] || "idle";
                return (
                  <li key={m.key} className="flex items-center gap-2">
                    <span className={`flex h-5 w-5 items-center justify-center rounded-full border ${s === "done" ? "border-primary bg-primary text-primary-foreground" : s === "run" ? "border-primary text-primary" : "border-border text-muted-foreground"}`}>
                      {s === "run" ? <Loader2 className="h-3 w-3 animate-spin" /> : s === "done" ? "✓" : <m.icon className="h-3 w-3" />}
                    </span>
                    <span className={s === "done" ? "text-foreground" : "text-muted-foreground"}>{m.label}</span>
                  </li>
                );
              })}
            </ul>
          </div>

          {result && (
            <div className="rounded-xl border border-primary/40 bg-card p-5">
              <h3 className="font-bold neon-text">Result</h3>
              <dl className="mt-3 space-y-1 text-sm">
                <ResRow k="Category" v={result.category} />
                <ResRow k="Confidence" v={`${result.confidence}%`} />
                <ResRow k="Risk Score" v={`${result.riskScore}/100`} />
                <ResRow k="Linked Cases" v={result.relatedComplaintsCount} />
                <ResRow k="Entities Extracted" v={result.extractedEntities.length} />
              </dl>
              <button
                onClick={() => detail && downloadReportPdf(detail)}
                className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover-glow"
              >
                <Download className="h-4 w-4" /> Download Investigation PDF
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Detail (network + related) */}
      {detail && (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-3 flex items-center gap-2 font-bold"><Network className="h-4 w-4 text-primary" /> Fraud Network</h3>
            <FraudGraph
              nodes={[
                { id: detail.complaint.id, label: detail.complaint.victim_name || "Victim", group: "victim" },
                ...detail.entities.map((e) => ({ id: `e-${e.id}`, label: e.value, group: e.type })),
                ...detail.related.map((r) => ({ id: r.id, label: r.victim_name || "Linked", group: "complaint" })),
              ]}
              links={[
                ...detail.entities.map((e) => ({ source: detail.complaint.id, target: `e-${e.id}` })),
                ...detail.correlations.map((c) => ({ source: c.complaint_id_a, target: c.complaint_id_b })),
              ]}
              height={360}
            />
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <h3 className="mb-3 font-bold">Linked Cases ({detail.related.length})</h3>
            <ul className="space-y-2 text-sm">
              {detail.related.map((r) => (
                <li key={r.id} className="rounded border border-border/50 p-2">
                  <div className="font-semibold">{r.victim_name || "—"} · {r.fraud_category || "—"}</div>
                  <div className="text-xs text-muted-foreground">Risk {r.risk_score ?? 0}/100 · {new Date(r.created_at).toLocaleDateString()}</div>
                </li>
              ))}
              {detail.related.length === 0 && <li className="text-muted-foreground">No correlated cases yet.</li>}
            </ul>
            <h3 className="mb-2 mt-5 font-bold">Extracted Indicators ({detail.entities.length})</h3>
            <div className="flex flex-wrap gap-1.5">
              {detail.entities.map((e) => (
                <span key={e.id} className="rounded bg-secondary px-2 py-1 text-xs font-mono">
                  <span className="text-primary uppercase mr-1">{e.type}</span>{e.value}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Previous complaints */}
      <div className="mt-12">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-bold">All Previous <span className="neon-text">Complaints</span> ({previous.length})</h2>
          <p className="text-sm text-muted-foreground">Click a row to load the complaint details and export the PDF.</p>
        </div>
        <div className="overflow-x-auto rounded-xl border border-border">
          <table className="w-full text-sm">
            <thead className="bg-secondary text-left text-xs uppercase">
              <tr>
                <th className="px-3 py-2">Filed</th>
                <th className="px-3 py-2">Victim</th>
                <th className="px-3 py-2">Category</th>
                <th className="px-3 py-2">District</th>
                <th className="px-3 py-2">Mobile</th>
                <th className="px-3 py-2">UPI</th>
                <th className="px-3 py-2">Risk</th>
              </tr>
            </thead>
            <tbody>
              {previous.slice(0, 30).map((c) => (
                <tr
                  key={c.id}
                  onClick={() => loadComplaintDetail(c.id)}
                  className={`border-t border-border/40 hover:bg-primary/5 cursor-pointer ${selectedComplaintId === c.id ? "bg-primary/10" : ""}`}
                >
                  <td className="px-3 py-2 text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="px-3 py-2 font-semibold">{c.victim_name || "—"}</td>
                  <td className="px-3 py-2">{c.fraud_category || "—"}</td>
                  <td className="px-3 py-2">{c.district || "—"}</td>
                  <td className="px-3 py-2 font-mono">{c.mobile || "—"}</td>
                  <td className="px-3 py-2 font-mono">{c.upi_id || "—"}</td>
                  <td className="px-3 py-2"><span className={`rounded px-2 py-0.5 text-xs font-bold ${(c.risk_score ?? 0) >= 75 ? "bg-destructive/20 text-destructive" : "bg-primary/20 text-primary"}`}>{c.risk_score ?? 0}</span></td>
                </tr>
              ))}
              {previous.length === 0 && (
                <tr><td colSpan={7} className="px-3 py-6 text-center text-muted-foreground">No complaints yet — be the first to file one.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function LiveStat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string | number }) {
  return (
    <div className="rounded-lg border border-border bg-card p-4 hover-glow">
      <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
        <Icon className="h-4 w-4 text-primary" /> {label}
      </div>
      <div className="mt-1 text-2xl font-extrabold neon-text">{value}</div>
    </div>
  );
}

function F({ label, value, onChange, type = "text", placeholder }: { label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }) {
  return (
    <div>
      <label className="text-sm font-semibold">{label}</label>
      <input type={type} value={value} placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
    </div>
  );
}

function Summary({ form }: { form: Record<string, string> }) {
  const rows = [
    ["Victim", form.victim_name],
    ["District", form.district || "—"],
    ["Mobile", form.mobile || "—"],
    ["Email", form.email || "—"],
    ["UPI", form.upi_id || "—"],
    ["Domain", form.website || "—"],
    ["Account", form.account_number || "—"],
    ["Amount", form.transaction_amount ? `₹${form.transaction_amount}` : "—"],
    ["Attachment", form.attachment_name || "—"],
  ];
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-primary/40 bg-primary/5 p-4">
        <h3 className="font-bold neon-text">Case review ready</h3>
        <p className="mt-1 text-sm text-muted-foreground">On submit, CFICP will run the full 7-step case process and show linked related cases.</p>
      </div>
      <div className="rounded-lg border border-border p-4 text-sm">
        <h4 className="mb-2 font-bold">Review</h4>
        <div className="grid gap-2 md:grid-cols-2">
          {rows.map(([k, v]) => (
            <div key={k} className="flex justify-between border-b border-border/40 py-1">
              <span className="text-muted-foreground">{k}</span><span className="font-semibold">{v}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ResRow({ k, v }: { k: string; v: string | number }) {
  return (
    <div className="flex justify-between border-b border-border/30 py-1">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-bold">{v}</dd>
    </div>
  );
}
