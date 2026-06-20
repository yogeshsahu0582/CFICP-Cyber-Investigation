import { createFileRoute, Link, Outlet, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, FileSearch, Network, FileText, Plus } from "lucide-react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Investigator Dashboard — CFICP" }] }),
  component: DashboardLayout,
});

const ITEMS = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/dashboard/complaints", label: "Complaints", icon: FileSearch },
  { to: "/dashboard/network", label: "Network Graph", icon: Network },
  { to: "/dashboard/reports", label: "Reports", icon: FileText },
];

function DashboardLayout() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return (
    <div className="mx-auto flex max-w-7xl gap-6 px-4 py-8 lg:px-8">
      <aside className="hidden w-56 shrink-0 lg:block">
        <div className="sticky top-24 space-y-1 rounded-xl border border-border bg-card p-3">
          {ITEMS.map((i) => {
            const active = i.exact ? pathname === i.to : pathname.startsWith(i.to);
            return (
              <Link key={i.to} to={i.to}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${active ? "bg-primary text-primary-foreground" : "text-foreground/80 hover:bg-accent"}`}>
                <i.icon className="h-4 w-4" />{i.label}
              </Link>
            );
          })}
          <Link to="/investigate" className="mt-2 flex items-center gap-2 rounded-md border border-primary/50 px-3 py-2 text-sm font-bold text-primary hover-glow">
            <Plus className="h-4 w-4" /> New Investigation
          </Link>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
