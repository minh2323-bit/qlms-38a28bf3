import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/so/tai-khoan/nhat-ky")({
  head: () => ({
    meta: [
      { title: "Nhật ký hoạt động cấp Sở | QLMS" },
      { name: "description", content: "Nhật ký thao tác của các tài khoản cấp Sở: thời gian, người thực hiện, chức năng và nội dung." },
      { property: "og:title", content: "Nhật ký hoạt động cấp Sở" },
      { property: "og:description", content: "Nhật ký thao tác của các tài khoản cấp Sở theo thời gian, chức năng và nội dung." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ActivityLog,
});

type Entry = { time: string; username: string; name: string; module: string; action: string; detail: string };
const LOG: Entry[] = [
  { time: "09:42 - 17/12/2026", username: "0912004571", name: "Nguyễn Văn Minh", module: "Quản lý học liệu", action: "Duyệt", detail: "Duyệt học liệu được chia sẻ từ Tiểu học Tô Hiệu" },
  { time: "09:15 - 17/12/2026", username: "0912004571", name: "Nguyễn Văn Minh", module: "Cấu hình", action: "Cập nhật", detail: "Bật yêu cầu duyệt học liệu chia sẻ" },
  { time: "16:30 - 16/12/2026", username: "0988123765", name: "Trần Thị Thu Hương", module: "Kỳ thi cấp Sở", action: "Thêm mới", detail: "Tạo đề khảo sát Toán 9 – Mã 101" },
  { time: "14:08 - 16/12/2026", username: "0977345210", name: "Lê Quang Vinh", module: "Quản lý học liệu", action: "Từ chối", detail: "Từ chối học liệu được chia sẻ từ THCS Giảng Võ" },
  { time: "10:51 - 16/12/2026", username: "0912004571", name: "Nguyễn Văn Minh", module: "Tài khoản nhân sự", action: "Phân quyền", detail: "Gán vai trò Chuyên viên Sở GD&ĐT cho Lê Quang Vinh" },
  { time: "08:20 - 16/12/2026", username: "0912004571", name: "Nguyễn Văn Minh", module: "Đồng bộ CSDL", action: "Đồng bộ", detail: "Đồng bộ tất cả dữ liệu từ CSDL cấp Sở" },
  { time: "15:47 - 15/12/2026", username: "0965440098", name: "Đặng Văn Tùng", module: "Trang chủ", action: "Đăng nhập", detail: "Đăng nhập hệ thống" },
  { time: "11:02 - 15/12/2026", username: "0988123765", name: "Trần Thị Thu Hương", module: "Tài khoản nhân sự", action: "Đổi mật khẩu", detail: "Đổi mật khẩu tài khoản 0903495516" },
];
const MODULES = [...new Set(LOG.map((e) => e.module))];

function ActivityLog() {
  const [query, setQuery] = useState("");
  const [module, setModule] = useState("all");
  const q = query.trim().toLowerCase();
  const rows = LOG.filter((e) => (module === "all" || e.module === module)
    && `${e.username} ${e.name} ${e.action} ${e.detail}`.toLowerCase().includes(q));
  return (
    <AppShell>
      <h1 className="text-2xl font-bold">Nhật ký hoạt động</h1>
      <div className="department-grid rounded-md border bg-card">
        <div className="department-toolbar flex flex-wrap gap-2 rounded-t-md p-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm tài khoản, họ tên, nội dung" aria-label="Tìm nhật ký" className="pl-9" />
          </div>
          <Select value={module} onValueChange={setModule}>
            <SelectTrigger className="w-full sm:w-56" aria-label="Chức năng"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả chức năng</SelectItem>
              {MODULES.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <Table className="min-w-[900px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-14">STT</TableHead><TableHead>Thời gian</TableHead><TableHead>Tài khoản</TableHead>
                <TableHead>Họ tên</TableHead><TableHead>Chức năng</TableHead><TableHead>Hành động</TableHead><TableHead>Nội dung</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((e, i) => (
                <TableRow key={`${e.time}-${e.username}`}>
                  <TableCell className="text-center">{i + 1}</TableCell>
                  <TableCell className="whitespace-nowrap">{e.time}</TableCell>
                  <TableCell>{e.username}</TableCell><TableCell>{e.name}</TableCell>
                  <TableCell>{e.module}</TableCell><TableCell>{e.action}</TableCell><TableCell>{e.detail}</TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center">Không có dữ liệu.</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppShell>
  );
}
