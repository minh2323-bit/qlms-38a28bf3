import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ClipboardCheck, GraduationCap, Info, Presentation, RefreshCw, Search, UserRound, Users } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/so/tai-khoan/dong-bo")({
  head: () => ({
    meta: [
      { title: "Đồng bộ dữ liệu từ CSDL cấp Sở | QLMS" },
      { name: "description", content: "Đồng bộ nhân sự, lớp, học sinh, phân công chuyên môn và tiết theo PPCT từ CSDL cấp Sở." },
      { property: "og:title", content: "Đồng bộ dữ liệu từ CSDL cấp Sở" },
      { property: "og:description", content: "Đồng bộ nhân sự, lớp, học sinh, phân công chuyên môn và tiết theo PPCT từ CSDL cấp Sở." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DepartmentSync,
});

type Filter = { label: string; column: number };
type SyncTab = { key: string; label: string; icon: typeof Users; columns: string[]; filters: Filter[]; rows: string[][] };
const ROLE_COLUMN = 3;
// Sample records the mock sync returns; nothing is read from a real CSDL.
const TABS: SyncTab[] = [
  {
    key: "staff", label: "Nhân sự", icon: Users,
    columns: ["Tài khoản", "Họ tên", "CCCD", "Vai trò", "Mã Bộ"],
    filters: [
      { label: "Tìm kiếm theo họ tên", column: 1 }, { label: "Tìm kiếm theo tài khoản", column: 0 },
      { label: "Tìm kiếm theo CCCD", column: 2 }, { label: "Tìm kiếm theo mã định danh bộ GD&ĐT", column: 4 },
    ],
    rows: [
      ["0904160459", "Nguyễn Văn Cao", "0102895093", "Lãnh đạo Sở GD&ĐT", "0102895093"],
      ["0903495516", "Nguyễn Thị Chiến", "0102895049", "Nhân viên", "0102895049"],
      ["0912004571", "Nguyễn Văn Minh", "0102895101", "Quản trị Sở", "0102895101"],
      ["0988123765", "Trần Thị Thu Hương", "0102895117", "Chuyên viên Sở GD&ĐT", "0102895117"],
      ["0977345210", "Lê Quang Vinh", "0102895124", "Chuyên viên Sở GD&ĐT", "0102895124"],
      ["0965440098", "Đặng Văn Tùng", "0102895142", "Lãnh đạo Sở GD&ĐT", "0102895142"],
    ],
  },
  {
    key: "class", label: "Lớp", icon: GraduationCap,
    columns: ["Tên lớp", "Khối", "Trường", "Giáo viên chủ nhiệm", "Sĩ số"],
    filters: [{ label: "Tìm kiếm theo tên lớp", column: 0 }, { label: "Tìm kiếm theo trường", column: 2 }],
    rows: [
      ["3A", "Khối 3", "Tiểu học Tô Hiệu", "Phùng Thúy Hằng", "42"],
      ["4A", "Khối 4", "Tiểu học Tô Hiệu", "Trần Bích Ngọc", "40"],
      ["9A1", "Khối 9", "THCS Giảng Võ", "Vũ Đức Thắng", "45"],
      ["12D2", "Khối 12", "THPT Chu Văn An", "Hoàng Thị Yến", "44"],
    ],
  },
  {
    key: "student", label: "Học sinh", icon: UserRound,
    columns: ["Mã học sinh", "Họ tên", "Ngày sinh", "Lớp", "Trường"],
    filters: [{ label: "Tìm kiếm theo họ tên", column: 1 }, { label: "Tìm kiếm theo mã học sinh", column: 0 }, { label: "Tìm kiếm theo trường", column: 4 }],
    rows: [
      ["0126004501", "Phí Song Ngân", "12/05/2016", "4A", "Tiểu học Tô Hiệu"],
      ["0126004502", "Đỗ Gia Bảo", "03/09/2016", "4A", "Tiểu học Tô Hiệu"],
      ["0126017733", "Lê Minh Anh", "21/01/2011", "9A1", "THCS Giảng Võ"],
      ["0126020918", "Trần Quốc Khánh", "17/11/2008", "12D2", "THPT Chu Văn An"],
      ["0126020919", "Ngô Thu Trang", "08/03/2008", "12D2", "THPT Chu Văn An"],
    ],
  },
  {
    key: "assignment", label: "Phân công chuyên môn", icon: ClipboardCheck,
    columns: ["Giáo viên", "Môn", "Lớp", "Trường", "Học kỳ"],
    filters: [{ label: "Tìm kiếm theo giáo viên", column: 0 }, { label: "Tìm kiếm theo môn", column: 1 }, { label: "Tìm kiếm theo trường", column: 3 }],
    rows: [
      ["Phùng Thúy Hằng", "Toán", "3A", "Tiểu học Tô Hiệu", "Học kỳ I"],
      ["Trần Bích Ngọc", "Tiếng Việt", "4A", "Tiểu học Tô Hiệu", "Học kỳ I"],
      ["Vũ Đức Thắng", "Ngữ văn", "9A1", "THCS Giảng Võ", "Học kỳ I"],
      ["Hoàng Thị Yến", "Tiếng Anh", "12D2", "THPT Chu Văn An", "Học kỳ I"],
    ],
  },
  {
    key: "ppct", label: "Tiết theo PPCT", icon: Presentation,
    columns: ["Môn", "Khối", "Tuần", "Tiết", "Tên bài"],
    filters: [{ label: "Tìm kiếm theo môn", column: 0 }, { label: "Tìm kiếm theo tên bài", column: 4 }],
    rows: [
      ["Toán", "Khối 3", "1", "1", "Ôn tập các số đến 1000"],
      ["Toán", "Khối 3", "1", "2", "Ôn tập phép cộng, phép trừ trong phạm vi 1000"],
      ["Tiếng Việt", "Khối 4", "1", "1", "Điều kì diệu"],
      ["Ngữ văn", "Khối 9", "1", "1", "Phong cách Hồ Chí Minh"],
    ],
  },
];

type SyncLog = { time: string; count: number };
const two = (n: number) => String(n).padStart(2, "0");
const stamp = (d: Date) => `${two(d.getHours())}:${two(d.getMinutes())} - ${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;

function DepartmentSync() {
  const [tabKey, setTabKey] = useState("staff");
  const [logs, setLogs] = useState<Record<string, SyncLog>>({});
  const [role, setRole] = useState("all");
  const [queries, setQueries] = useState<Record<number, string>>({});
  const tab = TABS.find((t) => t.key === tabKey) ?? TABS[0]!;
  const log = logs[tab.key];
  const synced = log ? tab.rows : [];
  const roles = [...new Set(TABS[0]!.rows.map((r) => r[ROLE_COLUMN] ?? ""))];
  const rows = synced.filter((r) =>
    (tab.key !== "staff" || role === "all" || r[ROLE_COLUMN] === role)
    && tab.filters.every((f) => (r[f.column] ?? "").toLowerCase().includes((queries[f.column] ?? "").trim().toLowerCase())));

  const syncAll = () => {
    const time = stamp(new Date());
    setLogs(Object.fromEntries(TABS.map((t) => [t.key, { time, count: t.rows.length }])));
    toast.success("Đã đồng bộ tất cả dữ liệu (dữ liệu mẫu)");
  };
  const openTab = (key: string) => { setTabKey(key); setQueries({}); setRole("all"); };

  return (
    <AppShell>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-primary">Đồng bộ dữ liệu từ CSDL cấp Sở</h1>
        <Button onClick={syncAll}><RefreshCw className="h-4 w-4" />Đồng bộ tất cả</Button>
      </div>
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Loại dữ liệu đồng bộ">
        {TABS.map((t) => {
          const active = t.key === tab.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => openTab(t.key)}
              className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm font-medium transition ${
                active ? "border-primary bg-primary text-primary-foreground" : "bg-card text-primary hover:bg-accent"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
              <span className={`rounded px-2 text-xs font-semibold ${active ? "bg-card text-primary" : "bg-muted text-foreground"}`}>
                {logs[t.key]?.count ?? "—"}
              </span>
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-md bg-accent px-3 py-2 text-foreground">
        <span className="inline-flex items-center gap-2"><Info className="h-4 w-4 text-primary" /><b>Trạng thái:</b> {log ? "Thành công" : "Chưa có log"}</span>
        <span><b>Thời gian đồng bộ:</b> {log?.time ?? "-"}</span>
        <span><b>Thông tin đồng bộ:</b> {log ? `Đã đồng bộ ${log.count} bản ghi` : "-"}</span>
      </div>
      <div className="department-grid min-h-72 rounded-md border bg-card">
        <div className="department-toolbar flex flex-wrap gap-2 rounded-t-md p-3">
          {tab.key === "staff" && (
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger className="w-full sm:w-44" aria-label="Vai trò"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Vai trò</SelectItem>
                {roles.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          {tab.filters.map((f) => (
            <div key={f.label} className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={queries[f.column] ?? ""}
                onChange={(e) => setQueries((q) => ({ ...q, [f.column]: e.target.value }))}
                placeholder={f.label}
                aria-label={f.label}
                className="pl-9"
              />
            </div>
          ))}
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">STT</TableHead>
                {tab.columns.map((c) => <TableHead key={c}>{c}</TableHead>)}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={r.join("|")}>
                  <TableCell className="text-center">{i + 1}</TableCell>
                  {r.map((cell, j) => <TableCell key={tab.columns[j] ?? j}>{cell}</TableCell>)}
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={tab.columns.length + 1} className="py-3 text-center">Không có dữ liệu.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppShell>
  );
}
