import { useState } from "react";
import { getRouteApi, Link, useHydrated } from "@tanstack/react-router";
import { Check, Filter, Plus, Search, Undo2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  APPROVAL_LABEL, examProgress, filterDepartmentExams, setDepartmentExamApproval, useDepartmentExams,
  type DepartmentExamApproval, type DepartmentExamFilter, type DepartmentExamKind,
} from "@/lib/department-exams";

const route = getRouteApi("/so/ky-thi/$section");
type Draft = Omit<DepartmentExamFilter, "q">;
const FIELDS = ["grade", "subject", "chapter", "from", "to", "status"] as const;

const NUMBERS = [
  { key: "participants", label: "Thí sinh" }, { key: "originalPapers", label: "Đề thi gốc" }, { key: "shuffledPapers", label: "Đề hoán vị" },
  { key: "graders", label: "Người chấm" }, { key: "proctors", label: "Người giám sát" },
] as const;
const APPROVAL_CLS: Record<DepartmentExamApproval, string> = {
  approved: "bg-exam-success-tint text-exam-success",
  pending: "bg-exam-warning-tint text-exam-warning",
};
const day = (iso: string) => iso.split("-").reverse().join("/");
const count = (n: number) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
const pick = (source: DepartmentExamFilter): Draft =>
  Object.fromEntries(FIELDS.flatMap((k) => (source[k] ? [[k, source[k]]] : [])));

export function DepartmentExamsPage({ kind, title, subtitle }: { kind: DepartmentExamKind; title: string; subtitle: string }) {
  const exams = useDepartmentExams();
  const search = route.useSearch();
  const navigate = route.useNavigate();
  const hydrated = useHydrated();
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<Draft>({});

  const own = exams.filter((e) => e.kind === kind);
  const rows = filterDepartmentExams(exams, kind, search);
  const chosen = rows.filter((e) => selected.includes(e.id)).map((e) => e.id);
  const applied = FIELDS.filter((k) => search[k]).length;
  const grades = [...new Set(own.map((e) => e.grade))].sort((a, b) => Number(a) - Number(b));
  const subjects = [...new Set(own.flatMap((e) => e.subjects))];
  // Chương options follow the Khối and Môn already picked in the panel.
  const chapters = [...new Set(own
    .filter((e) => (!draft.grade || e.grade === draft.grade) && (!draft.subject || e.subjects.includes(draft.subject)))
    .map((e) => e.chapter))];

  const setField = (key: keyof Draft, value: string) => setDraft((d) => {
    const next: Draft = { ...d, [key]: value };
    if (key !== "chapter" && key !== "from" && key !== "to" && key !== "status") delete next.chapter;
    if (!value) delete next[key];
    return next;
  });
  const apply = () => {
    setSelected([]);
    setOpen(false);
    void navigate({ to: ".", search: { ...(search.q ? { q: search.q } : {}), ...draft }, replace: true });
  };
  const decide = (approval: DepartmentExamApproval) => {
    if (!chosen.length) { toast.error("Vui lòng chọn ít nhất một kỳ thi"); return; }
    const changed = setDepartmentExamApproval(chosen, approval);
    setSelected([]);
    if (!changed) toast.info(approval === "approved" ? "Các kỳ thi đã chọn đều đã được duyệt" : "Các kỳ thi đã chọn đều chưa duyệt");
    else toast.success(approval === "approved" ? `Đã duyệt ${changed} kỳ thi` : `Đã bỏ duyệt ${changed} kỳ thi`);
  };
  const field = (id: keyof Draft, label: string, options: { value: string; label: string }[]) => (
    <div className="space-y-1.5">
      <Label htmlFor={`exam-filter-${id}`}>{label}</Label>
      <Select value={draft[id] ?? ""} onValueChange={(v) => setField(id, v)}>
        <SelectTrigger id={`exam-filter-${id}`} className="w-full"><SelectValue placeholder={label} /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );

  return (
    <>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-exam-primary">Kỳ thi cấp Sở</p>
        <h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-sm text-muted-foreground">{subtitle}</p>
      </div>
      <div className="rounded-xl border bg-card" data-testid={hydrated ? "department-exams-ready" : undefined}>
        <div className="department-toolbar flex flex-wrap items-center gap-2 rounded-t-xl p-4">
          <div className="relative min-w-52 flex-1 sm:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search.q ?? ""} placeholder="Tìm tên kỳ thi" aria-label="Tìm tên kỳ thi" className="pl-9"
              onChange={(e) => { setSelected([]); void navigate({ to: ".", search: (prev) => { const { q: _q, ...rest } = prev; return e.target.value ? { ...rest, q: e.target.value } : rest; }, replace: true }); }}
            />
          </div>
          <Button variant="outline" onClick={() => { setDraft(pick(search)); setOpen(true); }}>
            <Filter />Bộ lọc{applied > 0 && <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{applied}</span>}
          </Button>
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <Button variant="outline" className="border-material-reject text-material-reject hover:bg-material-reject/10 hover:text-material-reject" onClick={() => decide("pending")}><Undo2 />Bỏ duyệt</Button>
            <Button className="bg-material-approved text-primary-foreground hover:bg-material-approved/90" onClick={() => decide("approved")}><Check />Duyệt</Button>
            <Button asChild className="ml-2"><Link to="/so/ky-thi/tao-moi/$kind" params={{ kind: kind === "official" ? "chinh-thuc" : "on-tap" }}><Plus />Tạo kỳ thi</Link></Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table className="min-w-[1160px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    aria-label="Chọn tất cả kỳ thi" checked={rows.length > 0 && chosen.length === rows.length}
                    onCheckedChange={(v) => setSelected(v ? rows.map((e) => e.id) : [])}
                  />
                </TableHead>
                <TableHead className="w-12 text-center">STT</TableHead>
                <TableHead>Tên kỳ thi</TableHead><TableHead>Trạng thái</TableHead><TableHead>Thời gian tổ chức</TableHead>
                <TableHead>Chương</TableHead><TableHead className="text-center">Số trường tham gia</TableHead>
                {NUMBERS.map((c) => <TableHead key={c.key} className="text-center">{c.label}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e, i) => (
                <TableRow key={e.id} data-state={selected.includes(e.id) ? "selected" : undefined}>
                  <TableCell>
                    <Checkbox
                      aria-label={`Chọn ${e.name}`} checked={selected.includes(e.id)}
                      onCheckedChange={(v) => setSelected((prev) => (v ? [...prev, e.id] : prev.filter((id) => id !== e.id)))}
                    />
                  </TableCell>
                  <TableCell className="text-center">{i + 1}</TableCell>
                  <TableCell>
                    <p className="font-semibold text-exam-primary">{e.name}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Khối {e.grade} · {e.subjects.join(", ")}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${APPROVAL_CLS[e.approval]}`}>{APPROVAL_LABEL[e.approval]}</span>
                    <p className="mt-1 text-xs text-muted-foreground">{examProgress(e)}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <p className="font-semibold">{e.start ? day(e.start) : "—"}</p>
                    {e.end && e.end !== e.start && <p className="mt-0.5 text-xs text-muted-foreground">đến {day(e.end)}</p>}
                  </TableCell>
                  <TableCell>{e.chapter || "—"}</TableCell>
                  <TableCell className="department-table-number">{count(e.schools)}</TableCell>
                  {NUMBERS.map((c) => <TableCell key={c.key} className="department-table-number">{count(e[c.key])}</TableCell>)}
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={12} className="py-10 text-center text-muted-foreground">Không có kỳ thi phù hợp</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="flex w-full flex-col gap-0 sm:max-w-sm" aria-describedby={undefined}>
          <SheetHeader className="border-b pb-3"><SheetTitle className="flex items-center gap-2"><Filter className="h-4 w-4" />Bộ lọc</SheetTitle></SheetHeader>
          <div className="flex-1 space-y-4 overflow-y-auto py-4">
            {field("grade", "Khối", grades.map((g) => ({ value: g, label: `Khối ${g}` })))}
            {field("subject", "Môn", subjects.map((s) => ({ value: s, label: s })))}
            {field("chapter", "Chương", chapters.map((c) => ({ value: c, label: c })))}
            <fieldset className="space-y-1.5">
              <legend className="mb-1.5 text-sm font-medium">Thời gian tổ chức</legend>
              <div className="grid grid-cols-2 gap-2">
                <Input type="date" aria-label="Từ ngày" value={draft.from ?? ""} {...(draft.to ? { max: draft.to } : {})} onChange={(e) => setField("from", e.target.value)} />
                <Input type="date" aria-label="Đến ngày" value={draft.to ?? ""} {...(draft.from ? { min: draft.from } : {})} onChange={(e) => setField("to", e.target.value)} />
              </div>
            </fieldset>
            {field("status", "Trạng thái", (["pending", "approved"] as const).map((s) => ({ value: s, label: APPROVAL_LABEL[s] })))}
          </div>
          <SheetFooter className="grid grid-cols-2 gap-2 border-t pt-4 sm:space-x-0">
            <Button variant="outline" onClick={() => setDraft({})}>Đặt lại</Button>
            <Button className="bg-exam-primary text-primary-foreground hover:bg-exam-primary/90" onClick={apply}><Search />Tìm kiếm</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  );
}
