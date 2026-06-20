import { createFileRoute } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { submitContact } from "@/lib/cficp/contact.functions";
import { Mail, Phone, MapPin, Loader2 } from "lucide-react";
import { Logo } from "@/components/cficp/Logo";
import { toast } from "sonner";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — CFICP" },
      { name: "description", content: "Get help using the cyber fraud reporting system or ask about police deployment and support." },
    ],
  }),
  component: Contact,
});

function Contact() {
  const send = useServerFn(submitContact);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [busy, setBusy] = useState(false);
  const [query, setQuery] = useState("Cyber Cell HQ, New Delhi, India");
  const [embedded, setEmbedded] = useState("Cyber Cell HQ, New Delhi, India");

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusy(true);
    try {
      await send({ data: form });
      toast.success("Message sent. Our team will respond shortly.");
      setForm({ name: "", email: "", subject: "", message: "" });
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to send");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-16 lg:px-8">
      <div className="flex flex-wrap items-center gap-5">
        <Logo className="h-16 w-16" />
        <div>
          <h1 className="text-4xl font-extrabold">Contact <span className="neon-text">CFICP</span></h1>
          <p className="mt-2 text-muted-foreground">Ask for help using the fraud reporting system, or get support for police and cyber cell teams.</p>
        </div>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4">
          <Info icon={Phone} label="Cyber Crime Helpline" value="1930" />
          <Info icon={Mail} label="Operations Email" value="ops@cficp.gov.in" />
          <Info icon={MapPin} label="Headquarters" value="Cyber Cell HQ, New Delhi" />
          <div className="rounded-2xl border border-border bg-background/80 p-5">
            <div className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">Confidentiality</div>
            <p className="mt-3 text-sm leading-6 text-foreground">
              Your report is handled by our investigation team only. Your personal details stay private and are shared with authorised cyber cell staff for case follow-up.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              We do not publish, sell, or reuse your contact information. Use this form for case support, not for immediate emergency response.
            </p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="lg:col-span-2 grid gap-4 rounded-xl border border-border bg-card p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Name" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required maxLength={100} />
            <Field label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required maxLength={255} />
          </div>
          <Field label="Subject" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} maxLength={200} />
          <div>
            <label className="text-sm font-semibold">Message</label>
            <textarea
              required
              maxLength={2000}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              rows={5}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary"
            />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-6 py-3 font-bold text-primary-foreground hover-glow disabled:opacity-60"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            Send Message
          </button>
          <p className="text-sm text-muted-foreground">
            All reports are reviewed by a real team member. We keep your submission confidential and use it only for investigation support.
          </p>
        </form>
      </div>

      {/* Map */}
      <div className="mt-12">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-bold">Find us</h2>
          <form
            onSubmit={(e) => { e.preventDefault(); setEmbedded(query); }}
            className="ml-auto flex w-full max-w-md gap-2"
          >
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search location on Google Maps…"
              className="flex-1 rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary"
            />
            <button className="rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover-glow">Search</button>
          </form>
        </div>
        <div className="overflow-hidden rounded-xl border border-primary/30">
          <iframe
            title="CFICP Map"
            src={`https://www.google.com/maps?q=${encodeURIComponent(embedded)}&output=embed`}
            className="h-[420px] w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
        <p className="mt-3 text-xs uppercase tracking-wide text-muted-foreground">Updated 20-06-2026 · system changes logged since 14-06-2026</p>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5 hover-glow">
      <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-primary" />
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
      </div>
      <div className="mt-2 font-bold">{value}</div>
    </div>
  );
}

function Field({
  label, value, onChange, type = "text", required, maxLength,
}: { label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean; maxLength?: number }) {
  return (
    <div>
      <label className="text-sm font-semibold">{label}</label>
      <input
        type={type}
        required={required}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary"
      />
    </div>
  );
}
