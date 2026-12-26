import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/.lovable/oauth/consent")({
  // SSR has no localStorage session and would redirect signed-in users.
  ssr: false,
  validateSearch: (s: Record<string, unknown>): { authorization_id?: string } =>
    typeof s["authorization_id"] === "string" && s["authorization_id"] ? { authorization_id: s["authorization_id"] } : {},
  beforeLoad: async ({ search, location }) => {
    if (!search.authorization_id) throw new Error("Thiếu mã yêu cầu kết nối.");
    const { data } = await supabase.auth.getSession();
    if (!data.session) throw redirect({ to: "/login", search: { next: location.pathname + location.searchStr } });
    return { email: data.session.user.email ?? "" };
  },
  loader: async ({ location, context }) => {
    const authorizationId = new URLSearchParams(location.searchStr).get("authorization_id") ?? "";
    const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(authorizationId);
    if (error) throw error;
    const immediate = "redirect_url" in data ? data.redirect_url : undefined;
    if (immediate && !("client" in data)) throw redirect({ href: immediate });
    return { details: "client" in data ? data : null, email: context.email };
  },
  head: () => ({ meta: [{ title: "Kết nối trợ lý — QLMS" }, { name: "robots", content: "noindex" }] }),
  component: Consent,
  errorComponent: ({ error }) => (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full rounded-2xl border bg-card p-6 space-y-2 text-center">
        <h1 className="text-lg font-semibold">Không mở được yêu cầu kết nối</h1>
        <p className="text-sm text-muted-foreground">Yêu cầu có thể đã hết hạn. Vui lòng thử kết nối lại từ trợ lý của bạn.</p>
        <p className="text-xs text-muted-foreground">{error instanceof Error ? error.message : String(error)}</p>
      </div>
    </main>
  ),
});

function Consent() {
  const { details, email } = Route.useLoaderData();
  const { authorization_id } = Route.useSearch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const clientName = details?.client.name ?? "Ứng dụng";

  async function decide(approve: boolean) {
    if (!authorization_id) return;
    setBusy(true);
    setError(null);
    const { data, error } = approve
      ? await supabase.auth.oauth.approveAuthorization(authorization_id, { skipBrowserRedirect: true })
      : await supabase.auth.oauth.denyAuthorization(authorization_id, { skipBrowserRedirect: true });
    if (error) { setBusy(false); setError(error.message); return; }
    if (!data?.redirect_url) { setBusy(false); setError("Máy chủ không trả về địa chỉ quay lại."); return; }
    window.location.href = data.redirect_url;
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="max-w-md w-full rounded-2xl border bg-card p-6 space-y-4 shadow-sm">
        <h1 className="text-lg font-semibold">Kết nối {clientName} với QLMS</h1>
        <p className="text-sm text-muted-foreground">Bạn đang đăng nhập bằng <span className="font-medium text-foreground">{email}</span>.</p>
        <div className="rounded-lg border p-3 text-sm space-y-1">
          <p>{clientName} sẽ thay mặt bạn dùng các công cụ chỉ đọc của QLMS: chương trình học, đề kiểm tra và ma trận đề.</p>
          {details?.redirect_uri && <p className="text-xs text-muted-foreground break-all">Địa chỉ quay lại: {details.redirect_uri}</p>}
          {details?.scope && <p className="text-xs text-muted-foreground">Thông tin chia sẻ: {details.scope}</p>}
        </div>
        <p className="text-xs text-muted-foreground">Việc này không vượt qua các quyền của ứng dụng.</p>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex gap-2 justify-end">
          <Button variant="outline" disabled={busy} onClick={() => decide(false)}>Hủy kết nối</Button>
          <Button disabled={busy} onClick={() => decide(true)}>Cho phép</Button>
        </div>
      </div>
    </main>
  );
}
