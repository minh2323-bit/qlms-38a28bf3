import { describe, expect, it } from "bun:test";
import { dashboardAnalytics, dashboardRange, DEFAULT_DASHBOARD_FILTER } from "./department-dashboard";
import type { SharedMaterial } from "./department";
const material = (id: string, status: SharedMaterial["status"], sharedAt = "01/09/2026"): SharedMaterial => ({ id, status, sharedAt, school: "Tiểu học Tô Hiệu", sharedBy: "Giáo viên A", name: id, type: "Bộ câu hỏi", subject: "Toán", grade: "Khối 4" });
const rows = [material("hl-1", "approved"), material("hl-2", "pending"), material("hl-3", "rejected")];
describe("department dashboard rules", () => {
  it("separates material and lecture totals and their distributions", () => {
    const lecture = { ...material("hl-4", "approved"), type: "Bài giảng" };
    const d = dashboardAnalytics([...rows, lecture], true, DEFAULT_DASHBOARD_FILTER);
    expect(d.overviewValues).toEqual([10, 1, 1, 1, 636, 8]);
    expect(d.distributions[0]).toEqual([{ label: "Toán", count: 1 }]);
    expect(d.distributions[3]).toEqual([{ label: "Bài giảng", count: 1 }]);
    expect(d.levelSeries("lectures").find(s => s.level === "Tiểu học")?.points[0]?.count).toBe(1);
    expect(d.levelSeries("materials").find(s => s.level === "Tiểu học")?.points[0]?.count).toBe(1);
  });
  it("scopes the new totals and line series with the same unit and date filters", () => {
    const d = dashboardAnalytics(rows, true, { ...DEFAULT_DASHBOARD_FILTER, level: "THPT" });
    expect(d.overviewValues).toEqual([2, 0, 0, 0, 0, 8]);
    expect(d.levelSeries("materials").every(s => s.points.every(p => p.count === 0))).toBe(true);
  });
  it("counts only approved public content when moderation is on", () => {
    const d = dashboardAnalytics(rows, true, DEFAULT_DASHBOARD_FILTER);
    expect(d.values).toEqual([1, 40, 1, 10, 1, 192]);
    expect(d.overdue).toBe(1);
    expect(d.rank.find(s => s.name === "Tiểu học Tô Hiệu")?.rate).toBeCloseTo(100 / 3);
  });
  it("accepts all shared content and removes pending work when approval is off", () => {
    const d = dashboardAnalytics(rows, false, DEFAULT_DASHBOARD_FILTER);
    expect(d.accepted.length).toBe(3); expect(d.pending).toEqual([]); expect(d.overdue).toBe(0);
  });
  it("applies unit, level and date filters consistently", () => {
    const d = dashboardAnalytics(rows, true, { ...DEFAULT_DASHBOARD_FILTER, unit: "Tiểu học Tô Hiệu" });
    expect(d.values[3]).toBe(100); expect(d.rank.length).toBe(1);
    const empty = dashboardAnalytics(rows, true, { ...DEFAULT_DASHBOARD_FILTER, level: "THPT" });
    expect(empty.values).toEqual([0, 0, 0, 0, 0, 0]); expect(empty.trending).toEqual([]);
    expect(dashboardAnalytics(rows, true, { ...DEFAULT_DASHBOARD_FILTER, period: "month", month: "2026-10" }).rows).toEqual([]);
  });
  it("uses inclusive date bounds and the same-length previous period", () => {
    const d = dashboardAnalytics([material("hl-1", "approved", "01/09/2026"), material("hl-2", "approved", "31/08/2026")], true, { ...DEFAULT_DASHBOARD_FILTER, period: "custom", from: "2026-09-01", to: "2026-09-01" });
    expect(d.values[0]).toBe(1); expect(d.previous[0]).toBe(1);
    expect(dashboardRange({ ...DEFAULT_DASHBOARD_FILTER, period: "semester2" })).toEqual(["2027-02-01", "2027-08-31"]);
  });
  it("flags only pending resources older than seven days", () => {
    const d = dashboardAnalytics([material("hl-1", "pending", "09/12/2026"), material("hl-2", "pending", "08/12/2026"), material("hl-3", "approved", "01/09/2026")], true, DEFAULT_DASHBOARD_FILTER);
    expect(d.overdue).toBe(1);
  });
  it("rejects reversed dates and updates all figures after a review decision", () => {
    expect(dashboardAnalytics(rows, true, { ...DEFAULT_DASHBOARD_FILTER, period: "custom", from: "2026-10-01", to: "2026-09-01" }).validRange).toBe(false);
    const reviewed = rows.map(m => m.id === "hl-2" ? { ...m, status: "approved" as const } : m);
    const d = dashboardAnalytics(reviewed, true, DEFAULT_DASHBOARD_FILTER);
    expect(d.values[0]).toBe(2); expect(d.pending.length).toBe(0); expect(d.monthly[0]?.approved).toBe(2);
    expect(d.coverage[3]?.cells[0]?.resources).toBe(2);
  });
});