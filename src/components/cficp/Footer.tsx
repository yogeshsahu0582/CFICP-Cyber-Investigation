import { Link } from "@tanstack/react-router";
import { Logo } from "./Logo";
import { Mail, Phone, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-3">
            <Logo className="h-14 w-14" />
            <div>
              <div className="text-lg font-extrabold neon-text">CFICP</div>
              <div className="text-[12px] uppercase tracking-widest text-muted-foreground">Government of India Cyber Fraud System</div>
            </div>
          </div>
          <p className="mt-4 text-base text-muted-foreground">
            A Government of India system to report cyber fraud, find linked cases, and give police a clear case note fast.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-primary">Platform</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="nav-link">About</Link></li>
            <li><Link to="/modules" className="nav-link">Modules</Link></li>
            <li><Link to="/workflow" className="nav-link">Workflow</Link></li>
            <li><Link to="/contact" className="nav-link">Contact</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-primary">Citizen Services</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/investigate" className="nav-link">File a Cyber Fraud Complaint</Link></li>
            <li><Link to="/workflow" className="nav-link">Investigation Workflow</Link></li>
            <li><a href="https://cybercrime.gov.in" target="_blank" rel="noreferrer" className="nav-link">National Cyber Crime Portal</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-sm font-bold uppercase tracking-wide text-primary">Contact</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> ops@cficp.gov.in</li>
            <li className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> 1930</li>
            <li className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Cyber Cell HQ, New Delhi</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/40 py-4 text-center text-xs text-muted-foreground">
        © 2026 APCSIP-2026 Yogesh Sahu (APCSIP/2026/1105) — Cyber Fraud Reporting Platform · Government of India initiative for cyber safety.
      </div>
    </footer>
  );
}
