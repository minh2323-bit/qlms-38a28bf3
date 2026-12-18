import { useState } from "react";
import { createFileRoute, useHydrated } from "@tanstack/react-router";
import {
  ArrowDownUp, BookOpen, Eye, LayoutGrid, List, MessageSquare, PanelLeftClose, PanelLeftOpen, Search, ThumbsUp,
} from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useDepartment } from "@/lib/department";
import { filterLibrary, libraryItems, sortLibrary, type LibraryItem, type LibrarySort } from "@/lib/department-library";
import thumb1 from "@/assets/thumb-phan-so.jpg";
import thumb2 from "@/assets/thumb-hinh-hoc.jpg";
import thumb3 from "@/assets/thumb-so-tu-nhien.jpg";
import thumb4 from "@/assets/thumb-do-luong.jpg";
import thumb5 from "@/assets/thumb-so-thap-phan.jpg";
import thumb6 from "@/assets/thumb-phan-tram.jpg";

const THUMBS = [thumb1, thumb2, thumb3, thumb4, thumb5, thumb6];
const KEYS = ["q", "grade", "subject", "chapter", "sort", "direction", "view"];
const SORTS: { value: LibrarySort; label: string }[] = [
  { value: "date", label: "Ngày đăng" }, { value: "views", label: "Lượt xem" }, { value: "name", label: "Tên học liệu" },
];

export const Route = createFileRoute("/so/kho-hoc-lieu")({
  validateSearch: (search: Record<string, unknown>): {
    q?: string; grade?: string; subject?: string; chapter?: string; sort?: string; direction?: string; view?: string;
  } => Object.fromEntries(Object.entries(search).filter(([key, value]) => KEYS.includes(key) && typeof value === "string" && value !== "")),
  head: () => ({ meta: [
    { title: "Kho học liệu cấp Sở | QLMS" },
    { name: "description", content: "Kho học liệu số dùng chung của Sở: tra cứu học liệu các trường chia sẻ theo khối, môn và chương." },
    { property: "og:title", content: "Kho học liệu cấp Sở" },
    { property: "og:description", content: "Tra cứu học liệu các trường trong Sở chia sẻ theo khối, môn và chương." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: DepartmentLibrary,
});

const thumbOf = (m: LibraryItem) => THUMBS[(Number(m.id.replace(/\D/g, "")) || 0) % THUMBS.length] ?? thumb1;

function DepartmentLibrary() {
  const { requireApproval, materials } = useDepartment();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const hydrated = useHydrated();
  const [panel, setPanel] = useState(true);
  const [chapterQuery, setChapterQuery] = useState("");
  const [detail, setDetail] = useState<LibraryItem | null>(null);

  const all = libraryItems(materials, requireApproval);
  const update = (patch: Partial<typeof search>) => {
    void navigate({
      to: ".", replace: true,
      search: (prev) => Object.fromEntries(Object.entries({ ...prev, ...patch }).filter(([, v]) => v)),
    });
  };
  const sort: LibrarySort = search.sort === "views" || search.sort === "name" ? search.sort : "date";
  const ascending = search.direction === "asc";
  const list = search.view === "list";
  const grades = [...new Set(all.map((m) => m.grade))].sort((a, b) => a.localeCompare(b, "vi", { numeric: true }));
  const inGrade = filterLibrary(all, search.grade ? { grade: search.grade } : {});
  const subjects = [...new Set(inGrade.map((m) => m.subject))];
  // The chapter list follows the chosen Khối and Môn, like the tree in the reference.
  const scoped = filterLibrary(inGrade, search.subject ? { subject: search.subject } : {});
  const chapters = [...new Set(scoped.map((m) => m.chapter))]
    .filter((c) => c.toLowerCase().includes(chapterQuery.trim().toLowerCase()))
    .sort((a, b) => a.localeCompare(b, "vi"));
  const rows = sortLibrary(filterLibrary(all, search), sort, ascending);
  const tab = (active: boolean) =>
    `flex shrink-0 items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition ${active ? "border-primary bg-card text-primary" : "border-border bg-card text-foreground hover:bg-muted"}`;

  return (
    <AppShell>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-exam-primary">Học liệu số</p>
        <h1 className="text-2xl font-bold">Kho học liệu</h1>
        <p className="text-sm text-muted-foreground">
          {requireApproval ? "Học liệu các trường chia sẻ đã được Sở duyệt" : "Toàn bộ học liệu các trường trong Sở chia sẻ"} · {all.length} học liệu
        </p>
      </div>

      <div className="flex items-center gap-2" data-testid={hydrated ? "department-library-ready" : undefined}>
        <Select value={search.grade ?? "all"} onValueChange={(v) => update({ grade: v === "all" ? "" : v, subject: "", chapter: "" })}>
          <SelectTrigger className="w-32 shrink-0" aria-label="Khối"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả khối</SelectItem>
            {grades.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
          </SelectContent>
        </Select>
        <div className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Môn học">
          <button type="button" role="tab" aria-selected={!search.subject} className={tab(!search.subject)} onClick={() => update({ subject: "", chapter: "" })}>
            <BookOpen className="h-4 w-4" />Tất cả môn
          </button>
          {subjects.map((s) => (
            <button key={s} type="button" role="tab" aria-selected={search.subject === s} className={tab(search.subject === s)} onClick={() => update({ subject: s, chapter: "" })}>
              <BookOpen className="h-4 w-4" />{s}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-[auto_minmax(0,1fr)]">
        {panel && (
          <aside className="h-fit w-full rounded-xl border bg-card p-3 md:w-60" aria-label="Chương">
            <div className="relative">
              <Input value={chapterQuery} onChange={(e) => setChapterQuery(e.target.value)} placeholder="Tìm chương..." aria-label="Tìm chương" className="pr-9" />
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            <ul className="mt-3 space-y-1">
              {chapters.map((c) => {
                const active = search.chapter === c;
                return (
                  <li key={c}>
                    <button
                      type="button" aria-pressed={active} onClick={() => update({ chapter: active ? "" : c })}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2 py-2 text-left text-sm uppercase transition ${active ? "bg-accent font-semibold text-primary" : "hover:bg-muted"}`}
                    >
                      <span className="min-w-0 flex-1">{c}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{scoped.filter((m) => m.chapter === c).length}</span>
                    </button>
                  </li>
                );
              })}
              {chapters.length === 0 && <li className="px-2 py-4 text-sm text-muted-foreground">Không có chương phù hợp</li>}
            </ul>
          </aside>
        )}

        <section className={`min-w-0 space-y-4 ${panel ? "" : "md:col-span-2"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="icon" title={panel ? "Ẩn danh sách chương" : "Hiện danh sách chương"} aria-label={panel ? "Ẩn danh sách chương" : "Hiện danh sách chương"} onClick={() => setPanel((p) => !p)}>
              {panel ? <PanelLeftClose /> : <PanelLeftOpen />}
            </Button>
            <div className="relative min-w-48 flex-1 sm:max-w-sm">
              <Input value={search.q ?? ""} onChange={(e) => update({ q: e.target.value })} placeholder="Tìm học liệu..." aria-label="Tìm học liệu" className="pr-9" />
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Select value={sort} onValueChange={(v) => update({ sort: v === "date" ? "" : v })}>
                <SelectTrigger className="w-36" aria-label="Sắp xếp theo"><SelectValue /></SelectTrigger>
                <SelectContent>{SORTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
              </Select>
              <Button variant="outline" size="icon" title={ascending ? "Đang xếp tăng dần" : "Đang xếp giảm dần"} aria-label="Đổi chiều sắp xếp" onClick={() => update({ direction: ascending ? "" : "asc" })}>
                <ArrowDownUp />
              </Button>
              <div className="flex overflow-hidden rounded-md border bg-card" role="group" aria-label="Kiểu hiển thị">
                <button type="button" aria-label="Dạng lưới" aria-pressed={!list} onClick={() => update({ view: "" })} className={`p-2 ${!list ? "text-primary" : "text-muted-foreground"}`}><LayoutGrid className="h-4 w-4" /></button>
                <button type="button" aria-label="Dạng danh sách" aria-pressed={list} onClick={() => update({ view: "list" })} className={`border-l p-2 ${list ? "text-primary" : "text-muted-foreground"}`}><List className="h-4 w-4" /></button>
              </div>
            </div>
          </div>

          {rows.length === 0 && <p className="rounded-xl border bg-card py-16 text-center text-muted-foreground">Không có học liệu phù hợp</p>}
          <ul className={list ? "space-y-2" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"}>
            {rows.map((m, i) => (
              <li key={m.id}>
                <button
                  type="button" onClick={() => setDetail(m)}
                  className={`w-full overflow-hidden rounded-xl border bg-card text-left transition hover:border-primary hover:shadow-md ${list ? "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 p-2 sm:grid-cols-[auto_minmax(0,1fr)_auto]" : "flex h-full flex-col"}`}
                >
                  <img
                    src={thumbOf(m)} alt="" width={640} height={384} {...(i < 3 ? {} : { loading: "lazy" as const })}
                    className={list ? "h-16 w-24 rounded-md object-cover" : "aspect-[5/3] w-full object-cover"}
                  />
                  <div className={list ? "min-w-0" : "flex flex-1 flex-col p-3"}>
                    <p className="text-sm font-semibold text-muted-foreground">{m.sharedBy}</p>
                    <p className={`font-semibold ${list ? "truncate" : "mt-1 text-base"}`}>{m.name}</p>
                    <p className={`text-sm text-muted-foreground ${list ? "truncate" : "mt-1"}`}>Chia sẻ của {m.school}</p>
                    {!list && <Meta m={m} className="mt-auto border-t pt-3" />}
                  </div>
                  {list && <Meta m={m} className="col-span-2 sm:col-span-1" />}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <Dialog open={!!detail} onOpenChange={(o) => !o && setDetail(null)}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader><DialogTitle>{detail?.name}</DialogTitle></DialogHeader>
          {detail && (
            <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
              {[["Loại", detail.type], ["Môn", detail.subject], ["Khối", detail.grade], ["Chương", detail.chapter], ["Tác giả", detail.sharedBy], ["Đơn vị", detail.school], ["Ngày đăng", detail.sharedAt]].map(([k, v]) => (
                <div key={k} className="contents"><dt className="text-muted-foreground">{k}</dt><dd className="font-medium">{v}</dd></div>
              ))}
            </dl>
          )}
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}

function Meta({ m, className }: { m: LibraryItem; className: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-2 text-xs ${className}`}>
      <span className="rounded bg-muted px-2 py-0.5 font-medium">{m.subject}</span>
      <span className="rounded bg-muted px-2 py-0.5 font-medium">{m.grade}</span>
      <span className="ml-auto flex items-center gap-3 text-muted-foreground">
        <span className="flex items-center gap-1" title="Lượt xem"><Eye className="h-3.5 w-3.5" />{m.views}</span>
        <span className="flex items-center gap-1" title="Bình luận"><MessageSquare className="h-3.5 w-3.5" />{m.comments}</span>
        <span className="flex items-center gap-1" title="Lượt thích"><ThumbsUp className="h-3.5 w-3.5" />{m.likes}</span>
      </span>
    </div>
  );
}
