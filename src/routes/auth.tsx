import { createFileRoute, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { toast } from "sonner";
import { Logo } from "@/components/cficp/Logo";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Investigator Sign In — CFICP" },
      { name: "description", content: "Secure access for authorised cyber-cell investigators." },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/dashboard" });
    });
  }, [navigate, pathname]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/dashboard",
            data: { full_name: fullName },
          },
        });
        if (error) throw error;
        toast.success("Account created. Check your email if verification is enabled.");
        navigate({ to: "/dashboard" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Signed in.");
        navigate({ to: "/dashboard" });
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  const onGoogle = async () => {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/dashboard",
    });
    if (result.error) {
      toast.error("Google sign-in failed");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-16">
      <Logo className="h-16 w-16" />
      <h1 className="mt-4 text-2xl font-extrabold">Investigator Portal</h1>
      <p className="text-sm text-muted-foreground">Authorised personnel only</p>

      <div className="mt-8 w-full rounded-xl border border-border bg-card p-6">
        <div className="mb-6 flex rounded-md border border-border p-1 text-sm">
          {(["signin", "signup"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 rounded-md py-2 font-semibold transition ${mode === m ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}
            >
              {m === "signin" ? "Sign In" : "Create Account"}
            </button>
          ))}
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          {mode === "signup" && (
            <div>
              <label className="text-sm font-semibold">Full name</label>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} required maxLength={120}
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
            </div>
          )}
          <div>
            <label className="text-sm font-semibold">Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
          </div>
          <div>
            <label className="text-sm font-semibold">Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6}
              className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 outline-none focus:border-primary" />
          </div>
          <button type="submit" disabled={busy}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-primary py-3 font-bold text-primary-foreground hover-glow disabled:opacity-60">
            {busy && <Loader2 className="h-4 w-4 animate-spin" />}
            {mode === "signin" ? "Sign In" : "Create Account"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs text-muted-foreground">OR</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <button onClick={onGoogle} disabled={busy}
          className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-border bg-background py-3 font-semibold hover-glow disabled:opacity-60">
          <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
            <path fill="#EA4335" d="M12 11v3.6h5.1c-.2 1.3-1.6 3.7-5.1 3.7-3.1 0-5.6-2.6-5.6-5.7s2.5-5.7 5.6-5.7c1.7 0 2.9.7 3.6 1.3l2.4-2.4C16.4 4.6 14.4 3.6 12 3.6c-4.7 0-8.4 3.8-8.4 8.4S7.3 20.4 12 20.4c4.8 0 8-3.4 8-8.2 0-.6-.1-1-.1-1.2H12z"/>
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
