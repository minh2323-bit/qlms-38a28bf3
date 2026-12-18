import { useSyncExternalStore } from "react";

// Sở-level exams: in-memory mock store shared by the list pages and the creation flow.
export type DepartmentExamKind = "official" | "practice";
export type DepartmentExamApproval = "approved" | "pending";
export type DepartmentExam = {
  id: string; kind: DepartmentExamKind; name: string; grade: string; subjects: string[]; chapter: string;
  /** ISO dates (YYYY-MM-DD). */
  start: string; end: string; schools: number; participants: number; approval: DepartmentExamApproval;
  /** Đề thi gốc, đề hoán vị, người chấm, người giám sát. */
  originalPapers: number; shuffledPapers: number; graders: number; proctors: number;
};
type ExamStaffing = Pick<DepartmentExam, "originalPapers" | "shuffledPapers" | "graders" | "proctors">;
export type DepartmentExamFilter = {
  q?: string; grade?: string; subject?: string; chapter?: string; from?: string; to?: string; status?: string;
};
export type DepartmentExamProgress = "Sắp diễn ra" | "Đang diễn ra" | "Đã kết thúc";

/** Reference day of the mock dataset, so the progress column does not depend on page-load time. */
export const DEPARTMENT_EXAMS_AS_OF = "2026-12-18";
export const APPROVAL_LABEL: Record<DepartmentExamApproval, string> = { approved: "Đã duyệt", pending: "Chưa duyệt" };

export function examProgress(exam: Pick<DepartmentExam, "start" | "end">, today = DEPARTMENT_EXAMS_AS_OF): DepartmentExamProgress {
  if (!exam.start || today < exam.start) return "Sắp diễn ra";
  return today > (exam.end || exam.start) ? "Đã kết thúc" : "Đang diễn ra";
}

/** Every filled field narrows the list; the time range keeps exams that overlap it. */
export function filterDepartmentExams(exams: DepartmentExam[], kind: DepartmentExamKind, filter: DepartmentExamFilter) {
  const q = filter.q?.trim().toLowerCase() ?? "";
  return exams.filter((e) =>
    e.kind === kind
    && (!q || e.name.toLowerCase().includes(q))
    && (!filter.grade || e.grade === filter.grade)
    && (!filter.subject || e.subjects.includes(filter.subject))
    && (!filter.chapter || e.chapter === filter.chapter)
    && (!filter.from || (e.end || e.start) >= filter.from)
    && (!filter.to || e.start <= filter.to)
    && (!filter.status || e.approval === filter.status));
}

/** Only exams whose state actually differs are changed; returns their ids. */
export function approvalTargets(exams: DepartmentExam[], ids: string[], approval: DepartmentExamApproval) {
  return exams.filter((e) => ids.includes(e.id) && e.approval !== approval).map((e) => e.id);
}

const seed = (
  id: string, kind: DepartmentExamKind, name: string, grade: string, subjects: string[], chapter: string,
  start: string, end: string, schools: number, participants: number, approval: DepartmentExamApproval,
  originalPapers: number, shuffledPapers: number, graders: number, proctors: number,
): DepartmentExam => ({ id, kind, name, grade, subjects, chapter, start, end, schools, participants, approval, originalPapers, shuffledPapers, graders, proctors });

let exams: DepartmentExam[] = [
  seed("so-ct-1", "official", "Khảo sát chất lượng lớp 9 – Đợt 1", "9", ["Toán", "Ngữ văn", "Tiếng Anh"], "Tổng hợp học kỳ I", "2026-10-12", "2026-10-13", 652, 118420, "approved", 3, 12, 1840, 3260),
  seed("so-ct-2", "official", "Khảo sát chất lượng lớp 12 – Đợt 1", "12", ["Toán", "Ngữ văn", "Tiếng Anh"], "Tổng hợp học kỳ I", "2026-09-20", "2026-09-21", 177, 96305, "approved", 3, 12, 1420, 2655),
  seed("so-ct-3", "official", "Kiểm tra định kỳ cuối kỳ I lớp 5", "5", ["Toán", "Tiếng Việt"], "Ôn tập cuối học kỳ I", "2026-12-22", "2026-12-22", 560, 142870, "pending", 2, 8, 0, 0),
  seed("so-ct-4", "official", "Thi học sinh giỏi cấp Thành phố lớp 9", "9", ["Toán", "Ngữ văn", "Tiếng Anh", "Vật lý"], "Chuyên đề nâng cao", "2027-01-08", "2027-01-08", 480, 5214, "pending", 4, 4, 0, 0),
  seed("so-ct-5", "official", "Khảo sát giữa kỳ I Toán lớp 4", "4", ["Toán"], "Phân số", "2026-11-05", "2026-11-05", 548, 131600, "approved", 1, 6, 1096, 2740),
  seed("so-ot-1", "practice", "Ôn tập tuyển sinh vào lớp 10 – Toán", "9", ["Toán"], "Hàm số và đồ thị", "2026-09-01", "2027-05-31", 640, 286140, "approved", 5, 20, 0, 0),
  seed("so-ot-2", "practice", "Ôn tập tuyển sinh vào lớp 10 – Ngữ văn", "9", ["Ngữ văn"], "Nghị luận văn học", "2026-09-01", "2027-05-31", 638, 214905, "approved", 4, 0, 320, 0),
  seed("so-ot-3", "practice", "Ôn tập tốt nghiệp THPT – Tiếng Anh", "12", ["Tiếng Anh"], "Đọc hiểu", "2026-09-15", "2027-06-15", 175, 173520, "approved", 6, 24, 0, 0),
  seed("so-ot-4", "practice", "Ôn tập cuối kỳ I lớp 5", "5", ["Toán", "Tiếng Việt"], "Ôn tập cuối học kỳ I", "2026-12-01", "2026-12-20", 552, 98410, "approved", 2, 8, 0, 0),
  seed("so-ot-5", "practice", "Ôn tập giữa kỳ II Toán lớp 4", "4", ["Toán"], "Phân số", "2027-03-01", "2027-03-20", 0, 0, "pending", 1, 0, 0, 0),
];
const listeners = new Set<() => void>();
function set(next: DepartmentExam[]) { exams = next; listeners.forEach((l) => l()); }

export function useDepartmentExams() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => exams, () => exams);
}
export function setDepartmentExamApproval(ids: string[], approval: DepartmentExamApproval) {
  const targets = approvalTargets(exams, ids, approval);
  if (targets.length) set(exams.map((e) => (targets.includes(e.id) ? { ...e, approval } : e)));
  return targets.length;
}
/** Exams created by the Sở start unapproved, so they go through Duyệt like the rest. */
export function addDepartmentExam(exam: Omit<DepartmentExam, "id" | "approval" | "schools" | keyof ExamStaffing> & Partial<ExamStaffing>) {
  set([{ originalPapers: 0, shuffledPapers: 0, graders: 0, proctors: 0, ...exam, id: `so-${exam.kind}-${exams.length + 1}-${exam.name.length}`, approval: "pending", schools: 0 }, ...exams]);
}
