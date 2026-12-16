import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Switch } from "@/components/ui/switch";
import { setRequireApproval, useDepartment } from "@/lib/department";

export const Route = createFileRoute("/so/cau-hinh")({
  head: () => ({
    meta: [
      { title: "Cấu hình cấp Sở | QLMS" },
      { name: "description", content: "Cấu hình của Sở: bật hoặc tắt yêu cầu duyệt học liệu do các trường chia sẻ." },
      { property: "og:title", content: "Cấu hình cấp Sở" },
      { property: "og:description", content: "Bật hoặc tắt yêu cầu duyệt học liệu do các trường chia sẻ." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DepartmentConfig,
});

function DepartmentConfig() {
  const { requireApproval } = useDepartment();
  return (
    <AppShell>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Cấu hình</h1>
        <p className="text-sm text-slate-500">Thiết lập áp dụng cho toàn Sở</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 max-w-3xl">
        <h2 className="font-semibold text-slate-800 mb-3">Học liệu chia sẻ</h2>
        <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <label htmlFor="require-approval" className="min-w-0">
            <span className="block font-medium text-slate-800">Yêu cầu duyệt học liệu chia sẻ</span>
            <span className="block text-sm text-slate-500">
              Khi bật, học liệu các trường chia sẻ phải được Sở duyệt và trang{" "}
              <Link to="/so/hoc-lieu" className="font-medium text-exam-primary hover:underline">Quản lý học liệu</Link>{" "}
              có thêm các tab Chưa duyệt – Đã duyệt – Đã từ chối.
            </span>
          </label>
          <Switch
            id="require-approval"
            checked={requireApproval}
            onCheckedChange={(v) => { setRequireApproval(v); toast.success(v ? "Đã bật yêu cầu duyệt học liệu" : "Đã tắt yêu cầu duyệt học liệu"); }}
          />
        </div>
      </div>
    </AppShell>
  );
}
