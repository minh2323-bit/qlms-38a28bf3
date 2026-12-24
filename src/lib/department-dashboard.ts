import type { SharedMaterial } from "./department";

// Supplemental analytics are illustrative; material identity and moderation come from department.ts.
export const DEPARTMENT_SCHOOLS = [
  { name: "Tiểu học Tô Hiệu", level: "Tiểu học", office: "Phòng GD&ĐT Cầu Giấy" },
  { name: "Tiểu học Kim Liên", level: "Tiểu học", office: "Phòng GD&ĐT Đống Đa" },
  { name: "THCS Giảng Võ", level: "THCS", office: "Phòng GD&ĐT Ba Đình" },
  { name: "THCS Cầu Giấy", level: "THCS", office: "Phòng GD&ĐT Cầu Giấy" },
  { name: "THPT Chu Văn An", level: "THPT", office: "Trường trực thuộc Sở" },
  { name: "THPT Việt Đức", level: "THPT", office: "Trường trực thuộc Sở" },
  { name: "Tiểu học Đoàn Thị Điểm", level: "Tiểu học", office: "Phòng GD&ĐT Cầu Giấy" },
  { name: "Mầm non Hoa Hồng", level: "Mầm non", office: "Phòng GD&ĐT Cầu Giấy" },
  { name: "THCS Nguyễn Trãi", level: "THCS", office: "Phòng GD&ĐT Ba Đình" },
  { name: "Trung tâm GDTX Đống Đa", level: "GDTX", office: "Trường trực thuộc Sở" },
];
export const LEVEL_OPTIONS = ["Mầm non", "Tiểu học", "THCS", "THPT", "GDTX"];
export type DashboardFilter = { year: string; period: string; month: string; from: string; to: string; level: string; unit: string };
export const DEFAULT_DASHBOARD_FILTER: DashboardFilter = { year: "2026", period: "year", month: "2026-12", from: "2026-09-01", to: "2027-08-31", level: "all", unit: "all" };
export const DASHBOARD_AS_OF = "2026-12-16";
const DAY = 86_400_000;
const isoDay = (s: string) => Date.parse(`${s}T00:00:00Z`);
export function materialDate(m: SharedMaterial) { return m.sharedAt.split("/").reverse().join("-"); }
export function dashboardRange(f: DashboardFilter) {
  const year = /^20\d{2}$/.test(f.year) ? Number(f.year) : 2026;
  if (f.period === "custom") return [f.from, f.to] as const;
  if (f.period === "month" && /^20\d{2}-(0[1-9]|1[0-2])$/.test(f.month)) {
    const [y, m] = f.month.split("-").map(Number);
    return [`${f.month}-01`, new Date(Date.UTC(y, m, 0)).toISOString().slice(0, 10)] as const;
  }
  if (f.period === "semester1") return [`${year}-09-01`, `${year + 1}-01-31`] as const;
  if (f.period === "semester2") return [`${year + 1}-02-01`, `${year + 1}-08-31`] as const;
  return [`${year}-09-01`, `${year + 1}-08-31`] as const;
}
export function dashboardAnalytics(materials: SharedMaterial[], requireApproval: boolean, filter: DashboardFilter) {
  const [from, to] = dashboardRange(filter);
  const validRange = Number.isFinite(isoDay(from)) && Number.isFinite(isoDay(to)) && from <= to;
  const schools = DEPARTMENT_SCHOOLS.filter(s => (filter.level === "all" || s.level === filter.level) && (filter.unit === "all" || s.name === filter.unit || s.office === filter.unit));
  const schoolNames = new Set(schools.map(s => s.name));
  const scoped = materials.filter(m => schoolNames.has(m.school));
  const inRange = (m: SharedMaterial, a: string, b: string) => materialDate(m) >= a && materialDate(m) <= b;
  const rows = validRange ? scoped.filter(m => inRange(m, from, to)) : [];
  const isApproved = (m: SharedMaterial) => !requireApproval || m.status === "approved";
  const accepted = rows.filter(isApproved);
  const pending = requireApproval ? rows.filter(m => m.status === "pending") : [];
  const rejected = requireApproval ? rows.filter(m => m.status === "rejected") : [];
  const metrics = (m: SharedMaterial) => {
    const n = Number(m.id.replace(/\D/g, "")) || 1;
    return { views: 96 + n * 73, downloads: 12 + n * 11, rating: 4 + (n % 10) / 10, questions: m.type === "Bộ câu hỏi" ? 40 : 0 };
  };
  const summarize = (items: SharedMaterial[]) => {
    const approved = items.filter(isApproved);
    return [approved.length, approved.reduce((a, m) => a + metrics(m).questions, 0), requireApproval ? items.filter(m => m.status === "pending").length : 0,
      schools.length ? new Set(approved.map(m => m.school)).size / schools.length * 100 : 0,
      new Set(approved.map(m => m.sharedBy)).size, approved.reduce((a, m) => a + metrics(m).views + metrics(m).downloads, 0)];
  };
  const span = isoDay(to) - isoDay(from) + DAY;
  const previousFrom = validRange ? new Date(isoDay(from) - span).toISOString().slice(0, 10) : "";
  const previousTo = validRange ? new Date(isoDay(from) - DAY).toISOString().slice(0, 10) : "";
  const previous = validRange ? scoped.filter(m => inRange(m, previousFrom, previousTo)) : [];
  const rank = schools.map(s => {
    const sent = rows.filter(m => m.school === s.name);
    const approved = accepted.filter(m => m.school === s.name);
    return { ...s, sent: sent.length, approved: approved.length, rate: sent.length ? approved.length / sent.length * 100 : 0, teachers: new Set(approved.map(m => m.sharedBy)).size, usage: approved.reduce((a, m) => a + metrics(m).views + metrics(m).downloads, 0) };
  }).sort((a, b) => b.approved - a.approved || b.sent - a.sent);
  const monthly: { month: string; approved: number; usage: number }[] = [];
  if (validRange) {
    const start = new Date(`${from}T00:00:00Z`); start.setUTCDate(1);
    for (let i = 0; i < 24 && start.toISOString().slice(0, 10) <= to; i++, start.setUTCMonth(start.getUTCMonth() + 1)) {
      const month = start.toISOString().slice(0, 7);
      const items = accepted.filter(m => materialDate(m).startsWith(month));
      monthly.push({ month, approved: items.length, usage: items.reduce((a, m) => a + metrics(m).views + metrics(m).downloads, 0) });
    }
  }
  const subjects = [...new Set(accepted.map(m => m.subject))].sort();
  const coverage = Array.from({ length: 12 }, (_, i) => ({ grade: i + 1, cells: subjects.map(subject => {
    const items = accepted.filter(m => m.grade === `Khối ${i + 1}` && m.subject === subject);
    return { subject, resources: items.length, questions: items.reduce((a, m) => a + metrics(m).questions, 0) };
  }) }));
  // Account count is a supplemental snapshot of the eight demo staff accounts.
  const accountCount = 8;
  const resources = accepted.filter(m => m.type !== "Bài giảng");
  const lectures = accepted.filter(m => m.type === "Bài giảng");
  const groupBy = (items: SharedMaterial[], key: "subject" | "type") => [...new Set(items.map(m => m[key]))].sort().map(label => ({ label, count: items.filter(m => m[key] === label).length }));
  const overviewValues = [schools.length, resources.length, lectures.length, new Set(resources.map(m => m.school)).size, accepted.reduce((sum, m) => sum + metrics(m).views + metrics(m).downloads, 0), accountCount];
  const levelSeries = (kind: "materials" | "lectures") => {
    const items = kind === "lectures" ? lectures : resources;
    return schools.length ? LEVEL_OPTIONS.filter(level => schools.some(s => s.level === level)).map(level => ({ level, points: monthly.map(({ month }) => ({ month, count: items.filter(m => materialDate(m).startsWith(month) && schools.some(s => s.name === m.school && s.level === level)).length })) })) : [];
  };
  return { validRange, from, to, schools, rows, accepted, pending, rejected, metrics, values: summarize(rows), previous: summarize(previous),
    overviewValues, resources, lectures, accountCount, levelSeries,
    distributions: [groupBy(resources, "subject"), groupBy(resources, "type"), groupBy(lectures, "subject"), groupBy(lectures, "type")],
    overdue: pending.filter(m => isoDay(DASHBOARD_AS_OF) - isoDay(materialDate(m)) > 7 * DAY).length,
    contributing: new Set(accepted.map(m => m.school)).size, rank, inactive: rank.filter(s => !s.sent || !s.usage), monthly, subjects, coverage,
    formats: [...new Set(accepted.map(m => m.type))].map(type => ({ type, count: accepted.filter(m => m.type === type).length })),
    recent: [...pending].sort((a, b) => materialDate(b).localeCompare(materialDate(a))).slice(0, 5),
    trending: [...accepted].sort((a, b) => metrics(b).views + metrics(b).downloads - metrics(a).views - metrics(a).downloads).slice(0, 5),
  };
}