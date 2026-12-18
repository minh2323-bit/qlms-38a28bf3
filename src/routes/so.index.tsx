import { useState } from "react";
import { createFileRoute, Link, useHydrated } from "@tanstack/react-router";
import { AlertTriangle, ArrowUpRight, BarChart3, BookOpen, Check, Clock3, Download, Filter, Layers3, School, Star, Users, X } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { setMaterialStatus, useDepartment, type SharedMaterial } from "@/lib/department";
import { dashboardAnalytics, DEFAULT_DASHBOARD_FILTER, DEPARTMENT_SCHOOLS, LEVEL_OPTIONS, type DashboardFilter } from "@/lib/department-dashboard";

export const Route = createFileRoute("/so/")({
  validateSearch: (s: Record<string, unknown>): Partial<DashboardFilter> & { ranking?: string } => {
    const result: Partial<DashboardFilter> & { ranking?: string } = {};
    for (const key of ["year", "period", "month", "from", "to", "level", "unit", "ranking"] as const) if (typeof s[key] === "string") result[key] = s[key];
    return result;
  },
  head: () => ({ meta: [
    { title: "Điều hành tài nguyên & hoạt động toàn Sở | QLMS" },
    { name: "description", content: "Tổng quan học liệu, ngân hàng câu hỏi, thẩm định, đóng góp và khai thác tài nguyên toàn Sở theo thời gian, cấp học, đơn vị." },
    { property: "og:title", content: "Điều hành tài nguyên & hoạt động toàn Sở" },
    { property: "og:description", content: "Chỉ số tổng quan, xu hướng, độ phủ học liệu, xếp hạng đơn vị và hàng đợi thẩm định cấp Sở." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: DepartmentHome,
});
const fmt = (n: number) => n.toLocaleString("vi-VN", { maximumFractionDigits: 1 });
const panel = "department-panel rounded-xl border border-border bg-card p-5";
const control = "h-9 w-full rounded-md border border-input bg-background px-2 text-[13px] focus:outline-none focus:ring-2 focus:ring-ring";
const KPI = [
  { label: "Tổng học liệu trên Trục", icon: BookOpen }, { label: "Ngân hàng câu hỏi dùng chung", icon: Layers3 },
  { label: "Học liệu chờ Sở thẩm định", icon: Clock3 }, { label: "Trường tham gia đóng góp", icon: School },
  { label: "Giáo viên đóng góp tích cực", icon: Users }, { label: "Lượt khai thác & tải về", icon: Download },
];
function DepartmentHome() {
  const hydrated = useHydrated();
  const search = Route.useSearch(); const navigate = Route.useNavigate();
  const filter = { ...DEFAULT_DASHBOARD_FILTER, ...search };
  const { materials, requireApproval } = useDepartment();
  const d = dashboardAnalytics(materials, requireApproval, filter);
  const [detail, setDetail] = useState<number | null>(null);
  const [selected, setSelected] = useState<SharedMaterial | null>(null);
  const change = (key: keyof DashboardFilter, value: string) => navigate({ to: ".", search: { ...search, [key]: value } });
  const ranking = search.ranking === "inactive" ? "inactive" : "top";
  const ranks = ranking === "top" ? d.rank : d.inactive;
  const comparison = (i: number) => {
    const now = d.values[i] ?? 0, before = d.previous[i] ?? 0;
    if (!before) return now ? "Mới phát sinh · kỳ trước: 0" : "Không thay đổi so với kỳ trước";
    const value = (now - before) / before * 100;
    return `${value > 0 ? "+" : ""}${fmt(value)}% so với kỳ trước`;
  };
  const descriptions = [d.formats.map(f => `${f.type}: ${f.count}`).join(" · ") || "Chưa có học liệu được tiếp nhận",
    "Câu hỏi gốc được tiếp nhận từ bộ câu hỏi", requireApproval ? `${d.overdue} học liệu chờ quá 7 ngày` : "Không yêu cầu duyệt · chia sẻ trực tiếp",
    `${d.contributing}/${d.schools.length} trường có học liệu được tiếp nhận`, "Có học liệu hoặc câu hỏi được tiếp nhận", "Lượt xem, sao chép và giao bài từ kho Sở"];
  const maxApproved = Math.max(1, ...d.monthly.map(m => m.approved));
  const maxUsage = Math.max(1, ...d.monthly.map(m => m.usage));
  const pointX = (i: number) => 55 + (i + 0.5) * 640 / Math.max(1, d.monthly.length);
  const statusTotal = d.accepted.length + d.pending.length + d.rejected.length;
  const approvedPct = statusTotal ? d.accepted.length / statusTotal * 100 : 0;
  const pendingPct = statusTotal ? d.pending.length / statusTotal * 100 : 0;
  const decide = (m: SharedMaterial, status: "approved" | "rejected") => {
    if (!requireApproval || m.status !== "pending") return;
    setMaterialStatus(m.id, status); setSelected(null);
    toast.success(status === "approved" ? "Đã duyệt học liệu" : "Đã từ chối học liệu");
  };
  return <AppShell schoolYear={`${filter.year} - ${Number(filter.year) + 1}`} onSchoolYearChange={year => change("year", year.slice(0, 4))}>
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-wider text-exam-primary">Trung tâm điều hành cấp Sở</p><h1 className="mt-1 text-2xl font-bold">Tài nguyên & Hoạt động toàn Sở</h1><p className="mt-1 text-sm text-muted-foreground">Sở GD&ĐT Hà Nội · Năm học {filter.year}–{Number(filter.year) + 1} · Cập nhật: 16/12/2026</p></div>
      <span className="rounded-full bg-exam-warning-tint px-3 py-1.5 text-xs font-medium text-exam-warning">Dữ liệu mô phỏng</span>
    </div>
    <section className={panel} aria-label="Bộ lọc điều hành" data-testid={hydrated ? "department-dashboard-ready" : undefined}>
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold"><Filter className="size-4 text-exam-primary"/>Bộ lọc điều hành</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <label className="space-y-1 text-xs font-medium">Năm học<select className={control} aria-label="Năm học điều hành" value={filter.year} onChange={e => change("year", e.target.value)}>{[2026, 2025, 2024].map(y => <option key={y} value={y}>{y}–{y + 1}</option>)}</select></label>
        <label className="space-y-1 text-xs font-medium">Thời gian<select className={control} aria-label="Thời gian" value={filter.period} onChange={e => change("period", e.target.value)}><option value="year">Cả năm học</option><option value="semester1">Học kỳ I</option><option value="semester2">Học kỳ II</option><option value="month">Theo tháng</option><option value="custom">Khoảng ngày tùy chỉnh</option></select></label>
        <label className="space-y-1 text-xs font-medium">Cấp học<select className={control} aria-label="Cấp học" value={filter.level} onChange={e => change("level", e.target.value)}><option value="all">Tất cả cấp học</option>{LEVEL_OPTIONS.map(l => <option key={l}>{l}</option>)}</select></label>
        <label className="space-y-1 text-xs font-medium xl:col-span-2">Đơn vị trực thuộc<select className={control} aria-label="Đơn vị trực thuộc" value={filter.unit} onChange={e => change("unit", e.target.value)}><option value="all">Toàn Sở</option><optgroup label="Phòng GD&ĐT">{[...new Set(DEPARTMENT_SCHOOLS.map(s => s.office))].map(o => <option key={o}>{o}</option>)}</optgroup><optgroup label="Trường / Trung tâm">{DEPARTMENT_SCHOOLS.map(s => <option key={s.name}>{s.name}</option>)}</optgroup></select></label>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        {filter.period === "month" && <label className="flex items-center gap-2 text-xs">Tháng<input type="month" className={`${control} max-w-44`} aria-label="Tháng" value={filter.month} onChange={e => change("month", e.target.value)}/></label>}
        {filter.period === "custom" && <><label className="flex items-center gap-2 text-xs">Từ ngày<input type="date" className={control} aria-label="Từ ngày" value={filter.from} onChange={e => change("from", e.target.value)}/></label><label className="flex items-center gap-2 text-xs">Đến ngày<input type="date" className={control} aria-label="Đến ngày" value={filter.to} onChange={e => change("to", e.target.value)}/></label></>}
        <p className="text-xs text-muted-foreground">{d.validRange ? `${d.from.split("-").reverse().join("/")} – ${d.to.split("-").reverse().join("/")} · ${d.schools.length} đơn vị` : "Khoảng ngày không hợp lệ. Ngày kết thúc phải sau hoặc bằng ngày bắt đầu."}</p>
        <Button variant="ghost" size="sm" className="ml-auto" onClick={() => navigate({ to: ".", search: {} })}>Đặt lại</Button>
      </div>
    </section>
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-label="Chỉ số tổng quan">
      {KPI.map((k, i) => <button type="button" key={k.label} onClick={() => setDetail(i)} className={`${panel} group text-left transition hover:border-exam-primary/50 focus-visible:ring-2 focus-visible:ring-ring ${i === 2 && d.overdue ? "border-destructive/40 bg-destructive/5" : ""}`}>
        <div className="flex items-center justify-between gap-2"><span className="font-medium text-muted-foreground">{k.label}</span><k.icon className={`size-5 ${i === 2 && d.overdue ? "text-destructive" : "text-exam-primary"}`}/></div>
        <p className="mt-3 text-3xl font-bold text-exam-primary" data-testid={`department-kpi-${i}`}>{fmt(d.values[i] ?? 0)}{i === 3 ? "%" : ""}</p>
        <p className="mt-1 text-xs text-exam-success">{comparison(i)}</p><p className={`mt-3 text-xs ${i === 2 && d.overdue ? "font-semibold text-destructive" : "text-muted-foreground"}`}>{descriptions[i]}</p>
        <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-exam-primary">Xem chi tiết<ArrowUpRight className="size-3.5"/></span>
      </button>)}
    </div>
    <section className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 text-lg font-semibold"><BarChart3 className="size-5 text-exam-primary"/>Đóng góp & Khai thác theo thời gian</h2><div className="flex gap-4 text-xs"><span className="text-exam-primary">■ Học liệu tiếp nhận mới</span><span className="text-exam-success">● Lượt khai thác & tải về</span></div></div>
      <p className="mt-1 text-xs text-muted-foreground">Hai trục độc lập: học liệu (trái) và lượt khai thác (phải). Thời điểm tiếp nhận mô phỏng theo ngày chia sẻ.</p>
      <div className="mt-3 overflow-x-auto"><svg viewBox="0 0 760 235" className="h-60 w-full min-w-[650px]" role="img" aria-label="Biểu đồ đóng góp và khai thác theo tháng">
        {[0, 1, 2, 3, 4].map(t => <g key={t}><line x1="55" x2="695" y1={180 - t * 38} y2={180 - t * 38} stroke="var(--border)"/><text x="45" y={184 - t * 38} textAnchor="end" fontSize="11" fill="var(--muted-foreground)">{fmt(maxApproved * t / 4)}</text><text x="705" y={184 - t * 38} fontSize="11" fill="var(--muted-foreground)">{fmt(maxUsage * t / 4)}</text></g>)}
        {d.monthly.map((m, i) => <g key={m.month}><title>{`${m.month}: ${m.approved} học liệu; ${fmt(m.usage)} lượt`}</title><rect x={pointX(i) - 12} y={180 - m.approved / maxApproved * 152} width="24" height={m.approved / maxApproved * 152} rx="3" fill="var(--exam-primary)"/><text x={pointX(i)} y="206" textAnchor="middle" fontSize="11" fill="var(--muted-foreground)">{m.month.slice(5)}/{m.month.slice(2, 4)}</text></g>)}
        <polyline points={d.monthly.map((m, i) => `${pointX(i)},${180 - m.usage / maxUsage * 152}`).join(" ")} fill="none" stroke="var(--exam-success)" strokeWidth="2.5"/>
        {d.monthly.map((m, i) => <circle key={m.month} cx={pointX(i)} cy={180 - m.usage / maxUsage * 152} r="4" fill="var(--exam-success)"/>)}
      </svg></div>
    </section>
    <div className="grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
      <section className={`${panel} min-w-0`}><h2 className="text-lg font-semibold">Độ phủ học liệu & Câu hỏi</h2><p className="mt-1 mb-4 text-xs text-muted-foreground">Theo khối 1–12 và môn học · mỗi ô: học liệu / câu hỏi. Ô trống cần bổ sung.</p>
        <div className="overflow-x-auto"><table data-plain className="w-full text-center text-xs"><thead><tr><th className="p-2 text-left">Khối</th>{(d.subjects.length ? d.subjects : ["Chưa có môn"]).map(s => <th key={s} className="min-w-20 p-2">{s}</th>)}</tr></thead><tbody>{d.coverage.map(row => <tr key={row.grade}><th className="whitespace-nowrap p-2 text-left font-medium">Lớp {row.grade}</th>{row.cells.length ? row.cells.map(c => <td key={c.subject} className="p-1"><span className={`block rounded p-2 ${c.resources ? "bg-exam-tint font-semibold text-exam-primary" : "bg-muted text-muted-foreground"}`}>{c.resources || c.questions ? `${c.resources} / ${c.questions}` : "—"}</span></td>) : <td className="text-muted-foreground">—</td>}</tr>)}</tbody></table></div>
      </section>
      <section className={panel}><h2 className="text-lg font-semibold">Chất lượng & Trạng thái kiểm duyệt</h2><p className="mt-1 text-xs text-muted-foreground">{requireApproval ? "Yêu cầu duyệt học liệu đang bật" : "Không yêu cầu duyệt · tất cả học liệu được chia sẻ ngay"}</p>
        <div className="mx-auto my-5 flex size-40 items-center justify-center rounded-full" role="img" aria-label={`Trạng thái: ${d.accepted.length} đã tiếp nhận, ${d.pending.length} chờ duyệt, ${d.rejected.length} từ chối`} style={{ background: statusTotal ? `conic-gradient(var(--exam-success) 0% ${approvedPct}%, var(--exam-warning) ${approvedPct}% ${approvedPct + pendingPct}%, var(--destructive) ${approvedPct + pendingPct}% 100%)` : "var(--muted)" }}><div className="flex size-28 flex-col items-center justify-center rounded-full bg-card"><strong className="text-3xl">{statusTotal}</strong><span className="text-xs text-muted-foreground">học liệu</span></div></div>
        <div className="space-y-2 text-sm">{[["Đã tiếp nhận", d.accepted.length, "text-exam-success"], ["Chờ duyệt", d.pending.length, "text-exam-warning"], ["Từ chối", d.rejected.length, "text-destructive"]].map(([label, value, cls]) => <div key={label} className="flex justify-between"><span className={String(cls)}>● {label}</span><strong>{value} <span className="font-normal text-muted-foreground">({fmt(statusTotal ? Number(value) / statusTotal * 100 : 0)}%)</span></strong></div>)}</div>
        {requireApproval && <div className="mt-5 border-t pt-3"><h3 className="text-sm font-semibold">Lý do từ chối phổ biến</h3><p className="mt-2 text-xs text-muted-foreground">{d.rejected.length ? `Có ${d.rejected.length} học liệu từ chối; dữ liệu hiện tại chưa ghi nhận lý do. Không suy đoán nguyên nhân.` : "Chưa có học liệu bị từ chối trong kỳ."}</p></div>}
      </section>
    </div>
    <section className={panel} id="department-ranking"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Xếp hạng & Thi đua giữa các đơn vị</h2><div role="tablist" aria-label="Bảng đơn vị" className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">{[["top", "Đóng góp chất lượng"], ["inactive", "Chưa phát sinh dữ liệu"]].map(([key, label]) => <button role="tab" key={key} aria-selected={ranking === key} onClick={() => navigate({ to: ".", search: { ...search, ranking: key } })} className={`rounded-md px-3 py-2 text-xs font-medium ${ranking === key ? "bg-card text-exam-primary shadow-xs" : "text-muted-foreground"}`}>{label}{key === "inactive" ? ` (${d.inactive.length})` : ""}</button>)}</div></div>
      <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-[13px]"><thead className="bg-muted text-muted-foreground"><tr>{["Hạng", "Trường / Đơn vị", "Học liệu gửi lên", "Được tiếp nhận", "Tỷ lệ duyệt", "GV tham gia", ...(ranking === "inactive" ? ["Cảnh báo"] : [])].map(c => <th key={c} className="p-3 font-medium">{c}</th>)}</tr></thead><tbody>{ranks.map((s, i) => <tr key={s.name} className="border-b border-border"><td className="p-3 font-semibold text-exam-primary">{i + 1}</td><td className="p-3"><p className="font-medium">{s.name}</p><p className="text-xs text-muted-foreground">{s.office}</p></td><td className="p-3">{s.sent}</td><td className="p-3 text-exam-success">{s.approved}</td><td className="p-3">{fmt(s.rate)}%</td><td className="p-3">{s.teachers}</td>{ranking === "inactive" && <td className="p-3 text-exam-warning">{!s.sent ? "Chưa gửi học liệu" : "Chưa khai thác kho Sở"}</td>}</tr>)}</tbody></table>{!ranks.length && <p className="py-8 text-center text-sm text-muted-foreground">Không có đơn vị phù hợp.</p>}</div>
    </section>
    <div className="grid gap-4 xl:grid-cols-2">
      <section className={panel}><div className="flex items-center justify-between gap-2"><h2 className="text-lg font-semibold">Học liệu mới cần thẩm định</h2><Link to="/so/hoc-lieu" className="shrink-0 text-xs font-semibold text-exam-primary">Xem tất cả →</Link></div>
        {d.overdue > 0 && <p className="mt-3 flex items-center gap-2 rounded-md bg-destructive/10 p-2 text-xs font-medium text-destructive"><AlertTriangle className="size-4"/>{d.overdue} học liệu chờ duyệt quá 7 ngày</p>}
        <div className="mt-3 divide-y divide-border">{d.recent.map(m => <div key={m.id} className="py-3"><p className="font-medium">{m.name}</p><p className="mt-1 text-xs text-muted-foreground">{m.subject} · {m.grade} · {m.school} · {m.sharedAt}</p><div className="mt-2 flex gap-2"><Button size="sm" variant="outline" onClick={() => setSelected(m)}>Xem</Button><Button size="sm" className="bg-exam-success text-white" onClick={() => decide(m, "approved")}><Check className="size-3.5"/>Duyệt</Button></div></div>)}</div>
        {!d.recent.length && <p className="py-8 text-center text-sm text-muted-foreground">{requireApproval ? "Không có học liệu chờ thẩm định trong kỳ." : "Không yêu cầu thẩm định. Bật yêu cầu duyệt trong Cấu hình."}</p>}
      </section>
      <section className={panel}><h2 className="text-lg font-semibold">Top 5 học liệu được khai thác nhiều nhất</h2><p className="mt-1 text-xs text-muted-foreground">Theo kỳ đang chọn · lượt khai thác và đánh giá sao là dữ liệu mô phỏng</p><ol className="mt-3 divide-y divide-border">{d.trending.map((m, i) => <li key={m.id} className="flex gap-3 py-3"><span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-exam-tint text-sm font-bold text-exam-primary">{i + 1}</span><div className="min-w-0 flex-1"><button className="text-left font-medium hover:text-exam-primary" onClick={() => setSelected(m)}>{m.name}</button><p className="mt-1 text-xs text-muted-foreground">{m.school} · {m.subject} · {m.grade}</p><p className="mt-2 flex flex-wrap gap-3 text-xs"><span>{fmt(d.metrics(m).views + d.metrics(m).downloads)} lượt khai thác</span><span>{fmt(d.metrics(m).downloads)} lượt sao chép/tải</span><span className="inline-flex items-center gap-1 text-exam-warning"><Star className="size-3 fill-current"/>{d.metrics(m).rating.toFixed(1)}/5</span></p></div></li>)}</ol>{!d.trending.length && <p className="py-8 text-center text-sm text-muted-foreground">Chưa có học liệu được khai thác trong kỳ.</p>}</section>
    </div>
    <Dialog open={detail !== null} onOpenChange={open => { if (!open) setDetail(null); }}><DialogContent className="max-h-[85vh] max-w-3xl overflow-y-auto"><DialogHeader><DialogTitle>{detail !== null ? KPI[detail]?.label : "Chi tiết chỉ số"}</DialogTitle><DialogDescription>Dữ liệu cùng phạm vi bộ lọc: {d.from} – {d.to}. Các số khai thác và câu hỏi là dữ liệu mô phỏng.</DialogDescription></DialogHeader>
      {detail === 3 || detail === 4 ? <div className="space-y-3">{d.rank.filter(s => s.approved > 0).map(s => <div key={s.name} className="flex justify-between border-b py-2 text-sm"><span>{s.name}</span><span>{s.approved} học liệu · {s.teachers} giáo viên</span></div>)}{!d.contributing && <p className="text-sm text-muted-foreground">Chưa có đóng góp được tiếp nhận.</p>}</div> : <div className="space-y-3">{(detail === 2 ? d.pending : detail === 1 ? d.accepted.filter(m => d.metrics(m).questions) : d.accepted).map(m => <div key={m.id} className="border-b py-2 text-sm"><button className="font-semibold text-exam-primary" onClick={() => { setDetail(null); setSelected(m); }}>{m.name}</button><p className="mt-1 text-xs text-muted-foreground">{m.school} · {m.subject} · {m.grade}{detail === 1 ? ` · ${d.metrics(m).questions} câu hỏi` : detail === 5 ? ` · ${fmt(d.metrics(m).views + d.metrics(m).downloads)} lượt` : ""}</p></div>)}{!(detail === 2 ? d.pending : detail === 1 ? d.accepted.filter(m => d.metrics(m).questions) : d.accepted).length && <p className="text-sm text-muted-foreground">Chưa có dữ liệu phù hợp.</p>}</div>}
      <Link to="/so/hoc-lieu" className="mt-2 text-sm font-semibold text-exam-primary">Đến Quản lý học liệu →</Link>
    </DialogContent></Dialog>
    <Dialog open={selected !== null} onOpenChange={open => { if (!open) setSelected(null); }}><DialogContent><DialogHeader><DialogTitle>{selected?.name}</DialogTitle><DialogDescription>Thông tin học liệu do trường chia sẻ</DialogDescription></DialogHeader>{selected && <><div className="space-y-2 text-sm"><p>Loại: {selected.type}</p><p>Môn / Khối: {selected.subject} · {selected.grade}</p><p>Trường gửi: {selected.school}</p><p>Người chia sẻ: {selected.sharedBy}</p><p>Ngày gửi: {selected.sharedAt}</p><p>Trạng thái: {!requireApproval || selected.status === "approved" ? "Đã tiếp nhận" : selected.status === "pending" ? "Chờ duyệt" : "Từ chối"}</p></div>{requireApproval && selected.status === "pending" && <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => decide(selected, "rejected")}><X className="size-4"/>Từ chối</Button><Button className="bg-exam-success text-white" onClick={() => decide(selected, "approved")}><Check className="size-4"/>Duyệt học liệu</Button></div>}</>}</DialogContent></Dialog>
  </AppShell>;
}
