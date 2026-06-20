import { createFileRoute } from "@tanstack/react-router";
import { Database, Brain, Search, Network, Map, Globe, FileText, Bell } from "lucide-react";

export const Route = createFileRoute("/modules")({
  head: () => ({
    meta: [
      { title: "Modules — CFICP" },
      { name: "description", content: "Eight easy tools to help police report fraud, match cases and make a short investigator note." },
    ],
  }),
  component: Modules,
});

const M = [
  { icon: Database, title: "Complaint Management", desc: "Enter complaint details and keep the case record in one place." },
  { icon: Brain, title: "Fraud Type Checker", desc: "Shows what kind of fraud is reported so cases are easier to compare." },
  { icon: Search, title: "Find Phones and Links", desc: "Find phone numbers, emails, UPIs, domains and account details in the complaint." },
  { icon: Network, title: "Case Linker", desc: "Match reports that share phones, emails or websites across districts." },
  { icon: Map, title: "District Map", desc: "Shows which districts have related fraud cases." },
  { icon: Globe, title: "Police Sharing", desc: "Helps authorised teams share case information safely." },
  { icon: FileText, title: "Report Maker", desc: "Creates a short investigator report that is easy to read." },
  { icon: Bell, title: "New Case Alerts", desc: "Notifies officers when a new risky complaint appears." },
];

function Modules() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
      <h1 className="text-4xl font-extrabold">Dynamic <span className="neon-text">Modules</span></h1>
      <p className="mt-3 text-muted-foreground">Eight simple tools to help police report fraud, link cases, and make a clear case note.</p>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {M.map((m, i) => (
          <div key={m.title} className="rounded-xl border border-border bg-card p-6 hover-glow">
            <div className="mb-4 flex items-center justify-between">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-primary">
                <m.icon className="h-6 w-6" />
              </div>
              <span className="text-xs font-mono text-muted-foreground">M{String(i + 1).padStart(2, "0")}</span>
            </div>
            <h3 className="font-bold">{m.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{m.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
