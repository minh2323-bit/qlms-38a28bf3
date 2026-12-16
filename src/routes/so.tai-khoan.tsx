import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Lock, LockOpen, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/so/tai-khoan")({
  head: () => ({
    meta: [
      { title: "Quản lý tài khoản cấp Sở | QLMS" },
      { name: "description", content: "Danh sách tài khoản chuyên viên Sở và quản trị trường: tìm kiếm, thêm mới, khóa và mở khóa." },
      { property: "og:title", content: "Quản lý tài khoản cấp Sở" },
      { property: "og:description", content: "Tìm kiếm, thêm mới, khóa và mở khóa tài khoản cấp Sở và quản trị trường." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DepartmentAccounts,
});

const ROLES = ["Quản trị Sở", "Chuyên viên Sở", "Quản trị Xã/Phường", "Quản trị trường"];
type Account = { id: string; name: string; username: string; unit: string; role: string; locked: boolean };
const SEED: Account[] = [
  { id: "a1", name: "Nguyễn Văn Minh", username: "minhnv.so", unit: "Sở GD&ĐT Hà Nội", role: "Quản trị Sở", locked: false },
  { id: "a2", name: "Trần Thị Thu Hương", username: "huongttt.so", unit: "Sở GD&ĐT Hà Nội", role: "Chuyên viên Sở", locked: false },
  { id: "a3", name: "Lê Quang Vinh", username: "vinhlq.so", unit: "Sở GD&ĐT Hà Nội", role: "Chuyên viên Sở", locked: true },
  { id: "a4", name: "Phạm Hồng Nhung", username: "nhungph.caugiay", unit: "Phường Cầu Giấy", role: "Quản trị Xã/Phường", locked: false },
  { id: "a5", name: "Đặng Văn Tùng", username: "tungdv.dongda", unit: "Phường Đống Đa", role: "Quản trị Xã/Phường", locked: false },
  { id: "a6", name: "Nguyễn Thị Mai Lan", username: "lanntm.tohieu", unit: "Tiểu học Tô Hiệu", role: "Quản trị trường", locked: false },
  { id: "a7", name: "Vũ Đức Thắng", username: "thangvd.giangvo", unit: "THCS Giảng Võ", role: "Quản trị trường", locked: false },
  { id: "a8", name: "Hoàng Thị Yến", username: "yenht.chuvanan", unit: "THPT Chu Văn An", role: "Quản trị trường", locked: true },
];
const EMPTY = { name: "", username: "", unit: "", role: "Chuyên viên Sở" };

function DepartmentAccounts() {
  const [accounts, setAccounts] = useState(SEED);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState("all");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const rows = accounts.filter((a) => (role === "all" || a.role === role)
    && `${a.name} ${a.username} ${a.unit}`.toLowerCase().includes(query.trim().toLowerCase()));
  const valid = form.name.trim() && form.username.trim() && form.unit.trim();
  const add = () => {
    setAccounts((list) => [{ id: `a${list.length + 1}`, locked: false, ...form, name: form.name.trim(), username: form.username.trim(), unit: form.unit.trim() }, ...list]);
    setOpen(false); setForm(EMPTY);
    toast.success("Đã thêm tài khoản");
  };
  const toggle = (id: string) => setAccounts((list) => list.map((a) => (a.id === id ? { ...a, locked: !a.locked } : a)));

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Quản lý tài khoản</h1>
          <p className="text-sm text-slate-500">Tài khoản cấp Sở, Xã/Phường và quản trị trường</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" />Thêm tài khoản</Button>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap gap-3 p-4">
          <div className="relative flex-1 min-w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm họ tên, tên đăng nhập, đơn vị" className="pl-9" aria-label="Tìm tài khoản" />
          </div>
          <Select value={role} onValueChange={setRole}>
            <SelectTrigger className="w-52" aria-label="Vai trò"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tất cả vai trò</SelectItem>
              {ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">STT</TableHead><TableHead>Họ tên</TableHead><TableHead>Tên đăng nhập</TableHead>
                <TableHead>Đơn vị</TableHead><TableHead>Vai trò</TableHead><TableHead>Trạng thái</TableHead><TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((a, i) => (
                <TableRow key={a.id}>
                  <TableCell>{i + 1}</TableCell>
                  <TableCell className="font-medium text-slate-800">{a.name}</TableCell>
                  <TableCell>{a.username}</TableCell><TableCell>{a.unit}</TableCell><TableCell>{a.role}</TableCell>
                  <TableCell>
                    <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${a.locked ? "bg-destructive/10 text-destructive" : "bg-exam-success-tint text-exam-success"}`}>
                      {a.locked ? "Đã khóa" : "Đang hoạt động"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" variant="outline" onClick={() => toggle(a.id)}>
                      {a.locked ? <><LockOpen className="h-4 w-4" />Mở khóa</> : <><Lock className="h-4 w-4" />Khóa</>}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-slate-500">Không có tài khoản phù hợp</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Thêm tài khoản</DialogTitle></DialogHeader>
          <div className="grid gap-3">
            <div className="grid gap-1.5"><Label htmlFor="acc-name">Họ tên</Label><Input id="acc-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="grid gap-1.5"><Label htmlFor="acc-user">Tên đăng nhập</Label><Input id="acc-user" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
            <div className="grid gap-1.5"><Label htmlFor="acc-unit">Đơn vị</Label><Input id="acc-unit" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} /></div>
            <div className="grid gap-1.5">
              <Label>Vai trò</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v })}>
                <SelectTrigger aria-label="Vai trò tài khoản"><SelectValue /></SelectTrigger>
                <SelectContent>{ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Hủy</Button>
            <Button disabled={!valid} onClick={add}>Lưu</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
