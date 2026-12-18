import { describe, expect, test } from "bun:test";
import { approvalTargets, examProgress, filterDepartmentExams, type DepartmentExam } from "./department-exams";

const exam = (id: string, patch: Partial<DepartmentExam> = {}): DepartmentExam => ({
  id, kind: "official", name: `Kỳ thi ${id}`, grade: "9", subjects: ["Toán"], chapter: "Phân số",
  start: "2026-10-12", end: "2026-10-13", schools: 1, participants: 1, approval: "pending", originalPapers: 1, shuffledPapers: 0, graders: 0, proctors: 0, ...patch,
});
const EXAMS = [
  exam("a"),
  exam("b", { grade: "5", subjects: ["Toán", "Tiếng Việt"], chapter: "Ôn tập", start: "2026-12-22", end: "2026-12-22", approval: "approved" }),
  exam("c", { kind: "practice", start: "2026-09-01", end: "2027-05-31", approval: "approved" }),
];
const ids = (rows: DepartmentExam[]) => rows.map((e) => e.id);

describe("filterDepartmentExams", () => {
  test("lists only the page's own kind", () => {
    expect(ids(filterDepartmentExams(EXAMS, "official", {}))).toEqual(["a", "b"]);
    expect(ids(filterDepartmentExams(EXAMS, "practice", {}))).toEqual(["c"]);
  });
  test("Khối, Môn, Chương and Trạng thái each narrow the list", () => {
    expect(ids(filterDepartmentExams(EXAMS, "official", { grade: "5" }))).toEqual(["b"]);
    expect(ids(filterDepartmentExams(EXAMS, "official", { subject: "Tiếng Việt" }))).toEqual(["b"]);
    expect(ids(filterDepartmentExams(EXAMS, "official", { chapter: "Phân số" }))).toEqual(["a"]);
    expect(ids(filterDepartmentExams(EXAMS, "official", { status: "approved" }))).toEqual(["b"]);
    expect(ids(filterDepartmentExams(EXAMS, "official", { grade: "5", status: "pending" }))).toEqual([]);
  });
  test("Thời gian tổ chức keeps exams overlapping the chosen range", () => {
    expect(ids(filterDepartmentExams(EXAMS, "official", { from: "2026-10-13", to: "2026-10-31" }))).toEqual(["a"]);
    expect(ids(filterDepartmentExams(EXAMS, "official", { from: "2026-11-01" }))).toEqual(["b"]);
    expect(ids(filterDepartmentExams(EXAMS, "practice", { from: "2026-12-01", to: "2026-12-31" }))).toEqual(["c"]);
  });
});

test("Duyệt / Bỏ duyệt only change exams in the other state", () => {
  expect(approvalTargets(EXAMS, ["a", "b"], "approved")).toEqual(["a"]);
  expect(approvalTargets(EXAMS, ["a", "b"], "pending")).toEqual(["b"]);
});

test("progress follows the exam dates", () => {
  expect(examProgress({ start: "2026-12-22", end: "2026-12-22" }, "2026-12-18")).toBe("Sắp diễn ra");
  expect(examProgress({ start: "2026-09-01", end: "2027-05-31" }, "2026-12-18")).toBe("Đang diễn ra");
  expect(examProgress({ start: "2026-10-12", end: "2026-10-13" }, "2026-12-18")).toBe("Đã kết thúc");
});
