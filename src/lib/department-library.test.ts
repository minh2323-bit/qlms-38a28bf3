import { expect, test } from "bun:test";
import type { SharedMaterial } from "./department";
import { filterLibrary, libraryItems, sortLibrary } from "./department-library";

const material = (id: string, patch: Partial<SharedMaterial> = {}): SharedMaterial => ({
  id, name: `Học liệu ${id}`, type: "Video", subject: "Toán", grade: "Khối 4", school: "Tiểu học Tô Hiệu",
  sharedBy: "Phùng Thúy Hằng", sharedAt: "01/09/2026", status: "approved", ...patch,
});
const MATERIALS = [
  material("hl-1", { status: "pending", sharedAt: "05/10/2026" }),
  material("hl-2", { sharedAt: "20/09/2026" }),
  material("hl-3", { status: "rejected" }),
  material("hl-4", { subject: "Tiếng Việt", grade: "Khối 3", sharedAt: "02/11/2026" }),
];

test("Kho học liệu shows only approved materials while approval is required", () => {
  expect(libraryItems(MATERIALS, true).map((m) => m.id)).toEqual(["hl-2", "hl-4"]);
  expect(libraryItems(MATERIALS, false).map((m) => m.id)).toEqual(["hl-1", "hl-2", "hl-3", "hl-4"]);
});

test("Khối, Môn and search narrow the Kho", () => {
  const items = libraryItems(MATERIALS, false);
  expect(filterLibrary(items, { grade: "Khối 3" }).map((m) => m.id)).toEqual(["hl-4"]);
  expect(filterLibrary(items, { subject: "Toán", q: "liệu hl-2" }).map((m) => m.id)).toEqual(["hl-2"]);
});

test("Ngày đăng sorts newest first by default", () => {
  const items = libraryItems(MATERIALS, true);
  expect(sortLibrary(items, "date", false).map((m) => m.id)).toEqual(["hl-4", "hl-2"]);
  expect(sortLibrary(items, "date", true).map((m) => m.id)).toEqual(["hl-2", "hl-4"]);
});
