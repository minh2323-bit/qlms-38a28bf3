import { describe, expect, it } from "bun:test";
import { materialTabs, visibleMaterials, type SharedMaterial } from "./department";

const m = (id: string, status: SharedMaterial["status"]): SharedMaterial => ({
  id, status, name: id, type: "Video", subject: "Toán", grade: "Khối 4", school: "A", sharedBy: "B", sharedAt: "01/09/2026",
});
const rows = [m("a", "pending"), m("b", "approved"), m("c", "rejected"), m("d", "approved")];

describe("department shared materials", () => {
  it("shows every shared material and no status tabs when approval is off", () => {
    expect(materialTabs(false)).toEqual([]);
    expect(visibleMaterials(rows, false, "pending")).toHaveLength(4);
  });
  it("adds Chưa duyệt / Đã duyệt / Đã từ chối tabs when approval is on", () => {
    expect(materialTabs(true).map((t) => t.label)).toEqual(["Chưa duyệt", "Đã duyệt", "Đã từ chối"]);
    expect(visibleMaterials(rows, true, "pending").map((r) => r.id)).toEqual(["a"]);
    expect(visibleMaterials(rows, true, "approved").map((r) => r.id)).toEqual(["b", "d"]);
    expect(visibleMaterials(rows, true, "rejected").map((r) => r.id)).toEqual(["c"]);
  });
});
