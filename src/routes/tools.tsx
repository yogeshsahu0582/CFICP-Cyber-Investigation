import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Database, Search, ShieldAlert, FileText, Globe } from "lucide-react";

export const Route = createFileRoute("/tools")({
  head: () => ({
    meta: [
      { title: "Tools — CFICP" },
      { name: "description", content: "Details for mobile forensics and case investigation tools used by cyber fraud investigators." },
    ],
  }),
  component: Tools,
});

const GOOGLE_SEARCH_TOOLS = [
  { title: "IP Search", desc: "AbuseIPDB and IP reputation lookup for tracking malicious addresses.", href: "https://www.abuseipdb.com/" },
  { title: "Email Search", desc: "Use email OSINT resources to verify senders and breached addresses.", href: "https://haveibeenpwned.com/" },
  { title: "Domain Search", desc: "WHOIS and archive lookup for domain registration, ownership and history.", href: "https://www.whois.com/whois/" },
  { title: "Photo Search", desc: "Reverse image search to verify pictures and trace reuse online.", href: "https://images.google.com/" },
  { title: "Social Media Search", desc: "Search public profiles and posts with open-source social media tools.", href: "https://www.social-searcher.com/" },
];

const TOOL_DETAILS = [
  {
    title: "Belkasoft",
    desc: "A forensic suite for desktop and mobile evidence collection, timeline analysis and reporting.",
    href: "https://belkasoft.com/",
  },
  {
    title: "MSAB XRY",
    desc: "Mobile device extraction software used in official law enforcement investigations.",
    href: "https://www.msab.com/",
  },
  {
    title: "Magnet Axiom/Cyber",
    desc: "Recover data from phones, computers and cloud accounts for case files.",
    href: "https://magnetforensics.com/",
  },
  {
    title: "Cellebrite Inspector",
    desc: "Parse mobile device content, extract messages, and build investigator reports.",
    href: "https://www.cellebrite.com/en/",
  },
  {
    title: "Final Mobile Solution",
    desc: "Smartphone acquisition platform for forensic data review and triage.",
    href: "https://www.finalmobile.com/",
  },
  {
    title: "MobileEdit",
    desc: "Phone data extraction and filtering tools for fast evidence review.",
    href: "https://www.mobiledit.com/",
  },
  {
    title: "Complaint Management",
    desc: "Securely record complaint details and maintain a case record for investigators.",
    href: "/investigate",
  },
  {
    title: "Fraud Type Checker",
    desc: "Classify reported fraud so investigators can prioritise case handling quickly.",
    href: "/tools",
  },
  {
    title: "Find Phones and Links",
    desc: "Extract phone numbers, email IDs, UPIs, domains and suspicious links from reports.",
    href: "/tools",
  },
  {
    title: "Case Linker",
    desc: "Match new complaints with previous cases by shared contact and account data.",
    href: "/tools",
  },
  {
    title: "New Case Alerts",
    desc: "Flag urgent complaints and notify the investigator team for fast action.",
    href: "/tools",
  },
  {
    title: "Case Report PDF",
    desc: "Generate a readable case summary that can be shared with authorized teams.",
    href: "/tools",
  },
  {
    title: "Shareable by Police",
    desc: "Share secure summaries with approved units while protecting full records.",
    href: "/tools",
  },
];

function Tools() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-16 lg:px-8">
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-4xl font-extrabold">Government OSINT & Mobile Forensics Tools</h1>
          <p className="mt-3 text-lg text-muted-foreground">Operational investigation resources and tool references for cyber fraud cases in a government workflow.</p>
        </div>
        <Link
          to="/investigate"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-base font-bold text-primary-foreground hover-glow"
        >
          Start Investigation <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <section className="mb-12 rounded-3xl border border-border bg-card p-6">
        <div className="mb-6">
          <h2 className="text-2xl font-bold">OSINT Search Resources</h2>
          <p className="mt-2 text-sm text-muted-foreground">Direct OSINT resources for IP, email, domain, photo and social media research used in cyber fraud investigations.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {GOOGLE_SEARCH_TOOLS.map((tool) => (
            <a
              key={tool.title}
              href={tool.href}
              target="_blank"
              rel="noreferrer"
              className="rounded-2xl border border-border bg-background/80 p-5 transition hover:-translate-y-0.5 hover:border-primary/70 hover:bg-primary/5"
            >
              <h3 className="font-semibold">{tool.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{tool.desc}</p>
            </a>
          ))}
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {TOOL_DETAILS.map((tool) => (
          <a
            key={tool.title}
            href={tool.href}
            target={tool.href.startsWith("http") ? "_blank" : undefined}
            rel={tool.href.startsWith("http") ? "noreferrer" : undefined}
            className="group block rounded-3xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:border-primary/70 hover-glow"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Database className="h-6 w-6" />
            </div>
            <h2 className="text-xl font-semibold">{tool.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{tool.desc}</p>
            <div className="mt-4 text-sm font-semibold text-primary">Open tool</div>
          </a>
        ))}
      </div>

      <div className="mt-16 rounded-3xl border border-border bg-card p-8">
        <div className="flex items-center gap-3 text-sm uppercase tracking-widest text-primary">
          <ShieldAlert className="h-4 w-4" />
          Government OSINT investigation tools
        </div>
        <p className="mt-4 text-sm text-muted-foreground">This page collects the main OSINT and mobile forensics tools used for cyber fraud investigations in a government workflow. Each item links to a known tool or resource for fast operational use.</p>
      </div>
    </div>
  );
}
