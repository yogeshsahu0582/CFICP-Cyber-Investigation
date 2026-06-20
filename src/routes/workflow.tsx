import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/workflow")({
  head: () => ({
    meta: [
      { title: "Workflow — CFICP" },
      { name: "description", content: "Seven easy steps from complaint entry to a clear investigator report." },
    ],
  }),
  component: Workflow,
});

const STEPS = [
  { n: 1, title: "Complaint Submission", desc: "Write the complaint details, including phone, UPI, email, website and transaction facts." },
  { n: 2, title: "Text Review", desc: "Review the complaint text and pull out the main scam details." },
  { n: 3, title: "Find Linked Data", desc: "Find any phones, emails, UPI IDs, domains or accounts in the report." },
  { n: 4, title: "Match Similar Reports", desc: "Look for older complaints with the same data or patterns." },
  { n: 5, title: "Link Related Cases", desc: "Show how complaints are connected through shared phones or accounts." },
  { n: 6, title: "Risk Score", desc: "Give the case a simple risk rating based on what is linked." },
  { n: 7, title: "Create Report", desc: "Build a short case report that investigators can read quickly." },
];

function Workflow() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 lg:px-8">
      <h1 className="text-4xl font-extrabold">Investigation <span className="neon-text">Workflow</span></h1>
      <p className="mt-3 text-muted-foreground">From a single complaint to an investigator-ready case report — in seconds.</p>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <div className="space-y-4">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-lg border border-border bg-card p-5 hover-glow">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">
                  {s.n}
                </div>
                <h3 className="text-lg font-bold">{s.title}</h3>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="rounded-lg border border-border bg-card p-5">
          <h3 className="font-bold mb-4">Flowchart</h3>
          <pre className="overflow-x-auto text-xs text-primary/90 font-mono leading-6">
{`Complaint Received
        │
        ▼
   Validate Data
        │
        ▼
 Extract Entities
        │
        ▼
Classify Fraud Type
        │
        ▼
Correlation Analysis
        │
        ▼
 Network Mapping
        │
        ▼
   Risk Scoring
        │
        ▼
Investigation Report
        │
        ▼
Investigator Dashboard`}
          </pre>
        </div>
      </div>

      <div className="mt-12 text-center">
        <Link to="/investigate" className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 font-bold text-primary-foreground hover-glow">
          Run the workflow <ArrowRight className="h-5 w-5" />
        </Link>
      </div>
    </div>
  );
}
