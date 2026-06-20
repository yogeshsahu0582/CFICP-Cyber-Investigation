import { Link, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Menu, X, ShieldAlert } from "lucide-react";
import { Logo } from "./Logo";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/modules", label: "Modules" },
  { to: "/tools", label: "Tools" },
  { to: "/workflow", label: "Workflow" },
  { to: "/investigate", label: "Investigate" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 lg:px-8">
        <Link to="/" className="flex items-center gap-3 group">
            <Logo className="h-16 w-16" />
            <div className="leading-tight">
              <div className="text-xl font-extrabold neon-text">CFICP</div>
              <div className="text-[12px] uppercase tracking-widest text-muted-foreground">Government Cyber Fraud Portal</div>
            </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.to} to={n.to} className="nav-link text-base font-semibold">
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/investigate"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-3 text-base font-bold text-primary-foreground hover-glow"
          >
            <ShieldAlert className="h-4 w-4" /> Start Investigation
          </Link>
        </div>

        <button className="lg:hidden text-foreground" onClick={() => setOpen((v) => !v)} aria-label="Toggle menu">
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="border-t border-border/60 bg-background lg:hidden">
          <div className="flex flex-col gap-1 px-4 py-3">
            {NAV.map((n) => (
              <Link key={n.to} to={n.to} className="py-2 text-sm font-semibold nav-link">
                {n.label}
              </Link>
            ))}
            <Link to="/investigate" className="mt-2 rounded-md bg-primary px-3 py-2 text-center text-sm font-bold text-primary-foreground">
              Start Investigation
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
