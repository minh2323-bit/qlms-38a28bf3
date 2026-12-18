import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Columns3, Search } from "lucide-react";
import { toast } from "sonner";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/so/tai-khoan/nhan-su")({
  head: () => ({
    meta: [
      { title: "Tài khoản nhân sự cấp Sở | QLMS" },
      { name: "description", content: "Danh sách tài khoản nhân sự cấp Sở: tìm kiếm, thêm người dùng, đổi mật khẩu, phân quyền và xóa." },
      { property: "og:title", content: "Tài khoản nhân sự cấp Sở" },
      { property: "og:description", content: "Tìm kiếm, thêm người dùng, đổi mật khẩu, phân quyền và xóa tài khoản nhân sự cấp Sở." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: StaffAccounts,
});

const ROLES = ["Lãnh đạo Sở GD&ĐT", "Chuyên viên Sở GD&ĐT", "Quản trị Sở", "Nhân viên"];
type Staff = {
  id: string; username: string; name: string; dob: string; email: string; roles: string[];
  moetId: string; cccd: string; active: boolean; passwordExpiry: string; passwordChanged: boolean;
};
const SEED: Staff[] = [
  { id: "s1", username: "0343568888", name: "Nguyễn Hải Biên", dob: "", email: "", roles: [], moetId: "", cccd: "0102895058", active: false, passwordExpiry: "01/10/2026", passwordChanged: false },
  { id: "s2", username: "0904160459", name: "Nguyễn Văn Cao", dob: "01/01/1970", email: "", roles: ["Lãnh đạo Sở GD&ĐT", "Chuyên viên Sở GD&ĐT"], moetId: "0102895093", cccd: "0102895093", active: false, passwordExpiry: "23/08/2026", passwordChanged: false },
  { id: "s3", username: "0903495516", name: "Nguyễn Thị Chiến", dob: "01/01/1970", email: "", roles: ["Nhân viên"], moetId: "0102895049", cccd: "0102895049", active: false, passwordExpiry: "01/10/2026", passwordChanged: false },
  { id: "s4", username: "0912004571", name: "Nguyễn Văn Minh", dob: "14/03/1982", email: "minhnv@hanoiedu.vn", roles: ["Quản trị Sở"], moetId: "0102895101", cccd: "0102895101", active: true, passwordExpiry: "15/03/2027", passwordChanged: true },
  { id: "s5", username: "0988123765", name: "Trần Thị Thu Hương", dob: "22/07/1985", email: "huongttt@hanoiedu.vn", roles: ["Chuyên viên Sở GD&ĐT"], moetId: "0102895117", cccd: "0102895117", active: true, passwordExpiry: "02/02/2027", passwordChanged: true },
  { id: "s6", username: "0977345210", name: "Lê Quang Vinh", dob: "05/11/1979", email: "vinhlq@hanoiedu.vn", roles: ["Chuyên viên Sở GD&ĐT"], moetId: "0102895124", cccd: "0102895124", active: true, passwordExpiry: "19/01/2027", passwordChanged: true },
  { id: "s7", username: "0936778812", name: "Phạm Hồng Nhung", dob: "30/09/1990", email: "", roles: ["Nhân viên"], moetId: "", cccd: "0102895136", active: false, passwordExpiry: "01/10/2026", passwordChanged: false },
  { id: "s8", username: "0965440098", name: "Đặng Văn Tùng", dob: "18/04/1976", email: "tungdv@hanoiedu.vn", roles: ["Lãnh đạo Sở GD&ĐT"], moetId: "0102895142", cccd: "0102895142", active: true, passwordExpiry: "28/04/2027", passwordChanged: true },
];

const COLUMNS = [
  { key: "username", label: "Tên đăng nhập" },
  { key: "display", label: "Tên hiển thị đăng nhập" },
  { key: "roles", label: "Vai trò" },
  { key: "moetId", label: "Mã nhân sự Bộ GD&ĐT" },
  { key: "cccd", label: "Căn cước công dân" },
  { key: "status", label: "Trạng thái" },
  { key: "expiry", label: "Ngày hết hạn mật khẩu" },
  { key: "changed", label: "Đã đổi mật khẩu" },
] as const;
type ColumnKey = (typeof COLUMNS)[number]["key"];
type Action = { kind: "add" } | { kind: "password"; ids: string[] } | { kind: "delete"; ids: string[] } | { kind: "roles"; id: string };
const EMPTY = { username: "", name: "", cccd: "" };

function StaffAccounts() {
  const [staff, setStaff] = useState(SEED);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [hidden, setHidden] = useState<ColumnKey[]>([]);
  const [action, setAction] = useState<Action | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [password, setPassword] = useState("");
  const [roleDraft, setRoleDraft] = useState<string[]>([]);

  const q = query.trim().toLowerCase();
  const rows = staff.filter((s) => `${s.username} ${s.name} ${s.cccd} ${s.moetId} ${s.roles.join(" ")}`.toLowerCase().includes(q));
  const show = (key: ColumnKey) => !hidden.includes(key);
  const allChecked = rows.length > 0 && rows.every((r) => selected.includes(r.id));
  const close = () => { setAction(null); setForm(EMPTY); setPassword(""); };
  const needSelection = (kind: "password" | "delete") => {
    if (selected.length === 0) { toast.error("Vui lòng chọn ít nhất một người dùng"); return; }
    setAction({ kind, ids: selected });
  };
  const names = (ids: string[]) => staff.filter((s) => ids.includes(s.id)).map((s) => s.name).join(", ");

  const submit = () => {
    if (!action) return;
    if (action.kind === "add") {
      setStaff((list) => [{
        id: `s${Date.now()}`, username: form.username.trim(), name: form.name.trim(), cccd: form.cccd.trim(),
        dob: "", email: "", roles: [], moetId: "", active: false, passwordExpiry: "", passwordChanged: false,
      }, ...list]);
      toast.success("Đã thêm người dùng");
    } else if (action.kind === "password") {
      setStaff((list) => list.map((s) => (action.ids.includes(s.id) ? { ...s, passwordChanged: true } : s)));
      toast.success(`Đã đổi mật khẩu cho ${action.ids.length} người dùng`);
    } else if (action.kind === "delete") {
      setStaff((list) => list.filter((s) => !action.ids.includes(s.id)));
      setSelected([]);
      toast.success(`Đã xóa ${action.ids.length} người dùng`);
    } else {
      setStaff((list) => list.map((s) => (s.id === action.id ? { ...s, roles: ROLES.filter((r) => roleDraft.includes(r)) } : s)));
      toast.success("Đã cập nhật phân quyền");
    }
    close();
  };
  const canSubmit = !action ? false
    : action.kind === "add" ? Boolean(form.username.trim() && form.name.trim())
    : action.kind === "password" ? password.length >= 8
    : true;

  return (
    <AppShell>
      <h1 className="text-2xl font-bold">Tài khoản nhân sự</h1>
      <div className="department-grid rounded-md border bg-card">
        <div className="department-toolbar flex flex-wrap items-center gap-2 rounded-t-md p-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm kiếm" aria-label="Tìm kiếm" className="pl-9" />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Ẩn/hiện cột"><Columns3 className="h-4 w-4" /></Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-60">
              {COLUMNS.map((c) => (
                <DropdownMenuCheckboxItem
                  key={c.key}
                  checked={show(c.key)}
                  onSelect={(e) => e.preventDefault()}
                  onCheckedChange={(on) => setHidden((h) => (on ? h.filter((k) => k !== c.key) : [...h, c.key]))}
                >
                  {c.label}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <div className="flex flex-wrap gap-2 sm:ml-auto">
            <Button onClick={() => toast.success("Đã lấy danh sách CBQL/GV (dữ liệu mẫu)")}>Lấy danh sách CBQL/GV</Button>
            <Button onClick={() => toast.success("Đã đồng bộ từ CSDL (dữ liệu mẫu)")}>Đồng bộ từ CSDL</Button>
            <Button onClick={() => setAction({ kind: "add" })}>Thêm người dùng</Button>
            <Button variant="outline" onClick={() => needSelection("password")}>Đổi mật khẩu</Button>
            <Button variant="outline" className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => needSelection("delete")}>Xóa người dùng</Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table className="min-w-[1200px]">
            <TableHeader>
              <TableRow>
                <TableHead className="w-12">
                  <Checkbox aria-label="Chọn tất cả" checked={allChecked} onCheckedChange={(on) => setSelected(on ? rows.map((r) => r.id) : [])} />
                </TableHead>
                <TableHead className="w-14">STT</TableHead>
                {COLUMNS.filter((c) => show(c.key)).map((c) => <TableHead key={c.key}>{c.label}</TableHead>)}
                <TableHead className="w-36">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((s, i) => (
                <TableRow key={s.id} data-state={selected.includes(s.id) ? "selected" : undefined}>
                  <TableCell className="text-center">
                    <Checkbox
                      aria-label={`Chọn ${s.name}`}
                      checked={selected.includes(s.id)}
                      onCheckedChange={(on) => setSelected((list) => (on ? [...list, s.id] : list.filter((id) => id !== s.id)))}
                    />
                  </TableCell>
                  <TableCell className="text-center">{i + 1}</TableCell>
                  {show("username") && <TableCell>{s.username}</TableCell>}
                  {show("display") && (
                    <TableCell>
                      <p className="font-semibold">{s.name}</p>
                      <p className="text-xs text-muted-foreground">Ngày sinh: {s.dob}</p>
                      <p className="text-xs text-muted-foreground">Họ tên: {s.username}</p>
                      <p className="text-xs text-muted-foreground">Email: {s.email}</p>
                    </TableCell>
                  )}
                  {show("roles") && <TableCell className="max-w-44 whitespace-normal">{s.roles.join(", ")}</TableCell>}
                  {show("moetId") && <TableCell>{s.moetId}</TableCell>}
                  {show("cccd") && <TableCell>{s.cccd}</TableCell>}
                  {show("status") && <TableCell>{s.active ? "Hiệu lực" : "Không hiệu lực"}</TableCell>}
                  {show("expiry") && <TableCell className="text-center">{s.passwordExpiry}</TableCell>}
                  {show("changed") && <TableCell className="text-center">{s.passwordChanged ? "Đã đổi" : "Chưa đổi"}</TableCell>}
                  <TableCell>
                    <div className="grid gap-1.5">
                      <Button size="sm" variant="outline" onClick={() => setAction({ kind: "password", ids: [s.id] })}>Đổi mật khẩu</Button>
                      <Button size="sm" variant="outline" onClick={() => { setRoleDraft(s.roles); setAction({ kind: "roles", id: s.id }); }}>Phân quyền</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {rows.length === 0 && (
                <TableRow><TableCell colSpan={COLUMNS.length + 3} className="py-10 text-center">Không có dữ liệu.</TableCell></TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={action !== null} onOpenChange={(open) => { if (!open) close(); }}>
        <DialogContent>
          {action?.kind === "add" && (
            <>
              <DialogHeader><DialogTitle>Thêm người dùng</DialogTitle><DialogDescription>Tài khoản mới chưa có vai trò; dùng Phân quyền để gán.</DialogDescription></DialogHeader>
              <div className="grid gap-3">
                <div className="grid gap-1.5"><Label htmlFor="st-user">Tên đăng nhập</Label><Input id="st-user" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} /></div>
                <div className="grid gap-1.5"><Label htmlFor="st-name">Họ tên</Label><Input id="st-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
                <div className="grid gap-1.5"><Label htmlFor="st-cccd">Căn cước công dân</Label><Input id="st-cccd" value={form.cccd} onChange={(e) => setForm({ ...form, cccd: e.target.value })} /></div>
              </div>
            </>
          )}
          {action?.kind === "password" && (
            <>
              <DialogHeader><DialogTitle>Đổi mật khẩu</DialogTitle><DialogDescription>{names(action.ids)}</DialogDescription></DialogHeader>
              <div className="grid gap-1.5">
                <Label htmlFor="st-pass">Mật khẩu mới (tối thiểu 8 ký tự)</Label>
                <Input id="st-pass" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
            </>
          )}
          {action?.kind === "delete" && (
            <DialogHeader><DialogTitle>Xóa người dùng</DialogTitle><DialogDescription>Xóa {action.ids.length} người dùng: {names(action.ids)}?</DialogDescription></DialogHeader>
          )}
          {action?.kind === "roles" && (
            <>
              <DialogHeader><DialogTitle>Phân quyền</DialogTitle><DialogDescription>{names([action.id])}</DialogDescription></DialogHeader>
              <div className="grid gap-2">
                {ROLES.map((r) => (
                  <label key={r} className="flex items-center gap-2">
                    <Checkbox checked={roleDraft.includes(r)} onCheckedChange={(on) => setRoleDraft((d) => (on ? [...d, r] : d.filter((x) => x !== r)))} />
                    {r}
                  </label>
                ))}
              </div>
            </>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={close}>Hủy</Button>
            <Button disabled={!canSubmit} variant={action?.kind === "delete" ? "destructive" : "default"} onClick={submit}>
              {action?.kind === "delete" ? "Xóa" : "Lưu"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppShell>
  );
}
