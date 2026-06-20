const logoDataUri =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 120 120'%3E%3Crect width='120' height='120' rx='20' fill='%23ffffff' stroke='%230f172a' stroke-width='6'/%3E%3Crect x='16' y='16' width='88' height='88' rx='18' fill='%23f3f4f6' stroke='%23334155' stroke-width='2'/%3E%3Cpath d='M34 44h16v36h14V44h16' fill='%230f172a'/%3E%3Cpath d='M84 44h8l10 24 10-24h8L98 76h-8L84 44z' fill='%230f172a'/%3E%3Ctext x='60' y='100' font-family='Times New Roman, serif' font-size='16' font-weight='700' fill='%230f172a' text-anchor='middle'%3ECFICP%3C/text%3E%3C/svg%3E";

export function Logo({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <img
      src={logoDataUri}
      alt="CFICP Logo"
      className={`${className} object-contain transition-transform duration-300 hover:scale-110 hover:drop-shadow-[0_0_18px_oklch(0.78_0.22_150/0.7)]`}
    />
  );
}

export const logoUrl = logoDataUri;
