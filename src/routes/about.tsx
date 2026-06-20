import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About CFICP — Cyber Fraud Reporting System" },
      { name: "description", content: "A plain explanation of how this cyber fraud reporting system works for police and cyber cells." },
      { property: "og:title", content: "About CFICP" },
      { property: "og:description", content: "A simple system for police to link fraud reports and share a clear case summary." },
    ],
  }),
  component: About,
});

const ADVANTAGES = [
  "Faster investigations","Finds linked reports","Shows fraud links quickly","Less manual case matching","Works across districts","Supports data-driven teams","Built for nationwide use","Flags urgent reports",
];
const LIMITS = [
  "Needs complete complaint details","May show unrelated matches","Officer review is still needed","Use with proper privacy controls","Must be updated for new scam types",
];

function About() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 lg:px-8">
      <h1 className="text-4xl font-extrabold">About <span className="neon-text">CFICP</span></h1>
      <p className="mt-3 text-muted-foreground">Simple tools for police and cyber cell teams to report fraud and find related cases.</p>

      <section className="mt-10 space-y-4">
        <h2 className="text-2xl font-bold">Why this exists</h2>
        <p>People file many cyber fraud complaints every day. The same fraudster often uses different phones, apps, websites and accounts in different places. Police must compare these reports by hand.</p>
        <p>CFICP helps collect complaint details, match similar reports, and make a short summary that police can use quickly.</p>
      </section>

      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div className="rounded-lg border border-border bg-card p-6">
          <h3 className="text-xl font-bold">What is hard today</h3>
          <p className="mt-2 text-sm text-muted-foreground">Finding linked cases across districts is slow, duplicate work happens, and it is hard to see the full picture from many separate reports.</p>
        </div>
        <div className="rounded-lg border border-primary/40 bg-primary/5 p-6">
          <h3 className="text-xl font-bold">What this does</h3>
          <p className="mt-2 text-sm text-muted-foreground">Collects complaint details, finds matching phones/emails/accounts, shows linked reports, gives a risk score, and makes a clear case note.</p>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">How it works</h2>
        <pre className="mt-4 overflow-x-auto rounded-lg border border-border bg-card p-6 text-xs text-primary/90 font-mono leading-6">
{`Citizen Complaint Form
        │
        ▼
   Case Matcher
        │
        ▼
Extract phone, email, UPI, website
        │
        ▼
Find similar prior complaints
        │
        ▼
Link related cases together
        │
        ▼
  Make a short investigator report`}
        </pre>
      </section>

      <section className="mt-12 grid gap-8 md:grid-cols-2">
        <div>
          <h2 className="text-2xl font-bold neon-text">What it helps with</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {ADVANTAGES.map((a) => <li key={a}>✅ {a}</li>)}
          </ul>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-destructive">What to keep in mind</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {LIMITS.map((a) => <li key={a}>❌ {a}</li>)}
          </ul>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="text-2xl font-bold">Who can use it</h2>
        <p className="mt-2 text-sm text-muted-foreground">State cyber police, district cyber cells, crime branch teams, CERT, bank fraud units, and any authorised investigators who handle cyber fraud complaints.</p>
      </section>

      <section className="mt-12 rounded-xl border border-primary/40 bg-card p-8">
        <h2 className="text-2xl font-bold">What we want</h2>
        <p className="mt-3 text-sm text-muted-foreground">A central system that links complaints across India, connects phone numbers, UPI IDs, emails and websites, and gives investigators a clear case view fast.</p>
      </section>
    </div>
  );
}
