import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Search, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  materialTabs, setMaterialStatus, useDepartment, visibleMaterials, type ApprovalStatus,
} from "@/lib/department";

export const Route = createFileRoute("/so/hoc-lieu")({
  head: () => ({
    meta: [
      { title: "Quản lý học liệu cấp Sở | QLMS" },
      { name: "description", content: "Tổng số học liệu các trường trong Sở chia sẻ, kèm duyệt học liệu khi Sở bật yêu cầu duyệt." },
      { property: "og:title", content: "Quản lý học liệu cấp Sở" },
      { property: "og:description", content: "Tổng số học liệu các trường trong Sở chia sẻ và trạng thái duyệt." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DepartmentMaterials,
});

const STATUS_TAG: Record<ApprovalStatus, { label: string; cls: string }> = {
  pending: { label: "Chưa duyệt", cls: "bg-exam-warning-tint text-exam-warning" },
  approved: { label: "Đã duyệt", cls: "bg-exam-success-tint text-exam-success" },
  rejected: { label: "Đã từ chối", cls: "bg-destructive/10 text-destructive" },
};

function DepartmentMaterials() {
  const { requireApproval, materials } = useDepartment();
  const [tab, setTab] = useState<ApprovalStatus>("pending");
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const tabs = materialTabs(requireApproval);
  const types = useMemo(() => [...new Set(materials.map((m) => m.type))], [materials]);
  const rows = visibleMaterials(materials, requireApproval, tab).filter((m) =>
    (type === "all" || m.type === type) &&
    `${m.name} ${m.school}`.toLowerCase().includes(query.trim().toLowerCase()));
  const schools = new Set(materials.map((m) => m.school)).size;
  const decide = (id: string, status: ApprovalStatus) => {
    setMaterialStatus(id, status);
    toast.success(status === "approved" ? "Đã duyệt học liệu" : "Đã từ chối học liệu");
  };

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý học liệu</h1>
          <p className="text-sm text-slate-500">Học liệu do các trường trong Sở chia sẻ</p>
        </div>
        <div className="flex gap-3">
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-center">
            <p className="text-xs text-slate-500">Tổng số học liệu được chia sẻ</p>
            <p className="text-xl font-bold text-exam-primary" data-testid="material-total">{materials.length}</p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-center">
            <p className="text-xs text-slate-500">Số trường chia sẻ</p>
            <p className="text-xl font-bold text-exam-primary">{schools}</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        {tabs.length > 0 ? (
          <div role="tablist" className="flex gap-1 border-b border-slate-200 px-4 pt-3">
            {tabs.map((t) => {
              const count = materials.filter((m) => m.status === t.key).length;
              const active = tab === t.key;
              return (
                <button key={t.key} role="tab" aria-selected={active} onClick={() => setTab(t.key)}
                  className={`px-4 py-2 text-sm font-medium border-b-2 -mb-px transition ${active ? "border-exam-primary text-exam-primary" : "border-transparent text-slate-500 hover:text-slate-800"}`}>
                  {t.label} <span className={`ml-1 rounded-full px-1.5 py-0.5 text-xs ${active ? "bg-exam-tint" : "bg-slate-100"}`}>{count}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="px-4 pt-3 text-sm text-slate-500">
            Học liệu được chia sẻ ngay, không cần duyệt. Bật yêu cầu duyệt tại{" "}
            <Link to="/so/cau-hinh" className="font-medium text-exam-primary hover:underline">Cấu hình</Link>.
          </p>
        )}
        <div className="flex flex-wrap gap-3 p-4">
          <div className="relative flex-1 min-w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tên học liệu, tên trường" className="pl-9" aria-label="Tìm học liệu" />
          </div>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger className="w-44" aria-label="Loại học liệu"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả loại</SelectItem>
              {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">STT</TableHead><TableHead>Tên học liệu</TableHead><TableHead>Loại</TableHead>
                <TableHead>Môn</TableHead><TableHead>Khối</TableHead><TableHead>Trường chia sẻ</TableHead>
                <TableHead>Người chia sẻ</TableHead><TableHead>Ngày chia sẻ</TableHead>
                {requireApproval && <><TableHead>Trạng thái</TableHead><TableHead className="text-right">Thao tác</TableHead></>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((m, i) => (
                <TableRow key={m.id}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell className="font-medium text-slate-800">{m.name}</TableCell>
                  <TableCell>{m.type}</TableCell><TableCell>{m.subject}</TableCell><TableCell>{m.grade}</TableCell>
                  <TableCell>{m.school}</TableCell><TableCell>{m.sharedBy}</TableCell><TableCell>{m.sharedAt}</TableCell>
                  {requireApproval && (
                    <>
                      <TableCell><span className={`inline-flex whitespace-nowrap rounded px-2 py-0.5 text-xs font-semibold ${STATUS_TAG[m.status].cls}`}>{STATUS_TAG[m.status].label}</span></TableCell>
                      <TableCell className="text-right whitespace-nowrap">
                        {m.status !== "approved" && <Button size="sm" variant="outline" className="mr-2 text-exam-success" onClick={() => decide(m.id, "approved")}><Check className="h-4 w-4" />Duyệt</Button>}
                        {m.status !== "rejected" && <Button size="sm" variant="outline" className="text-destructive" onClick={() => decide(m.id, "rejected")}><X className="h-4 w-4" />Từ chối</Button>}
                      </TableCell>
                    </>
                  )}
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={requireApproval ? 10 : 8} className="py-10 text-center text-slate-500">Không có học liệu phù hợp</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppShell>
  );
}
