import { useEffect, useState } from "react";
import { logoUrl } from "./Logo";

const SHOWN_KEY = "cficp_splash_shown";

export function Splash() {
  const [visible, setVisible] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (sessionStorage.getItem(SHOWN_KEY)) return;
    setVisible(true);
    const fadeTimer = setTimeout(() => setFading(true), 3200);
    const hideTimer = setTimeout(() => {
      setVisible(false);
      sessionStorage.setItem(SHOWN_KEY, "1");
    }, 3800);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background grid-bg transition-opacity duration-500"
      style={{ opacity: fading ? 0 : 1 }}
    >
      <div className="relative flex h-56 w-56 items-center justify-center">
        <div
          className="absolute inset-0 rounded-full border-2 border-primary/40"
          style={{ animation: "cficp-scan 3s linear infinite" }}
        />
        <div
          className="absolute inset-4 rounded-full border border-primary/60 border-dashed"
          style={{ animation: "cficp-scan 5s linear infinite reverse" }}
        />
        <div
          className="absolute inset-10 rounded-full bg-primary/10 blur-2xl"
          style={{ animation: "cficp-pulse 2s ease-in-out infinite" }}
        />
        <img src={logoUrl} alt="CFICP" className="relative h-32 w-32 object-contain drop-shadow-[0_0_30px_oklch(0.78_0.22_150/0.8)]" />
      </div>
      <h1 className="mt-8 text-2xl font-bold tracking-wider neon-text">CFICP</h1>
      <p className="mt-2 text-sm text-muted-foreground">Government cyber fraud reporting and case finder</p>
      <p className="mt-6 text-xs uppercase tracking-[0.3em] text-primary/80">Starting the system…</p>
    </div>
  );
}
