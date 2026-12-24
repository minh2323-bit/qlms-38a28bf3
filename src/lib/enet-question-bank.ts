/** Kho câu hỏi EnetStudy (dữ liệu mẫu trong bộ nhớ) dùng chung cho Ngân hàng câu hỏi, Đề/Bài kiểm tra và Bài tập. */

export type EnetQuestionType =
  | "single" | "multiple" | "essay" | "short" | "truefalse"
  | "drag" | "fill" | "match" | "order";
export type EnetLevel = "Nhận biết" | "Thông hiểu" | "Vận dụng";

export type EnetQuestion = {
  id: string;
  /** Số thứ tự câu trong kho EnetStudy */
  no: number;
  type: EnetQuestionType;
  level: EnetLevel;
  /** Vị trí chương trong ENET_CHAPTERS */
  chapter: number;
  /** Nội dung; dạng Điền khuyết / Kéo thả đánh dấu chỗ trống bằng [(n)] */
  text: string;
  /** Phương án (đúng/sai) hoặc các mục theo thứ tự đúng với dạng Sắp xếp */
  options?: { text: string; correct: boolean }[];
  pairs?: { left: string; right: string }[];
  /** Đáp án chấp nhận, ngăn cách bằng dấu chấm phẩy; với Tự luận là gợi ý */
  answer?: string;
};

export const ENET_SOURCE = "EnetStudy";
export const ENET_PAGE_SIZE = 7;
export const ENET_LEVELS: EnetLevel[] = ["Nhận biết", "Thông hiểu", "Vận dụng"];
export const ENET_CHAPTERS = [
  "Chương 1: Số tự nhiên",
  "Chương 2: Phép tính với số tự nhiên",
  "Chương 3: Hình học và đo lường",
];
/** Kho mẫu hiện chỉ có câu hỏi môn Toán. */
export const ENET_SUBJECT = "Toán";

type Seed = Omit<EnetQuestion, "id" | "no" | "options" | "pairs"> & {
  opts?: [string, 0 | 1][];
  pairs?: [string, string][];
};

const SEED: Seed[] = [
  { type: "match", level: "Thông hiểu", chapter: 0, text: "Nối mỗi số ở cột A với cách đọc tương ứng ở cột B:", pairs: [["1 050", "Một nghìn không trăm năm mươi"], ["1 500", "Một nghìn năm trăm"], ["1 005", "Một nghìn không trăm linh năm"]] },
  { type: "fill", level: "Nhận biết", chapter: 0, text: "Số 6 205 gồm [(1)] nghìn, [(2)] trăm, [(3)] chục và [(4)] đơn vị.", answer: "6; 2; 0; 5" },
  { type: "short", level: "Thông hiểu", chapter: 0, text: "Số tự nhiên lớn nhất có bốn chữ số khác nhau là số nào?", answer: "9876; 9 876" },
  { type: "multiple", level: "Thông hiểu", chapter: 0, text: "Những số La Mã nào sau đây có giá trị lớn hơn 10?", opts: [["XII", 1], ["IX", 0], ["XV", 1], ["VIII", 0]] },
  { type: "single", level: "Thông hiểu", chapter: 0, text: "Giá trị của chữ số 7 trong số 37 520 là:", opts: [["7", 0], ["700", 0], ["7 000", 1], ["70 000", 0]] },
  { type: "single", level: "Nhận biết", chapter: 0, text: "Số 2 024 được đọc là:", opts: [["Hai nghìn hai trăm bốn", 0], ["Hai nghìn không trăm hai mươi tư", 1], ["Hai trăm hai mươi tư", 0], ["Hai nghìn hai mươi bốn trăm", 0]] },
  { type: "truefalse", level: "Thông hiểu", chapter: 0, text: "Cho tập hợp C gồm các số tự nhiên x thỏa mãn 2 < x ≤ 6. Xét tính đúng/sai của các phát biểu sau:", opts: [["Số 2 thuộc tập hợp C.", 0], ["Số 6 thuộc tập hợp C.", 1], ["Tập hợp C có 4 phần tử.", 1], ["Số 7 thuộc tập hợp C.", 0]] },
  { type: "order", level: "Vận dụng", chapter: 0, text: "Sắp xếp các số sau theo thứ tự từ bé đến lớn:", opts: [["10 099", 1], ["10 909", 1], ["19 000", 1], ["90 001", 1]] },
  { type: "single", level: "Nhận biết", chapter: 1, text: "Kết quả của phép tính 125 × 8 là:", opts: [["100", 0], ["1 000", 1], ["10 000", 0], ["1 250", 0]] },
  { type: "short", level: "Thông hiểu", chapter: 1, text: "Tìm x, biết: x + 245 = 1 000.", answer: "755" },
  { type: "multiple", level: "Vận dụng", chapter: 1, text: "Những phép tính nào dưới đây có kết quả bằng 360?", opts: [["12 × 30", 1], ["400 − 50", 0], ["720 : 2", 1], ["180 + 108", 0]] },
  { type: "fill", level: "Thông hiểu", chapter: 1, text: "Thương của phép chia 4 536 : 7 là [(1)].", answer: "648" },
  { type: "truefalse", level: "Nhận biết", chapter: 1, text: "Xét tính đúng/sai của các phát biểu về phép nhân:", opts: [["a × 1 = a", 1], ["a × 0 = a", 0], ["a × b = b × a", 1]] },
  { type: "essay", level: "Vận dụng", chapter: 1, text: "Một cửa hàng có 1 250 kg gạo, đã bán 3/5 số gạo đó. Hỏi cửa hàng còn lại bao nhiêu ki-lô-gam gạo?", answer: "Số gạo đã bán: 1 250 × 3 : 5 = 750 (kg). Còn lại: 1 250 − 750 = 500 (kg)." },
  { type: "drag", level: "Thông hiểu", chapter: 1, text: "Kéo thả số thích hợp vào chỗ trống: 36 : [(1)] = 9; [(2)] × 4 = 32.", answer: "4; 8" },
  { type: "single", level: "Nhận biết", chapter: 2, text: "Hình vuông có cạnh 6 cm thì chu vi là:", opts: [["12 cm", 0], ["24 cm", 1], ["36 cm", 0], ["18 cm", 0]] },
  { type: "short", level: "Thông hiểu", chapter: 2, text: "Hình chữ nhật có chiều dài 8 m, chiều rộng 5 m. Diện tích là bao nhiêu mét vuông?", answer: "40" },
  { type: "match", level: "Nhận biết", chapter: 2, text: "Nối đơn vị đo với giá trị tương ứng:", pairs: [["1 km", "1 000 m"], ["1 m", "100 cm"], ["1 kg", "1 000 g"]] },
  { type: "multiple", level: "Thông hiểu", chapter: 2, text: "Những hình nào dưới đây có 4 góc vuông?", opts: [["Hình vuông", 1], ["Hình tam giác", 0], ["Hình chữ nhật", 1], ["Hình tròn", 0]] },
  { type: "truefalse", level: "Vận dụng", chapter: 2, text: "Một hình chữ nhật có chu vi 20 cm. Xét tính đúng/sai:", opts: [["Nửa chu vi là 10 cm.", 1], ["Nếu chiều dài 6 cm thì chiều rộng 4 cm.", 1], ["Diện tích luôn bằng 25 cm².", 0]] },
  { type: "essay", level: "Vận dụng", chapter: 2, text: "Một mảnh vườn hình chữ nhật có chiều dài 24 m, chiều rộng bằng 1/3 chiều dài. Tính chu vi mảnh vườn.", answer: "Chiều rộng: 24 : 3 = 8 (m). Chu vi: (24 + 8) × 2 = 64 (m)." },
];

export const ENET_QUESTIONS: EnetQuestion[] = SEED.map(({ opts, pairs, ...q }, i) => ({
  ...q,
  id: `en${i}`,
  no: 61 + i,
  options: opts?.map(([text, ok]) => ({ text, correct: ok === 1 })),
  pairs: pairs?.map(([left, right]) => ({ left, right })),
}));

/** Câu hỏi của kho theo môn đang soạn; kho mẫu chỉ có môn Toán. */
export function enetQuestionsFor(subject: string, grade = "4"): EnetQuestion[] {
  return subject === ENET_SUBJECT && grade === "4" ? ENET_QUESTIONS : [];
}

export function filterEnetQuestions(all: EnetQuestion[], chapter: number, level: string): EnetQuestion[] {
  return all.filter((q) => q.chapter === chapter && (!level || q.level === level));
}

export function enetPageCount(total: number): number {
  return Math.max(1, Math.ceil(total / ENET_PAGE_SIZE));
}

export function enetPage<T>(rows: T[], page: number): T[] {
  const p = Math.min(Math.max(1, page), enetPageCount(rows.length));
  return rows.slice((p - 1) * ENET_PAGE_SIZE, p * ENET_PAGE_SIZE);
}

/** Giữ thứ tự của kho, không phụ thuộc thứ tự người dùng tích chọn. */
export function pickedEnetQuestions(all: EnetQuestion[], selected: string[]): EnetQuestion[] {
  return all.filter((q) => selected.includes(q.id));
}

/** Các đáp án chấp nhận của dạng Trả lời ngắn / Điền khuyết / Kéo thả. */
export function enetAccepted(q: EnetQuestion): string[] {
  return (q.answer ?? "").split(";").map((x) => x.trim()).filter(Boolean);
}

/** Xáo trộn ổn định (không dùng ngẫu nhiên) để giao diện làm thử không đổi giữa các lần hiển thị. */
export function enetShuffle(items: string[]): string[] {
  const rank = (x: string) => (x.length * 7 + x.charCodeAt(0)) % 5;
  return items.slice().sort((a, b) => rank(a) - rank(b));
}

/** Cột phải của dạng Nối, đã xáo trộn. */
export function enetMatchRight(q: EnetQuestion): string[] {
  return enetShuffle((q.pairs ?? []).map((p) => p.right));
}

/** Thứ tự ban đầu khi làm thử dạng Sắp xếp. */
export function enetOrderStart(q: EnetQuestion): string[] {
  return enetShuffle((q.options ?? []).map((o) => o.text)).reverse();
}

/** Các số đưa vào ngân hàng kéo thả: đáp án đúng kèm số nhiễu. */
export function enetDragBank(q: EnetQuestion): string[] {
  return enetShuffle([...new Set([...enetAccepted(q), "3", "6"])]);
}

export type EnetAttempt = {
  choice?: number[];
  tf?: Record<number, boolean>;
  /** Chỉ số ý cột trái → chỉ số trong enetMatchRight */
  match?: Record<number, number>;
  order?: string[];
  blanks?: Record<number, string>;
  short?: string;
  essay?: string;
};

const norm = (x: string | undefined) => (x ?? "").replace(/\s+/g, "").toLowerCase();

/** Chấm bài làm thử; Tự luận không chấm tự động nên trả về null. */
export function checkEnetAnswer(q: EnetQuestion, a: EnetAttempt): boolean | null {
  const opts = q.options ?? [];
  switch (q.type) {
    case "essay":
      return null;
    case "single":
    case "multiple": {
      const right = opts.flatMap((o, i) => (o.correct ? [i] : []));
      const chosen = a.choice ?? [];
      return chosen.length === right.length && right.every((i) => chosen.includes(i));
    }
    case "truefalse":
      return opts.every((o, i) => a.tf?.[i] === o.correct);
    case "match": {
      const right = enetMatchRight(q);
      return (q.pairs ?? []).every((p, i) => {
        const j = a.match?.[i];
        return j != null && right[j] === p.right;
      });
    }
    case "order": {
      const current = a.order ?? enetOrderStart(q);
      return opts.every((o, i) => current[i] === o.text);
    }
    case "fill":
    case "drag":
      return enetAccepted(q).every((x, i) => norm(a.blanks?.[i]) === norm(x));
    case "short":
      return enetAccepted(q).some((x) => norm(x) === norm(a.short));
  }
}

const KEYS = "ABCDEFGH";

export function enetAnswerLine(q: EnetQuestion): string {
  const opts = q.options ?? [];
  switch (q.type) {
    case "single":
    case "multiple":
      return "Đáp án đúng: " + opts.flatMap((o, i) => (o.correct ? [`${KEYS[i]}. ${o.text}`] : [])).join(", ");
    case "truefalse":
      return "Đáp án đúng: " + opts.map((o, i) => `${KEYS[i]}) ${o.correct ? "Đúng" : "Sai"}`).join(" · ");
    case "match":
      return "Đáp án đúng: " + (q.pairs ?? []).map((p) => `${p.left} → ${p.right}`).join(" · ");
    case "order":
      return "Thứ tự đúng: " + opts.map((o) => o.text).join(" → ");
    case "fill":
    case "drag":
      return "Đáp án đúng: " + enetAccepted(q).map((x, i) => `(${i + 1}) ${x}`).join("; ");
    case "short":
      return "Đáp án chấp nhận: " + enetAccepted(q).join(" hoặc ");
    case "essay":
      return "Gợi ý đáp án: " + (q.answer ?? "");
  }
}

/** Nhãn đáp án hiển thị dưới mỗi câu trong danh sách của kho. */
export function enetChips(q: EnetQuestion): { key: string; text: string; correct: boolean }[] {
  if (q.type === "match") return (q.pairs ?? []).map((p) => ({ key: "", text: `${p.left} → ${p.right}`, correct: true }));
  if (q.type === "order") return (q.options ?? []).map((o, i) => ({ key: `${i + 1}. `, text: o.text, correct: true }));
  return (q.options ?? []).map((o, i) => ({ key: `${KEYS[i]}. `, text: o.text, correct: o.correct }));
}

/** Tách nội dung có chỗ trống [(n)] thành các đoạn chữ và chỗ trống. */
export type EnetSegment = { text: string } | { blank: number };
export function enetSegments(text: string): EnetSegment[] {
  return text.split(/\[\((\d+)\)\]/).flatMap((part, i): EnetSegment[] =>
    i % 2 === 0 ? (part ? [{ text: part }] : []) : [{ blank: Number(part) - 1 }]);
}

/** Nội dung dạng chữ thuần (chỗ trống thành "...") cho các danh sách không hỗ trợ chỗ trống. */
export function enetPlainText(q: EnetQuestion): string {
  return q.text.replace(/\[\(\d+\)\]/g, "...");
}

/** Metadata đích độc lập với chương của câu hỏi gốc. */
export type EnetDestination = { grade: string; subject: string; chapter: string; chapterTitle: string };
export function enetDestinationValid(destination: EnetDestination, chapters: { id: string; title: string }[]): boolean {
  return !!destination.grade && !!destination.subject && chapters.some((c) => c.id === destination.chapter && c.title === destination.chapterTitle);
}
