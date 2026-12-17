import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useHydrated } from "@tanstack/react-router";
import { ArrowDownUp, CalendarDays, ChevronUp, Columns3, FileText, PanelLeftClose, Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { materialTabs, setMaterialStatus, useDepartment, visibleMaterials, type ApprovalStatus, type SharedMaterial } from "@/lib/department";
import { filterDepartmentMaterials } from "@/lib/department-material-filters";

export const Route = createFileRoute("/so/hoc-lieu")({
  validateSearch: (search: Record<string, unknown>): {
    q?: string; author?: string; grade?: string; subject?: string; types?: string;
    from?: string; to?: string; sort?: string; direction?: string; status?: string;
  } => Object.fromEntries(Object.entries(search).filter(([key, value]) =>
    ["q", "author", "grade", "subject", "types", "from", "to", "sort", "direction", "status"].includes(key) && typeof value === "string" && value !== "")),
  head: () => ({ meta: [
    { title: "Quản lý học liệu cấp Sở | QLMS" },
    { name: "description", content: "Tìm kiếm và quản lý học liệu các trường chia sẻ theo môn, khối, tác giả, thời gian và trạng thái duyệt." },
    { property: "og:title", content: "Quản lý học liệu cấp Sở" },
    { property: "og:description", content: "Tra cứu và duyệt học liệu do các trường trong Sở chia sẻ." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: DepartmentMaterials,
});

const STATUS_TAG: Record<ApprovalStatus, { label: string; cls: string }> = {
  pending: { label: "Chờ duyệt", cls: "text-exam-warning" },
  approved: { label: "Đã duyệt", cls: "text-material-approved" },
  rejected: { label: "Đã từ chối", cls: "text-material-action" },
};
const COLUMNS = [
  { key: "name", label: "Tên học liệu" }, { key: "subject", label: "Môn" },
  { key: "grade", label: "Khối" }, { key: "author", label: "Tác giả đơn vị" },
  { key: "knowledge", label: "Đơn vị kiến thức" }, { key: "sharedAt", label: "Ngày chia sẻ" },
  { key: "type", label: "Loại" },
];

function DepartmentMaterials() {
  const { requireApproval, materials } = useDepartment();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const hydrated = useHydrated();
  const [sidebar, setSidebar] = useState(true);
  const [selected, setSelected] = useState<string[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [detail, setDetail] = useState<SharedMaterial | null>(null);
  const update = (patch: Partial<typeof search>) => {
    setSelected([]);
    void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }), replace: true });
  };
  const tab: ApprovalStatus = search.status === "approved" || search.status === "rejected" ? search.status : "pending";
  const types = [...new Set(materials.map(m => m.type))];
  const grades = [...new Set(materials.map(m => m.grade))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  const subjects = [...new Set(materials.map(m => m.subject))];
  const selectedTypes = search.types?.split("|").filter(Boolean) ?? [];
  const rows = filterDepartmentMaterials(visibleMaterials(materials, requireApproval, tab), search);
  const selection = rows.filter(m => selected.includes(m.id));
  const allSelected = rows.length > 0 && selection.length === rows.length;
  const visible = (key: string) => !hidden.includes(key);
  const toggle = (id: string, checked: boolean) => setSelected(prev => checked ? [...new Set([...prev, id])] : prev.filter(key => key !== id));
  const decide = (ids: string[], status: ApprovalStatus) => {
    ids.forEach(id => setMaterialStatus(id, status));
    setSelected([]);
    toast.success(status === "approved" ? "Đã duyệt học liệu" : "Đã từ chối học liệu");
  };
  const sort = (key: string) => update({ sort: key, direction: search.sort === key && search.direction !== "desc" ? "desc" : "asc" });
  const toggleType = (type: string, checked: boolean) => {
    const current = selectedTypes.length ? selectedTypes : types;
    const next = checked ? [...new Set([...current, type])] : current.filter(t => t !== type);
    update({ types: next.length === types.length ? undefined : next.length ? next.join("|") : "__none__" });
  };

  return <AppShell>
    <div className="flex flex-wrap items-end justify-between gap-2">
      <div><h1 className="text-2xl font-bold text-foreground">Quản lý học liệu</h1>
        <p className="text-sm text-muted-foreground">Học liệu do các trường trong Sở chia sẻ</p></div>
      <p className="text-sm text-muted-foreground"><span data-testid="material-total" className="font-semibold text-exam-primary">{materials.length}</span> học liệu · {new Set(materials.map(m => m.school)).size} trường chia sẻ</p>
    </div>
    <section className="department-materials min-w-0 overflow-hidden rounded-lg border border-border bg-card text-card-foreground" aria-label="Danh sách học liệu" {...(hydrated ? { "data-testid": "department-materials-ready" } : {})}>
      <div className="department-toolbar flex flex-wrap items-center gap-2 border-b border-border p-2">
        <Button variant="outline" size="icon" aria-label={sidebar ? "Ẩn bộ lọc" : "Hiện bộ lọc"} aria-expanded={sidebar} onClick={() => setSidebar(!sidebar)}><PanelLeftClose /></Button>
        <Select value={search.grade || "all"} onValueChange={v => update({ grade: v === "all" ? undefined : v })}>
          <SelectTrigger className="w-28 text-[13px]" aria-label="Khối"><SelectValue placeholder="Tất cả" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Tất cả</SelectItem>{grades.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={search.subject || "all"} onValueChange={v => update({ subject: v === "all" ? undefined : v })}>
          <SelectTrigger className="w-32 text-[13px]" aria-label="Môn"><SelectValue placeholder="Môn" /></SelectTrigger>
          <SelectContent><SelectItem value="all">Môn</SelectItem>{subjects.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
        <Popover><PopoverTrigger asChild><Button variant="outline" className="justify-between text-[13px] font-normal" aria-label="Khoảng ngày chia sẻ">
          <span className={search.from || search.to ? "" : "text-muted-foreground"}>{search.from || search.to ? `${search.from || "Từ ngày"} – ${search.to || "Đến ngày"}` : "Từ ngày - Đến ngày"}</span><CalendarDays />
        </Button></PopoverTrigger><PopoverContent align="start" className="space-y-3">
          <label className="block text-sm">Từ ngày<Input type="date" aria-label="Từ ngày" value={search.from || ""} max={search.to} onChange={e => update({ from: e.target.value || undefined })} /></label>
          <label className="block text-sm">Đến ngày<Input type="date" aria-label="Đến ngày" value={search.to || ""} min={search.from} onChange={e => update({ to: e.target.value || undefined })} /></label>
          <Button variant="ghost" size="sm" onClick={() => update({ from: undefined, to: undefined })}>Xóa khoảng ngày</Button>
        </PopoverContent></Popover>
        <div className="relative min-w-40 flex-1"><Input className="pr-9 text-[13px]" placeholder="Tìm học liệu..." aria-label="Tìm học liệu" value={search.q || ""} onChange={e => update({ q: e.target.value || undefined })} /><Search className="pointer-events-none absolute right-3 top-2.5 size-4 text-muted-foreground" /></div>
        <div className="relative min-w-40 flex-1"><Input className="pr-9 text-[13px]" placeholder="Tìm tác giả..." aria-label="Tìm tác giả" value={search.author || ""} onChange={e => update({ author: e.target.value || undefined })} /><Search className="pointer-events-none absolute right-3 top-2.5 size-4 text-muted-foreground" /></div>
        <div className="ml-auto flex items-center gap-2">
          <Popover><PopoverTrigger asChild><Button variant="outline" size="icon" aria-label="Hiển thị cột"><Columns3 /></Button></PopoverTrigger><PopoverContent align="end" className="w-56 space-y-3"><p className="text-sm font-semibold">Hiển thị cột</p>{COLUMNS.map(c => <label key={c.key} className="flex items-center gap-2 text-sm"><Checkbox checked={visible(c.key)} disabled={c.key === "name"} onCheckedChange={v => setHidden(prev => v ? prev.filter(k => k !== c.key) : [...prev, c.key])} />{c.label}</label>)}</PopoverContent></Popover>
          {requireApproval && <><span className="whitespace-nowrap text-xs text-muted-foreground">Đã chọn {selection.length}</span>
            <Button size="sm" disabled={selection.length === 0 || selection.every(m => m.status === "rejected")} className="bg-material-reject text-primary-foreground hover:bg-material-reject/90" onClick={() => decide(selection.map(m => m.id), "rejected")}>Từ chối</Button>
            <Button size="sm" disabled={selection.length === 0 || selection.every(m => m.status === "approved")} className="bg-material-approved text-primary-foreground hover:bg-material-approved/90" onClick={() => decide(selection.map(m => m.id), "approved")}>Duyệt</Button></>}
        </div>
      </div>
      <div className="flex min-w-0 flex-col md:flex-row">
        {sidebar && <aside aria-label="Bộ lọc học liệu" className="w-full shrink-0 space-y-6 border-b border-border p-4 text-[13px] md:w-56 md:border-r md:border-b-0">
          {materialTabs(requireApproval).length > 0 && <details open><summary className="flex cursor-pointer list-none items-center justify-between font-semibold">Lọc theo trạng thái<ChevronUp className="size-4" /></summary>
            <div className="mt-3 space-y-3" role="radiogroup" aria-label="Trạng thái học liệu">{materialTabs(requireApproval).map(t => <label key={t.key} className={`flex cursor-pointer items-center gap-2 ${STATUS_TAG[t.key].cls}`}>
              <input type="radio" name="material-status" checked={tab === t.key} onChange={() => update({ status: t.key })} className="size-4 accent-(--material-action)" />
              {STATUS_TAG[t.key].label} ({materials.filter(m => m.status === t.key).length})
            </label>)}</div></details>}
          <details open><summary className="flex cursor-pointer list-none items-center justify-between font-semibold">Lọc theo loại học liệu<ChevronUp className="size-4" /></summary><div className="mt-3 space-y-3">
            <label className="flex cursor-pointer items-center gap-2"><Checkbox checked={!search.types} onCheckedChange={() => update({ types: undefined })} />Tất cả</label>
            {types.map(t => <label key={t} className="flex cursor-pointer items-center gap-2"><Checkbox checked={!search.types || selectedTypes.includes(t)} onCheckedChange={v => toggleType(t, v === true)} />{t} ({materials.filter(m => m.type === t).length})</label>)}
          </div></details>
          <Button variant="ghost" size="sm" className="w-full text-muted-foreground" onClick={() => update({ q: undefined, author: undefined, grade: undefined, subject: undefined, types: undefined, from: undefined, to: undefined, sort: undefined, direction: undefined })}>Đặt lại bộ lọc</Button>
        </aside>}
        <div className="min-w-0 flex-1">
          <Table className="min-w-[980px] text-[13px]" aria-label="Học liệu chia sẻ">
            <TableHeader className="bg-material-table-head"><TableRow className="hover:bg-transparent">
              <TableHead className="w-12 px-4"><Checkbox aria-label="Chọn tất cả học liệu hiển thị" checked={allSelected ? true : selection.length ? "indeterminate" : false} onCheckedChange={v => setSelected(v === true ? rows.map(m => m.id) : [])} /></TableHead>
              {COLUMNS.filter(c => visible(c.key)).map(c => <TableHead key={c.key} className={`text-foreground ${c.key === "name" ? "w-56" : c.key === "author" ? "w-44" : c.key === "knowledge" ? "w-40" : ""}`}>
                {["subject", "grade", "sharedAt"].includes(c.key) ? <button className="inline-flex items-center gap-2 whitespace-nowrap" onClick={() => sort(c.key)} aria-label={`Sắp xếp ${c.label}`} >{c.label}<ArrowDownUp className="size-3" /></button> : c.label}
              </TableHead>)}
              {requireApproval && <TableHead className="sticky right-0 w-40 bg-material-table-head"><span className="sr-only">Thao tác</span></TableHead>}
            </TableRow></TableHeader>
            <TableBody>{rows.map(m => <TableRow key={m.id} data-state={selected.includes(m.id) ? "selected" : undefined} className="h-20 even:bg-muted/20">
              <TableCell className="px-4"><Checkbox aria-label={`Chọn ${m.name}`} checked={selected.includes(m.id)} onCheckedChange={v => toggle(m.id, v === true)} /></TableCell>
              {visible("name") && <TableCell><div className="flex items-center gap-3"><span className="flex size-12 shrink-0 items-center justify-center rounded border border-border bg-muted/40 text-material-action"><FileText className="size-6" /></span><button className="text-left font-medium leading-snug hover:text-material-action hover:underline" onClick={() => setDetail(m)}>{m.name}</button></div></TableCell>}
              {visible("subject") && <TableCell>{m.subject}</TableCell>}{visible("grade") && <TableCell className="whitespace-nowrap">{m.grade}</TableCell>}
              {visible("author") && <TableCell><p className="font-semibold text-material-action">{m.sharedBy}</p><p className="mt-1 leading-snug text-muted-foreground">{m.school}</p></TableCell>}
              {visible("knowledge") && <TableCell className="text-muted-foreground">—</TableCell>}
              {visible("sharedAt") && <TableCell className="whitespace-nowrap text-material-action">{m.sharedAt}</TableCell>}
              {visible("type") && <TableCell>{m.type}</TableCell>}
              {requireApproval && <TableCell className="sticky right-0 bg-card"><div className="flex justify-end gap-1.5">
                {m.status !== "rejected" && <Button size="sm" className="bg-material-reject text-primary-foreground hover:bg-material-reject/90" onClick={() => decide([m.id], "rejected")}>Từ chối</Button>}
                {m.status !== "approved" && <Button size="sm" className="bg-material-approved text-primary-foreground hover:bg-material-approved/90" onClick={() => decide([m.id], "approved")}>Duyệt</Button>}
              </div></TableCell>}
            </TableRow>)}{rows.length === 0 && <TableRow><TableCell colSpan={COLUMNS.filter(c => visible(c.key)).length + (requireApproval ? 2 : 1)} className="py-16 text-center text-muted-foreground">Không có học liệu phù hợp</TableCell></TableRow>}</TableBody>
          </Table>
          <div className="border-t border-border px-4 py-3 text-xs text-muted-foreground">Hiển thị {rows.length} / {materials.length} học liệu · Dữ liệu mẫu{!requireApproval && " · Không yêu cầu duyệt"}</div>
        </div>
      </div>
    </section>
    <Dialog open={!!detail} onOpenChange={open => { if (!open) setDetail(null); }}><DialogContent><DialogHeader><DialogTitle>{detail?.name}</DialogTitle></DialogHeader>{detail && <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-3 text-sm">
      <dt className="text-muted-foreground">Tác giả</dt><dd>{detail.sharedBy}</dd><dt className="text-muted-foreground">Đơn vị</dt><dd>{detail.school}</dd>
      <dt className="text-muted-foreground">Môn · Khối</dt><dd>{detail.subject} · {detail.grade}</dd><dt className="text-muted-foreground">Ngày chia sẻ</dt><dd>{detail.sharedAt}</dd>
      <dt className="text-muted-foreground">Loại</dt><dd>{detail.type}</dd><dt className="text-muted-foreground">Đơn vị kiến thức</dt><dd>Chưa có dữ liệu</dd>
    </dl>}</DialogContent></Dialog>
  </AppShell>;
}
