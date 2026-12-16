import { useSyncExternalStore } from "react";

// Mock domain for the Sở (department) administrator; in-memory, presentation-only.
export type ApprovalStatus = "pending" | "approved" | "rejected";
export type SharedMaterial = {
  id: string; name: string; type: string; subject: string; grade: string;
  school: string; sharedBy: string; sharedAt: string; status: ApprovalStatus;
};

export const APPROVAL_TABS: { key: ApprovalStatus; label: string }[] = [
  { key: "pending", label: "Chưa duyệt" },
  { key: "approved", label: "Đã duyệt" },
  { key: "rejected", label: "Đã từ chối" },
];

/** Status tabs exist only while the department requires approval. */
export function materialTabs(requireApproval: boolean) {
  return requireApproval ? APPROVAL_TABS : [];
}

/** Without approval every shared material is listed; with it, only the chosen status. */
export function visibleMaterials(materials: SharedMaterial[], requireApproval: boolean, tab: ApprovalStatus) {
  return requireApproval ? materials.filter((m) => m.status === tab) : materials;
}

const SCHOOLS = ["Tiểu học Tô Hiệu", "Tiểu học Kim Liên", "THCS Giảng Võ", "THCS Cầu Giấy", "THPT Chu Văn An", "THPT Việt Đức", "Tiểu học Đoàn Thị Điểm"];
const SEED_SOURCE: [string, string, string, string, string, ApprovalStatus][] = [
  ["Video bài giảng Phân số và phép chia", "Video", "Toán", "Khối 4", "Phùng Thúy Hằng", "pending"],
  ["Slide Luyện từ và câu – Từ ghép", "Slide", "Tiếng Việt", "Khối 4", "Trần Bích Ngọc", "approved"],
  ["Phiếu bài tập Unit 5 – My hobbies", "Tài liệu", "Tiếng Anh", "Khối 5", "Phạm Thu Hà", "pending"],
  ["Bài giảng Hình học không gian", "Bài giảng", "Toán", "Khối 9", "Lê Minh Đức", "approved"],
  ["Đề cương ôn tập giữa kỳ I", "Tài liệu", "Ngữ văn", "Khối 8", "Vũ Thị Mai", "rejected"],
  ["Video thí nghiệm Phản ứng oxi hóa – khử", "Video", "Hóa học", "Khối 10", "Hoàng Văn Nam", "approved"],
  ["Slide Chiến dịch Điện Biên Phủ", "Slide", "Lịch sử", "Khối 12", "Ngô Thị Hạnh", "pending"],
  ["Bộ câu hỏi trắc nghiệm Dao động điều hòa", "Bộ câu hỏi", "Vật lý", "Khối 11", "Đỗ Quang Huy", "approved"],
  ["Bài giảng Vòng tuần hoàn của nước", "Bài giảng", "Khoa học", "Khối 4", "Nguyễn Thị Lan", "approved"],
  ["Tranh minh họa Truyện cổ tích Việt Nam", "Hình ảnh", "Tiếng Việt", "Khối 3", "Trần Văn Hải", "rejected"],
  ["Video hướng dẫn giải phương trình bậc hai", "Video", "Toán", "Khối 9", "Lê Minh Đức", "pending"],
  ["Slide Hệ tuần hoàn ở người", "Slide", "Sinh học", "Khối 8", "Vũ Thị Mai", "approved"],
  ["Phiếu luyện tập Bảng nhân 7", "Tài liệu", "Toán", "Khối 3", "Nguyễn Thị Lan", "approved"],
  ["Bài giảng Địa lí các vùng kinh tế", "Bài giảng", "Địa lý", "Khối 12", "Ngô Thị Hạnh", "pending"],
];
const SEED: SharedMaterial[] = SEED_SOURCE.map(([name, type, subject, grade, sharedBy, status], i) => ({
  id: `hl-${i + 1}`, name, type, subject, grade, sharedBy, status,
  school: SCHOOLS[i % SCHOOLS.length] ?? "",
  sharedAt: `${String(((i * 3) % 27) + 1).padStart(2, "0")}/${String((i % 3) + 9).padStart(2, "0")}/2026`,
}));

type State = { requireApproval: boolean; materials: SharedMaterial[] };
let state: State = { requireApproval: false, materials: SEED };
const listeners = new Set<() => void>();
function set(next: State) { state = next; listeners.forEach((l) => l()); }

export function setRequireApproval(requireApproval: boolean) { set({ ...state, requireApproval }); }
export function setMaterialStatus(id: string, status: ApprovalStatus) {
  set({ ...state, materials: state.materials.map((m) => (m.id === id ? { ...m, status } : m)) });
}
export function useDepartment() {
  return useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);
}
