import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ProgressRing } from "@/components/ProgressRing";

export const Route = createFileRoute("/so/")({
  head: () => ({
    meta: [
      { title: "Trang chủ Quản trị Sở – Tổng quan toàn Sở | QLMS" },
      { name: "description", content: "Số liệu tổng quan cấp Sở: trường chia sẻ và tải học liệu, hoạt động khai thác học liệu và thống kê theo cấp học, xã/phường." },
      { property: "og:title", content: "Trang chủ Quản trị Sở – Tổng quan toàn Sở" },
      { property: "og:description", content: "Số liệu tổng quan cấp Sở về chia sẻ, tải và khai thác học liệu của các trường." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: DepartmentHome,
});

const TOTAL_SCHOOLS = 1837;
const RINGS = [
  { label: "Số trường chia sẻ học liệu", value: 1245 },
  { label: "Số trường đã tải học liệu", value: 1502 },
];
const LEVELS = [
  { label: "Mầm non", value: 412, total: 620 },
  { label: "Tiểu học", value: 468, total: 560 },
  { label: "THCS", value: 397, total: 480 },
  { label: "THPT", value: 152, total: 177 },
];
const WARDS = [
  ["Phường Cầu Giấy", 58], ["Phường Hoàn Kiếm", 54], ["Phường Đống Đa", 51], ["Phường Ba Đình", 47], ["Phường Thanh Xuân", 44],
  ["Phường Hai Bà Trưng", 41], ["Phường Long Biên", 38], ["Phường Hà Đông", 36], ["Xã Sóc Sơn", 29], ["Xã Đông Anh", 27],
] as const;
const TYPES = [
  ["Video", 8420], ["Slide", 6315], ["Tài liệu", 5108], ["Bài giảng", 3962], ["Bộ câu hỏi", 2740], ["Hình ảnh", 1955],
] as const;
const fmt = (n: number) => n.toLocaleString("vi-VN");
const card = "bg-white rounded-2xl border border-slate-200 p-5 shadow-sm";

function DepartmentHome() {
  const maxWard = Math.max(...WARDS.map(([, v]) => v));
  const maxType = Math.max(...TYPES.map(([, v]) => v));
  return (
    <AppShell>
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Tổng quan số liệu toàn Sở</h1>
        <p className="text-sm text-slate-500">Sở GD&ĐT Hà Nội · {fmt(TOTAL_SCHOOLS)} trường trực thuộc</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="grid gap-4">
          {RINGS.map((r) => (
            <div key={r.label} className={`${card} flex items-center justify-between gap-4`}>
              <div className="min-w-0">
                <p className="font-semibold text-slate-700">{r.label}</p>
                <p className="mt-2"><span className="text-3xl font-bold text-exam-primary">{fmt(r.value)}</span><span className="text-slate-500"> / {fmt(TOTAL_SCHOOLS)}</span></p>
              </div>
              <ProgressRing value={(r.value / TOTAL_SCHOOLS) * 100} size={96} stroke={10} className="shrink-0" />
            </div>
          ))}
        </div>
        <div className={card}>
          <h2 className="font-semibold text-slate-800">Số trường khai thác học liệu theo cấp học</h2>
          <p className="text-xs text-slate-500 mb-4">Chia sẻ / tải về ít nhất một học liệu</p>
          <div className="space-y-4">
            {LEVELS.map((l) => (
              <div key={l.label}>
                <div className="flex justify-between text-sm"><span className="font-medium text-slate-700">{l.label}</span><span className="text-slate-500">{fmt(l.value)} / {fmt(l.total)}</span></div>
                <div className="mt-1 h-2.5 rounded-full bg-slate-100"><div className="h-full rounded-full bg-exam-primary" style={{ width: `${(l.value / l.total) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className={card}>
          <h2 className="font-semibold text-slate-800">Top 10 Xã/Phường khai thác học liệu</h2>
          <p className="text-xs text-slate-500 mb-3">Số trường chia sẻ / tải về ít nhất một học liệu</p>
          <ol className="space-y-1.5">
            {WARDS.map(([name, value], i) => (
              <li key={name} className="grid grid-cols-[1.25rem_9.5rem_minmax(0,1fr)_2rem] items-center gap-2 text-sm">
                <span className="text-slate-400">{i + 1}</span>
                <span className="truncate text-slate-700">{name}</span>
                <span className="h-2 rounded-full bg-slate-100"><span className="block h-full rounded-full bg-exam-success" style={{ width: `${(value / maxWard) * 100}%` }} /></span>
                <span className="text-right font-semibold text-slate-700">{value}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <h2 className="text-base font-semibold text-slate-800 pt-2">Hoạt động khai thác sử dụng học liệu</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className={`${card} flex items-center justify-between gap-3`}>
          <div>
            <p className="font-semibold text-slate-700">Số học liệu được học</p>
            <p className="mt-2"><span className="text-3xl font-bold text-exam-primary">{fmt(21860)}</span><span className="text-slate-500"> / {fmt(28500)}</span></p>
          </div>
          <ProgressRing value={(21860 / 28500) * 100} size={84} stroke={9} className="shrink-0" />
        </div>
        {[
          ["Lượt học học liệu", `${fmt(1284300)} lượt`],
          ["Thời gian giáo viên sử dụng", `${fmt(186420)} giờ`],
          ["Thời gian học sinh học tập", `${fmt(942780)} giờ`],
        ].map(([label, value]) => (
          <div key={label} className={card}>
            <p className="font-semibold text-slate-700">{label}</p>
            <p className="mt-3 text-3xl font-bold text-exam-primary">{value}</p>
          </div>
        ))}
      </div>

      <h2 className="text-base font-semibold text-slate-800 pt-2">Thống kê học liệu</h2>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className={`${card} lg:col-span-2`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">Học liệu được chia sẻ theo loại</h3>
            <Link to="/so/hoc-lieu" className="text-sm font-medium text-exam-primary hover:underline">Xem chi tiết →</Link>
          </div>
          <div className="space-y-3">
            {TYPES.map(([name, value]) => (
              <div key={name} className="grid grid-cols-[6rem_minmax(0,1fr)_4rem] items-center gap-3 text-sm">
                <span className="text-slate-700">{name}</span>
                <span className="h-3 rounded-full bg-slate-100"><span className="block h-full rounded-full bg-exam-primary" style={{ width: `${(value / maxType) * 100}%` }} /></span>
                <span className="text-right font-semibold text-slate-700">{fmt(value)}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={card}>
          <h3 className="font-semibold text-slate-800">Dung lượng lưu trữ</h3>
          <p className="mt-3"><span className="text-3xl font-bold text-exam-primary">3,6 TB</span><span className="text-slate-500"> / 5 TB</span></p>
          <div className="mt-3 h-3 rounded-full bg-slate-100"><div className="h-full w-[72%] rounded-full bg-exam-warning" /></div>
          <p className="mt-2 text-sm text-slate-500">Đã dùng 72% dung lượng cấp cho toàn Sở</p>
        </div>
      </div>
    </AppShell>
  );
}
