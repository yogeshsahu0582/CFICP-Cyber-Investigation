import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Network, Brain, ShieldAlert, Activity, Map as MapIcon, FileSearch, Zap, Globe } from "lucide-react";
import { logoUrl } from "@/components/cficp/Logo";
import { HeroSlider } from "@/components/cficp/HeroSlider";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CFICP — Government OSINT Cyber Fraud Platform" },
      { name: "description", content: "A Government of India OSINT platform for reporting cyber fraud, linking related cases, and helping police build a clear case summary." },
      { property: "og:title", content: "CFICP — Government OSINT Cyber Fraud Platform" },
      { property: "og:description", content: "Report fraud, match related reports, and support police with open-source investigation tools." },
      { property: "og:image", content: logoUrl },
    ],
  }),
  component: Home,
});

const FEATURES = [
  { icon: Brain, title: "Fraud Type Detection", desc: "Finds what kind of fraud is reported and groups similar cases.", to: "/tools" },
  { icon: Network, title: "Case Linking", desc: "Matches complaints by phone, UPI, email and website across districts.", to: "/tools" },
  { icon: ShieldAlert, title: "Risk Score", desc: "Shows how urgent a case is based on past linked reports.", to: "/tools" },
  { icon: FileSearch, title: "Find Phones and Links", desc: "Pulls out phones, emails, UPIs, domains, and account details.", to: "/tools" },
  { icon: MapIcon, title: "District Map", desc: "Shows which areas have related cyber fraud reports.", to: "/tools" },
  { icon: Activity, title: "New Case Alerts", desc: "Flags new high-risk complaints for quick review.", to: "/tools" },
  { icon: Zap, title: "Case Report PDF", desc: "Creates a ready-to-read report for investigators.", to: "/tools" },
  { icon: Globe, title: "Shareable by Police", desc: "Made to share case details safely with other teams.", to: "/tools" },
];

const SEARCH_TOOLS = [
  { title: "IP Search", desc: "AbuseIPDB and IP reputation lookup for tracking malicious addresses and attacker infrastructure.", href: "https://www.abuseipdb.com/" },
  { title: "Email Search", desc: "Check breached addresses and sender reputation with email OSINT resources.", href: "https://haveibeenpwned.com/" },
  { title: "Domain Search", desc: "WHOIS and archive lookup for domain registration, ownership, and historic site data.", href: "https://www.whois.com/whois/" },
  { title: "Photo Search", desc: "Reverse image search for verifying photos and tracking where images appear online.", href: "https://images.google.com/" },
  { title: "Social Media Search", desc: "Search public profiles, posts, and account references with social OSINT tools.", href: "https://www.social-searcher.com/" },
];

function Home() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden grid-bg">
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/40 to-background" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 lg:px-8 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="mb-6 flex items-center gap-3">
                <img
                  src={logoUrl}
                  alt="CFICP"
                  className="h-24 w-24 object-contain drop-shadow-[0_0_30px_oklch(0.78_0.22_150/0.7)] transition-transform duration-500 hover:scale-110"
                />
                <div>
                  <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm font-bold uppercase tracking-widest text-primary">
                    Government of India Cyber Fraud System
                  </div>
                  <div className="mt-1 text-sm uppercase tracking-widest text-muted-foreground">Report fraud, find related cases, help police work faster</div>
                </div>
              </div>
              <h1 className="text-4xl font-extrabold leading-tight md:text-5xl xl:text-6xl">
                India's Simple Cyber Fraud Reporting System
              </h1>
              <p className="mt-5 max-w-xl text-lg text-muted-foreground md:text-xl">
                Use this tool to send a cyber fraud complaint, find related reports, and give police one clear case summary.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  to="/investigate"
                  className="group inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-base font-bold text-primary-foreground hover-glow"
                >
                  Start Investigation
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </Link>
                <Link
                  to="/workflow"
                  className="inline-flex items-center gap-2 rounded-md border border-primary/40 px-6 py-3 text-base font-bold text-foreground hover-glow"
                >
                  See Workflow
                </Link>
              </div>
            </div>
            <HeroSlider />
          </div>

          <div className="mx-auto mt-14 grid max-w-5xl grid-cols-2 gap-4 md:grid-cols-4">
            {[
              { v: "98%", l: "Match Accuracy" },
              { v: "7-Step", l: "Investigation Flow" },
              { v: "8", l: "Case Tools" },
              { v: "RLS", l: "Secure by Design" },
            ].map((s) => (
              <div key={s.l} className="rounded-lg border border-border bg-card/60 p-4 backdrop-blur hover-glow">
                <div className="text-2xl font-extrabold neon-text">{s.v}</div>
                <div className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mobile Forensics Tools */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl">All Mobile Forensics Tools</h2>
          <p className="mt-3 text-lg text-muted-foreground">Explore mobile data extraction, device analysis and reporting tools used in cyber fraud investigations.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {[
            { title: "Belkasoft", href: "https://belkasoft.com/" },
            { title: "MSAB XRY", href: "https://www.msab.com/" },
            { title: "Magnet Axiom/Cyber", href: "https://magnetforensics.com/" },
            { title: "Cellebrite Inspector", href: "https://www.cellebrite.com/en/" },
            { title: "Final Mobile Solution", href: "https://www.finalmobile.com/" },
            { title: "MobileEdit", href: "https://www.mobiledit.com/" },
          ].map((tool) => (
            <a
              key={tool.title}
              href={tool.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-border bg-card p-4 text-sm font-semibold text-foreground transition hover:-translate-y-0.5 hover:border-primary/70 hover:bg-primary/5"
            >
              {tool.title}
            </a>
          ))}
        </div>
      </section>

      {/* Search Tools */}
      <section className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl">Search Tools via Google</h2>
          <p className="mt-3 text-lg text-muted-foreground">Use the links below for operational OSINT search tools and open-source investigation resources.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SEARCH_TOOLS.map((tool) => (
            <a
              key={tool.title}
              href={tool.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:border-primary/70 hover:bg-primary/5"
            >
              <h3 className="text-lg font-bold">{tool.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{tool.desc}</p>
            </a>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-extrabold md:text-4xl">Eight integrated <span className="neon-text">case tools</span></h2>
          <p className="mt-3 text-lg text-muted-foreground">From complaint submission to fraud case mapping, all in one Government of India system.</p>
        </div>
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Link
              key={f.title}
              to={f.to}
              className="group block rounded-xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:border-primary/70 hover-glow"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-md bg-primary/15 text-primary">
                <f.icon className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Map + Contact */}
      <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-sm font-bold uppercase tracking-widest text-primary">
              Locate the cyber cell
            </div>
            <h2 className="mt-5 text-3xl font-extrabold">Google Map for the nearest cyber cell</h2>
            <p className="mt-4 text-lg text-muted-foreground">This map helps investigators and citizens see the main cyber cell location in New Delhi. Use the contact button to reach the team quickly.</p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/contact" className="inline-flex items-center gap-2 rounded-md border border-border px-6 py-3 text-base font-bold text-foreground hover-glow">
                Contact Us
              </Link>
              <Link to="/investigate" className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-base font-bold text-primary-foreground hover-glow">
                File a complaint
              </Link>
            </div>
          </div>

          <div className="overflow-hidden rounded-3xl border border-border bg-card">
            <iframe
              title="CFICP cyber cell map"
              src="https://www.google.com/maps?q=Cyber%20Cell%20HQ%2C%20New%20Delhi%2C%20India&output=embed"
              className="h-[420px] w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 pb-24 lg:px-8">
        <div className="rounded-2xl border border-primary/40 bg-gradient-to-br from-primary/15 to-background p-10 text-center neon-border">
          <h3 className="text-2xl font-extrabold md:text-3xl">Ready to dismantle a fraud network?</h3>
          <p className="mt-2 text-muted-foreground">Submit a complaint and see related cases linked in real time.</p>
          <Link
            to="/investigate"
            className="mt-6 inline-flex items-center gap-2 rounded-md bg-primary px-6 py-3 text-base font-bold text-primary-foreground hover-glow"
          >
            Start Investigation <ArrowRight className="h-5 w-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
