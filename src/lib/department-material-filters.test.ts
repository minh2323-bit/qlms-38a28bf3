import { describe, expect, it } from "bun:test";
import { filterDepartmentMaterials } from "./department-material-filters";
import type { SharedMaterial } from "./department";

const rows: SharedMaterial[] = [
  { id: "a", name: "Phân số", type: "Video", subject: "Toán", grade: "Khối 4", sharedBy: "Ngọc", school: "Trường A", sharedAt: "01/09/2026", status: "pending" },
  { id: "b", name: "Từ ghép", type: "Slide", subject: "Tiếng Việt", grade: "Khối 4", sharedBy: "Hà", school: "Trường B", sharedAt: "30/09/2026", status: "approved" },
  { id: "c", name: "Phân số nâng cao", type: "Tài liệu", subject: "Toán", grade: "Khối 5", sharedBy: "Ngọc", school: "Trường A", sharedAt: "01/10/2026", status: "rejected" },
];
describe("material management filters", () => {
  it("combines material, author/unit, grade and subject searches", () => {
    expect(filterDepartmentMaterials(rows, { q: "PHÂN SỐ", author: "trường a", grade: "Khối 4", subject: "Toán" }).map(m => m.id)).toEqual(["a"]);
  });
  it("matches any checked type and includes all types when none are narrowed", () => {
    expect(filterDepartmentMaterials(rows, { types: "Video|Tài liệu" }).map(m => m.id)).toEqual(["a", "c"]);
    expect(filterDepartmentMaterials(rows, {})).toHaveLength(3);
  });
  it("uses inclusive date bounds, not the displayed day-first string", () => {
    expect(filterDepartmentMaterials(rows, { from: "2026-09-30", to: "2026-10-01" }).map(m => m.id)).toEqual(["b", "c"]);
  });
  it("sorts shared dates chronologically without changing the source rows", () => {
    expect(filterDepartmentMaterials(rows, { sort: "sharedAt", direction: "desc" }).map(m => m.id)).toEqual(["c", "b", "a"]);
    expect(rows.map(m => m.id)).toEqual(["a", "b", "c"]);
  });
});