import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { oauthReturnPath } from "@/lib/oauth-return-path";
import { Button } from "@/components/ui/button";

// Sign-in exists only so external assistants can be authorized; the mock app itself stays open.
export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): { next?: string } =>
    typeof s["next"] === "string" ? { next: s["next"] } : {},
  head: () => ({ meta: [{ title: "Đăng nhập — QLMS" }, { name: "robots", content: "noindex" }] }),
  component: LoginPage,
});

function LoginPage() {
  const { next } = Route.useSearch();
  const target = oauthReturnPath(next);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Full reload so the consent route re-reads the session and its authorization id.
  useEffect(() => {
    const go = () => window.location.replace(target);
    supabase.auth.getSession().then(({ data }) => { if (data.session) go(); });
    const { data } = supabase.auth.onAuthStateChange((event, session) => { if (event === "SIGNED_IN" && session) go(); });
    return () => data.subscription.unsubscribe();
  }, [target]);

  async function signIn(provider: "google" | "lovable") {
    setBusy(true);
    setError(null);
    // Return to this public page with the same `next`; it forwards once the session exists.
    const redirect_uri = new URL(`/login?next=${encodeURIComponent(target)}`, window.location.origin).href;
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri });
    if (result.error) { setBusy(false); setError("Đăng nhập không thành công. Vui lòng thử lại."); return; }
    if (result.redirected) return;
    window.location.replace(target);
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-sm w-full rounded-2xl border bg-card p-6 space-y-4 shadow-sm">
        <div className="space-y-1">
          <h1 className="text-lg font-semibold">Đăng nhập QLMS</h1>
          <p className="text-sm text-muted-foreground">Đăng nhập để cho phép trợ lý của bạn kết nối với QLMS.</p>
        </div>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="space-y-2">
          <Button type="button" variant="outline" disabled={busy} onClick={() => signIn("google")}
            className="w-full h-10 gap-2.5 px-3 bg-[#FFFFFF] hover:bg-[#F2F2F2] border-[#747775] text-[#1F1F1F] hover:text-[#1F1F1F] font-medium text-sm">
            <svg aria-hidden="true" width="18" height="18" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
            Tiếp tục với Google
          </Button>
          <Button type="button" variant="outline" disabled={busy} onClick={() => signIn("lovable")} className="w-full h-10 gap-2.5 px-3 font-medium text-sm">
            <LovableMark className="size-[18px]" />
            Tiếp tục với Lovable
          </Button>
        </div>
      </div>
    </main>
  );
}
