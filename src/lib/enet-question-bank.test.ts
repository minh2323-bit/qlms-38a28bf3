import { expect, test } from "bun:test";
import {
  ENET_QUESTIONS, checkEnetAnswer, enetAccepted, enetMatchRight, enetPage, enetPageCount,
  enetQuestionsFor, enetDestinationValid, enetSegments, filterEnetQuestions, pickedEnetQuestions,
} from "./enet-question-bank";

const byType = (type: string, chapter = 0) => ENET_QUESTIONS.find((q) => q.type === type && q.chapter === chapter)!;

test("lọc theo chương và mức độ, kho mẫu chỉ có môn Toán", () => {
  expect(enetQuestionsFor("Tiếng Việt")).toEqual([]);
  const ch1 = filterEnetQuestions(enetQuestionsFor("Toán"), 0, "");
  expect(ch1).toHaveLength(8);
  expect(filterEnetQuestions(ENET_QUESTIONS, 0, "Nhận biết").map((q) => q.no)).toEqual([62, 66]);
});

test("mỗi trang 7 câu", () => {
  const ch1 = filterEnetQuestions(ENET_QUESTIONS, 0, "");
  expect(enetPageCount(ch1.length)).toBe(2);
  expect(enetPage(ch1, 1)).toHaveLength(7);
  expect(enetPage(ch1, 2)).toHaveLength(1);
  expect(enetPageCount(0)).toBe(1);
});

test("câu đã chọn giữ thứ tự của kho", () => {
  expect(pickedEnetQuestions(ENET_QUESTIONS, ["en4", "en1"]).map((q) => q.id)).toEqual(["en1", "en4"]);
});

test("chấm trắc nghiệm: phải chọn đúng và đủ đáp án", () => {
  const single = byType("single");
  expect(checkEnetAnswer(single, { choice: [2] })).toBe(true);
  expect(checkEnetAnswer(single, { choice: [1] })).toBe(false);
  const multi = byType("multiple");
  expect(checkEnetAnswer(multi, { choice: [0] })).toBe(false);
  expect(checkEnetAnswer(multi, { choice: [2, 0] })).toBe(true);
});

test("chấm đúng/sai, điền khuyết, trả lời ngắn", () => {
  expect(checkEnetAnswer(byType("truefalse"), { tf: { 0: false, 1: true, 2: true, 3: false } })).toBe(true);
  expect(checkEnetAnswer(byType("truefalse"), { tf: { 0: false, 1: true, 2: true } })).toBe(false);
  expect(checkEnetAnswer(byType("fill"), { blanks: { 0: "6", 1: "2", 2: "0", 3: " 5 " } })).toBe(true);
  expect(checkEnetAnswer(byType("fill"), { blanks: { 0: "6", 1: "2", 2: "5", 3: "0" } })).toBe(false);
  expect(enetAccepted(byType("short"))).toEqual(["9876", "9 876"]);
  expect(checkEnetAnswer(byType("short"), { short: "9 876" })).toBe(true);
  expect(checkEnetAnswer(byType("short"), { short: "9875" })).toBe(false);
});

test("chấm nối và sắp xếp theo đáp án gốc", () => {
  const match = byType("match");
  const right = enetMatchRight(match);
  const ok = Object.fromEntries(match.pairs!.map((p, i) => [i, right.indexOf(p.right)]));
  expect(checkEnetAnswer(match, { match: ok })).toBe(true);
  expect(checkEnetAnswer(match, { match: { ...ok, 0: ok[1]!, 1: ok[0]! } })).toBe(false);
  const order = byType("order");
  expect(checkEnetAnswer(order, { order: order.options!.map((o) => o.text) })).toBe(true);
  expect(checkEnetAnswer(order, { order: order.options!.map((o) => o.text).reverse() })).toBe(false);
});

test("tự luận không chấm tự động", () => {
  expect(checkEnetAnswer(byType("essay", 1), { essay: "bài làm" })).toBeNull();
});

test("tách chỗ trống trong nội dung", () => {
  expect(enetSegments("A [(1)] B [(2)].")).toEqual([{ text: "A " }, { blank: 0 }, { text: " B " }, { blank: 1 }, { text: "." }]);
});

 test("bộ lọc Khối/Môn không trả câu mẫu ngoài phạm vi", () => {
  expect(enetQuestionsFor("Toán", "4")).toHaveLength(21);
  expect(enetQuestionsFor("Toán", "3")).toEqual([]);
  expect(enetQuestionsFor("Tiếng Việt", "4")).toEqual([]);
 });
 test("chỉ xác nhận chương có trong danh sách đích", () => {
  const chapters = [{ id: "g3-ch2", title: "Bảng nhân, bảng chia" }];
  const destination = { grade: "3", subject: "Toán", chapter: "g3-ch2", chapterTitle: "Bảng nhân, bảng chia" };
  expect(enetDestinationValid(destination, chapters)).toBe(true);
  expect(enetDestinationValid({ ...destination, chapter: "" }, chapters)).toBe(false);
  expect(enetDestinationValid({ ...destination, chapter: "t4-ch1" }, chapters)).toBe(false);
  expect(enetDestinationValid(destination, [])).toBe(false);
 });
