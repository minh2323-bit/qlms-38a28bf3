import type { SharedMaterial } from "./department";

// Kho học liệu cấp Sở: the shared materials that are open to every school.
export type LibraryItem = SharedMaterial & { chapter: string; views: number; comments: number; likes: number };
export type LibraryFilter = { q?: string; grade?: string; subject?: string; chapter?: string };
export type LibrarySort = "date" | "views" | "name";

const CHAPTERS: Record<string, string[]> = {
  "Toán": ["Số và phép tính", "Hình học và đo lường", "Phương trình và hàm số"],
  "Tiếng Việt": ["Đọc", "Viết", "Kiến thức tiếng Việt"],
  "Tiếng Anh": ["Vocabulary", "Reading"],
  "Ngữ văn": ["Đọc hiểu văn bản", "Viết"],
};
const DEFAULT_CHAPTERS = ["Kiến thức cơ bản", "Vận dụng và thực hành"];

/** With approval required only approved materials reach the Kho; otherwise every shared material does. */
export function libraryItems(materials: SharedMaterial[], requireApproval: boolean): LibraryItem[] {
  return materials
    .filter((m) => !requireApproval || m.status === "approved")
    .map((m) => {
      const n = Number(m.id.replace(/\D/g, "")) || 0;
      const chapters = CHAPTERS[m.subject] ?? DEFAULT_CHAPTERS;
      // Supplemental mock metrics: stable per material, not measured usage.
      return { ...m, chapter: chapters[n % chapters.length] ?? "", views: 40 + ((n * 37) % 260), comments: (n * 3) % 9, likes: 2 + ((n * 11) % 48) };
    });
}

const sharedDay = (m: SharedMaterial) => m.sharedAt.split("/").reverse().join("-");

export function filterLibrary(items: LibraryItem[], filter: LibraryFilter) {
  const q = filter.q?.trim().toLowerCase() ?? "";
  return items.filter((m) =>
    (!q || m.name.toLowerCase().includes(q))
    && (!filter.grade || m.grade === filter.grade)
    && (!filter.subject || m.subject === filter.subject)
    && (!filter.chapter || m.chapter === filter.chapter));
}

export function sortLibrary(items: LibraryItem[], sort: LibrarySort, ascending: boolean) {
  const sorted = [...items].sort((a, b) =>
    sort === "views" ? a.views - b.views
      : sort === "name" ? a.name.localeCompare(b.name, "vi")
      : sharedDay(a).localeCompare(sharedDay(b)));
  return ascending ? sorted : sorted.reverse();
}
