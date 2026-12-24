import { useMemo, useState } from "react";
import { ArrowLeft, Check, Eye, RotateCcw, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { QUESTION_TYPE_LABEL, QuestionTypeIcon } from "@/components/QuestionFormModal";
import {
  ENET_CHAPTERS, ENET_LEVELS, checkEnetAnswer, enetAccepted, enetAnswerLine, enetChips, enetDragBank,
  enetMatchRight, enetOrderStart, enetPage, enetPageCount, enetQuestionsFor, enetSegments,
  filterEnetQuestions, pickedEnetQuestions, enetDestinationValid, type EnetDestination, type EnetAttempt, type EnetQuestion,
} from "@/lib/enet-question-bank";

import { getKnowledgeTree } from "@/lib/knowledge-tree";

const GRADES = ["1", "2", "3", "4", "5"];
const SUBJECTS = ["Toán", "Tiếng Việt", "Tiếng Anh", "Tự nhiên và Xã hội", "Đạo đức"];

export type EnetTarget = "bank" | "test" | "exam" | "assignment";

const SUBTITLE: Record<EnetTarget, string> = {
  bank: "Chọn câu hỏi để thêm vào ngân hàng câu hỏi của bạn",
  test: "Chọn câu hỏi để thêm vào đề kiểm tra",
  exam: "Chọn câu hỏi để thêm vào bài kiểm tra",
  assignment: "Chọn câu hỏi để thêm vào bài tập giao cho học sinh",
};

const HINT: Record<EnetQuestion["type"], string> = {
  single: "Chọn 1 đáp án đúng.",
  multiple: "Chọn tất cả các đáp án đúng.",
  truefalse: "Chọn Đúng hoặc Sai cho mỗi phát biểu.",
  match: "Nối mỗi ý ở cột trái với ý phù hợp ở cột phải.",
  order: "Sắp xếp theo đúng thứ tự.",
  fill: "Điền đáp án vào các chỗ trống.",
  drag: "Kéo thả đáp án vào các chỗ trống.",
  short: "Nhập câu trả lời ngắn.",
  essay: "Trình bày bài làm của em.",
};

const KEYS = "ABCDEFGH";
const selectCls = "h-10 min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 disabled:bg-slate-100 disabled:text-slate-500";
const footBtn = "inline-flex h-10 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 hover:bg-slate-50";

function TypeTag({ type }: { type: EnetQuestion["type"] }) {
  return (
    <span className="inline-flex items-center gap-1 align-middle text-xs font-medium text-slate-600">
      <QuestionTypeIcon type={type} className="h-3.5 w-3.5" />
      {QUESTION_TYPE_LABEL[type]}
    </span>
  );
}

/** Chọn câu hỏi nguồn, sau đó xác nhận metadata đích trước khi nhập. */
export function EnetQuestionBankDialog(props: {
  open: boolean;
  onClose: () => void;
  target: EnetTarget;
  grade: string;
  subject: string;
  onDone: (picked: EnetQuestion[], destination: EnetDestination) => void;
}) {
  return (
    <Dialog open={props.open} onOpenChange={(o) => !o && props.onClose()}>
      <DialogContent className="flex h-[min(860px,92vh)] w-[calc(100%-2rem)] max-w-[1000px] flex-col gap-0 overflow-hidden rounded-xl p-0 [&>button:last-child]:hidden">
        {props.open && <EnetBody {...props} />}
      </DialogContent>
    </Dialog>
  );
}

function EnetBody({ onClose, target, grade, subject, onDone }: Parameters<typeof EnetQuestionBankDialog>[0]) {
  const [sourceGrade, setSourceGrade] = useState(grade);
  const [sourceSubject, setSourceSubject] = useState(subject);
  const all = useMemo(() => enetQuestionsFor(sourceSubject, sourceGrade), [sourceSubject, sourceGrade]);
  const [destinationStep, setDestinationStep] = useState(false);
  const [destinationGrade, setDestinationGrade] = useState(grade);
  const [destinationSubject, setDestinationSubject] = useState(subject);
  const [destinationChapter, setDestinationChapter] = useState("");
  const destinationChapters = getKnowledgeTree(destinationGrade, destinationSubject);
  const chosenChapter = destinationChapters.find((c) => c.id === destinationChapter);
  const destination: EnetDestination = { grade: destinationGrade, subject: destinationSubject, chapter: destinationChapter, chapterTitle: chosenChapter?.title ?? "" };
  const destinationValid = enetDestinationValid(destination, destinationChapters);
  const changeSource = () => { setSelected([]); setChapter(0); setPage(1); setViewId(null); };
  const [chapter, setChapter] = useState(0);
  const [level, setLevel] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [viewId, setViewId] = useState<string | null>(null);

  const rows = filterEnetQuestions(all, chapter, level);
  const pages = enetPageCount(rows.length);
  const current = Math.min(page, pages);
  const viewing = viewId ? all.find((q) => q.id === viewId) : undefined;

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const finish = () => {
    const picked = pickedEnetQuestions(all, selected);
    if (picked.length === 0) { toast.warning("Chưa chọn câu hỏi nào"); return; }
    setDestinationStep(true);
  };
  const importQuestions = () => {
    if (!destinationValid) return;
    const picked = pickedEnetQuestions(all, selected);
    if (!picked.length) return;
    onDone(picked, destination);
    toast.success(`Đã thêm ${picked.length} câu từ Ngân hàng câu hỏi EnetStudy`);
    onClose();
  };
  const selectedBadge = (
    <span className="inline-flex h-[30px] items-center whitespace-nowrap rounded-lg bg-blue-50 px-3 text-[13px] text-blue-700">
      Đã chọn&nbsp;<b>{selected.length}</b>&nbsp;câu hỏi
    </span>
  );

  return (
    <>
      <div className="flex shrink-0 items-start gap-3 border-b px-5 py-3.5">
        <div className="min-w-0 flex-1">
          <DialogTitle className="text-lg font-semibold leading-normal text-slate-900">Ngân hàng câu hỏi EnetStudy</DialogTitle>
          <DialogDescription className="mt-0.5 text-[13px] text-slate-600">{destinationStep ? "Chọn Khối, Môn và Chương đích cho các câu hỏi đã chọn" : SUBTITLE[target]}</DialogDescription>
        </div>
        <button type="button" onClick={onClose} className="inline-flex h-[30px] items-center gap-1.5 rounded-lg px-2 text-sm text-slate-900 hover:bg-slate-100">
          <X className="h-4 w-4" /> Đóng
        </button>
      </div>

      {destinationStep ? (
        <>
          <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 p-5">
            <h3 className="text-base font-semibold text-slate-900">Thông tin đích</h3>
            <p className="mt-2 text-sm text-slate-600">Thông tin này áp dụng cho {selected.length} câu hỏi đã chọn, không thay đổi câu hỏi gốc trong kho EnetStudy.</p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              <label className="grid gap-2 text-sm font-medium">Khối đích
                <select aria-label="Khối đích" className={selectCls} value={destinationGrade} onChange={(e) => { setDestinationGrade(e.target.value); setDestinationChapter(""); }}>
                  {GRADES.map((g) => <option key={g} value={g}>Khối {g}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium">Môn đích
                <select aria-label="Môn đích" className={selectCls} value={destinationSubject} onChange={(e) => { setDestinationSubject(e.target.value); setDestinationChapter(""); }}>
                  {[...new Set([...SUBJECTS, subject])].map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-sm font-medium">Chương đích
                <select aria-label="Chương đích" className={selectCls} value={destinationChapter} onChange={(e) => setDestinationChapter(e.target.value)}>
                  <option value="">Chọn chương đích</option>
                  {destinationChapters.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                </select>
              </label>
            </div>
            {!destinationChapters.length && <p className="mt-4 text-sm text-slate-600">Chưa có chương trong dữ liệu mẫu cho Khối {destinationGrade} – {destinationSubject}.</p>}
          </div>
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2.5 border-t px-5 py-3">
            {selectedBadge}
            <button type="button" onClick={() => setDestinationStep(false)} className={footBtn}><ArrowLeft className="h-4 w-4" />Quay lại</button>
            <button type="button" onClick={onClose} className={footBtn}>Huỷ</button>
            <button type="button" disabled={!destinationValid} onClick={importQuestions} className="h-10 rounded-lg bg-exam-primary px-4 text-sm font-semibold text-white disabled:opacity-50">Xác nhận</button>
          </div>
        </>
      ) : !viewing ? (
        <>
          <div className="grid shrink-0 grid-cols-2 gap-2.5 border-b px-5 py-3 md:grid-cols-4">
            <select aria-label="Khối" value={sourceGrade} onChange={(e) => { setSourceGrade(e.target.value); changeSource(); }} className={selectCls}>{GRADES.map((g) => <option key={g} value={g}>Khối {g}</option>)}</select>
            <select aria-label="Môn" value={sourceSubject} onChange={(e) => { setSourceSubject(e.target.value); changeSource(); }} className={selectCls}>{[...new Set([...SUBJECTS, subject])].map((s) => <option key={s} value={s}>{s}</option>)}</select>
            <select aria-label="Chương / bài" className={selectCls} value={chapter}
              onChange={(e) => { setChapter(Number(e.target.value)); setPage(1); }}>
              {ENET_CHAPTERS.map((c, i) => <option key={c} value={i}>{c}</option>)}
            </select>
            <select aria-label="Mức độ" className={selectCls} value={level}
              onChange={(e) => { setLevel(e.target.value); setPage(1); }}>
              <option value="">Tất cả mức độ</option>
              {ENET_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>

          <div className="flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto bg-slate-100 px-5 py-3">
            {rows.length === 0 && (
              <div className="p-10 text-center text-[13px] text-slate-500">
                {all.length === 0
                  ? `Kho EnetStudy chưa có câu hỏi cho Khối ${sourceGrade} – ${sourceSubject}.`
                  : "Không có câu hỏi phù hợp bộ lọc."}
              </div>
            )}
            {enetPage(rows, current).map((q) => {
              const on = selected.includes(q.id);
              const chips = enetChips(q);
              return (
                <div key={q.id} data-testid="enet-question"
                  className={`rounded-[10px] border bg-white px-4 py-3.5 ${on ? "border-blue-600 ring-1 ring-blue-600" : "border-slate-200"}`}>
                  <div className="flex items-start gap-2.5">
                    <input type="checkbox" aria-label={`Chọn câu ${q.no}`} checked={on} onChange={() => toggle(q.id)}
                      className="mt-0.5 h-[17px] w-[17px] shrink-0 cursor-pointer accent-blue-600" />
                    <div className="min-w-0 flex-1 text-sm leading-normal text-slate-900">
                      <span className="text-amber-700">[{q.level}]</span> <b>{q.text}</b>{" "}
                      <span className="ml-1"><TypeTag type={q.type} /></span>
                    </div>
                    <button type="button" title="Xem chi tiết" aria-label={`Xem chi tiết câu ${q.no}`} onClick={() => setViewId(q.id)}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-blue-600 hover:bg-blue-50">
                      <Eye className="h-4 w-4" />
                    </button>
                  </div>
                  {chips.length > 0 && (
                    <div className="ml-[27px] mt-2.5 flex flex-wrap gap-2">
                      {chips.map((c, i) => (
                        <span key={i} className={`inline-flex items-center gap-0.5 rounded-lg border px-2.5 py-1 text-[13px] ${
                          c.correct ? "border-green-200 bg-green-50 font-semibold text-green-700" : "border-slate-200 bg-white text-slate-900"}`}>
                          <b className={c.correct ? "text-green-700" : "text-blue-600"}>{c.key}</b>{c.text}
                        </span>
                      ))}
                    </div>
                  )}
                  {q.answer && (
                    <div className="ml-[27px] mt-2 text-[13px] italic text-slate-600">
                      {q.type === "essay" ? "Gợi ý" : "Đáp án"}: {q.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center justify-end gap-1.5 border-t px-5 py-2">
            <span className="mr-2 text-[13px] text-slate-600"><b className="text-blue-600">{rows.length}</b> câu hỏi</span>
            <button type="button" aria-label="Trang trước" onClick={() => setPage(Math.max(1, current - 1))}
              className="h-[30px] w-[30px] rounded-md border border-slate-200 bg-white">‹</button>
            {Array.from({ length: pages }, (_, i) => (
              <button key={i} type="button" aria-label={`Trang ${i + 1}`} aria-current={i + 1 === current ? "page" : undefined}
                onClick={() => setPage(i + 1)}
                className={`h-[30px] min-w-[30px] rounded-md text-[13px] ${i + 1 === current ? "bg-blue-600 font-semibold text-white" : "border border-slate-200 bg-white text-slate-900"}`}>
                {i + 1}
              </button>
            ))}
            <button type="button" aria-label="Trang sau" onClick={() => setPage(Math.min(pages, current + 1))}
              className="h-[30px] w-[30px] rounded-md border border-slate-200 bg-white">›</button>
          </div>
          <div className="flex shrink-0 items-center justify-end gap-2.5 border-t px-5 py-3">
            {selectedBadge}
            <button type="button" onClick={onClose} className={`${footBtn} min-w-[100px] justify-center border-slate-300`}>Huỷ</button>
            <button type="button" onClick={finish}
              className="h-10 min-w-[100px] rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">Hoàn tất</button>
          </div>
        </>
      ) : (
        <EnetTryView key={viewing.id} q={viewing} picked={selected.includes(viewing.id)} badge={selectedBadge}
          onBack={() => setViewId(null)}
          onPick={() => { if (!selected.includes(viewing.id)) toggle(viewing.id); setViewId(null); }} />
      )}
    </>
  );
}

/** Xem chi tiết và làm thử một câu hỏi trước khi chọn. */
function EnetTryView({ q, picked, badge, onBack, onPick }: {
  q: EnetQuestion; picked: boolean; badge: React.ReactNode; onBack: () => void; onPick: () => void;
}) {
  const [a, setA] = useState<EnetAttempt>({});
  const [checked, setChecked] = useState(false);
  const [leftPick, setLeftPick] = useState<number | null>(null);
  const [focusBlank, setFocusBlank] = useState<number | null>(null);
  const patch = (p: EnetAttempt) => { if (!checked) setA((s) => ({ ...s, ...p })); };
  const result = checked ? checkEnetAnswer(q, a) : null;
  const opts = q.options ?? [];
  const accepted = enetAccepted(q);
  const blanks = a.blanks ?? {};
  const hasBlanks = q.type === "fill" || q.type === "drag";
  const state = (ok: boolean) => (ok ? "border-green-600 bg-green-50" : "border-red-500 bg-red-50");

  const fillWord = (w: string) => {
    let target = focusBlank != null && !blanks[focusBlank] ? focusBlank : accepted.findIndex((_, i) => !blanks[i]);
    if (target < 0) target = focusBlank ?? 0;
    patch({ blanks: { ...blanks, [target]: w } });
    setFocusBlank(null);
  };

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto bg-slate-50 p-5">
        <div className="mx-auto max-w-[760px] rounded-lg border border-slate-200 bg-white p-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <TypeTag type={q.type} />
            <span className="text-xs text-amber-700">{q.level}</span>
          </div>
          {hasBlanks ? (
            <div className="text-base font-semibold leading-[2.2] text-slate-900">
              {enetSegments(q.text).map((s, i) => "text" in s ? <span key={i}>{s.text}</span> : (
                <input key={i} aria-label={`Chỗ trống ${s.blank + 1}`} placeholder={`(${s.blank + 1})`}
                  value={blanks[s.blank] ?? ""} readOnly={checked}
                  onFocus={() => setFocusBlank(s.blank)}
                  onChange={(e) => patch({ blanks: { ...blanks, [s.blank]: e.target.value } })}
                  style={{ width: Math.max(64, ((accepted[s.blank] ?? "").length + 2) * 11) }}
                  className={`mx-1 h-8 rounded-lg border-[1.5px] text-center text-[15px] font-semibold text-blue-700 outline-hidden ${
                    checked ? state((blanks[s.blank] ?? "").replace(/\s+/g, "").toLowerCase() === (accepted[s.blank] ?? "").replace(/\s+/g, "").toLowerCase())
                    : focusBlank === s.blank ? "border-blue-600 bg-blue-50" : "border-blue-300 bg-white"}`} />
              ))}
            </div>
          ) : (
            <div className="text-base font-semibold leading-relaxed text-slate-900">{q.text}</div>
          )}
          <div className="mt-1 text-[13px] text-slate-500">{HINT[q.type]}</div>

          {(q.type === "single" || q.type === "multiple") && (
            <div className="mt-4 flex flex-col gap-2.5">
              {opts.map((o, i) => {
                const on = (a.choice ?? []).includes(i);
                const multi = q.type === "multiple";
                return (
                  <button key={i} type="button" aria-pressed={on}
                    onClick={() => patch({ choice: multi ? (on ? (a.choice ?? []).filter((x) => x !== i) : [...(a.choice ?? []), i]) : [i] })}
                    className={`flex w-full items-center gap-3 rounded-lg border px-3.5 py-3 text-left text-sm text-slate-900 ${
                      checked && o.correct ? "border-green-600 bg-green-50" : checked && on ? "border-red-500 bg-red-50"
                      : on ? "border-blue-600 bg-blue-50" : "border-slate-200 bg-white"}`}>
                    <span className={`grid h-[18px] w-[18px] shrink-0 place-items-center border-[1.5px] ${multi ? "rounded-[5px]" : "rounded-full"} ${
                      on ? "border-blue-600" : "border-slate-400"} ${on && multi ? "bg-blue-600" : "bg-white"}`}>
                      {on && !multi && <span className="h-2 w-2 rounded-full bg-blue-600" />}
                      {on && multi && <Check className="h-3 w-3 text-white" strokeWidth={3} />}
                    </span>
                    <b className="w-[18px] text-blue-600">{KEYS[i]}</b><span className="flex-1">{o.text}</span>
                    {checked && (o.correct || on) && (
                      <span className={`text-xs font-semibold ${o.correct ? "text-green-700" : "text-red-700"}`}>{o.correct ? "Đúng" : "Sai"}</span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {q.type === "truefalse" && (
            <div className="mt-4 flex flex-col gap-2.5">
              {opts.map((o, i) => {
                const val = a.tf?.[i];
                const btn = (v: boolean, label: string, onCls: string) => (
                  <button type="button" aria-pressed={val === v} aria-label={`${label}: ${o.text}`}
                    onClick={() => patch({ tf: { ...(a.tf ?? {}), [i]: v } })}
                    className={`h-[30px] rounded-lg border px-3 text-[13px] ${val === v ? `${onCls} font-semibold text-white` : "border-slate-200 bg-white text-slate-900"}`}>
                    {label}
                  </button>
                );
                return (
                  <div key={i} className={`flex items-center gap-2.5 rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 ${
                    checked ? state(val === o.correct) : "border-slate-200 bg-white"}`}>
                    <b className="w-[18px] text-blue-600">{KEYS[i]}</b><span className="flex-1">{o.text}</span>
                    {btn(true, "Đúng", "border-green-700 bg-green-700")}
                    {btn(false, "Sai", "border-red-700 bg-red-700")}
                  </div>
                );
              })}
            </div>
          )}

          {q.type === "match" && <MatchTry q={q} a={a} checked={checked} leftPick={leftPick} setLeftPick={setLeftPick} patch={patch} />}

          {q.type === "order" && (() => {
            const order = a.order ?? enetOrderStart(q);
            const move = (i: number, d: number) => {
              const next = order.slice();
              [next[i], next[i + d]] = [next[i + d]!, next[i]!];
              patch({ order: next });
            };
            return (
              <div className="mt-4 flex flex-col gap-2">
                {order.map((t, i) => (
                  <div key={t} className={`flex items-center gap-2.5 rounded-lg border py-2 pl-3.5 pr-2.5 text-sm text-slate-900 ${
                    checked ? state(t === opts[i]?.text) : "border-slate-200 bg-white"}`}>
                    <span className="grid h-[22px] w-[22px] shrink-0 place-items-center rounded-full bg-blue-50 text-xs font-semibold text-blue-700">{i + 1}</span>
                    <span className="flex-1">{t}</span>
                    <button type="button" aria-label={`Đưa lên: ${t}`} disabled={i === 0 || checked} onClick={() => move(i, -1)}
                      className="h-[30px] w-[30px] rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40">↑</button>
                    <button type="button" aria-label={`Đưa xuống: ${t}`} disabled={i === order.length - 1 || checked} onClick={() => move(i, 1)}
                      className="h-[30px] w-[30px] rounded-lg border border-slate-200 bg-white text-slate-600 disabled:opacity-40">↓</button>
                  </div>
                ))}
              </div>
            );
          })()}

          {q.type === "drag" && (
            <div className="mt-4 rounded-lg border border-dashed border-blue-200 bg-slate-50 p-3">
              <div className="mb-2 text-xs text-slate-500">Bấm vào một số để điền vào chỗ trống đang chọn (hoặc chỗ trống đầu tiên còn trống):</div>
              <div className="flex flex-wrap gap-2">
                {enetDragBank(q).map((w) => (
                  <button key={w} type="button" disabled={checked} onClick={() => fillWord(w)}
                    className="h-8 rounded-lg border border-blue-200 bg-white px-3.5 text-sm font-semibold text-blue-700">{w}</button>
                ))}
              </div>
            </div>
          )}

          {q.type === "short" && (
            <div className="mt-4">
              <label htmlFor="en-ans" className="mb-1.5 block text-[13px] text-slate-600">Câu trả lời</label>
              <input id="en-ans" placeholder="Nhập câu trả lời" value={a.short ?? ""} readOnly={checked}
                onChange={(e) => patch({ short: e.target.value })}
                className={`h-10 w-full rounded-lg border-[1.5px] px-3 text-sm ${checked ? state(result === true) : "border-slate-200"}`} />
            </div>
          )}

          {q.type === "essay" && (
            <div className="mt-4">
              <label htmlFor="en-essay" className="mb-1.5 block text-[13px] text-slate-600">Bài làm</label>
              <textarea id="en-essay" rows={6} placeholder="Nhập bài làm" value={a.essay ?? ""}
                onChange={(e) => setA((s) => ({ ...s, essay: e.target.value }))}
                className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm" />
            </div>
          )}

          {checked && (
            <div role="status" className={`mt-4 rounded-lg border px-3.5 py-3 text-sm ${
              result === null ? "border-blue-300 bg-blue-50 text-blue-700"
              : result ? "border-green-300 bg-green-50 text-green-800" : "border-red-300 bg-red-50 text-red-700"}`}>
              <div className="font-semibold">
                {result === null ? "Câu tự luận – giáo viên chấm thủ công" : result ? "Chính xác!" : "Chưa đúng"}
              </div>
              <div className="mt-1 text-slate-600">{enetAnswerLine(q)}</div>
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5 border-t px-5 py-3">
        <button type="button" onClick={onBack} className={footBtn}><ArrowLeft className="h-4 w-4" /> Quay lại</button>
        <div className="flex flex-wrap items-center gap-2.5">
          {badge}
          <button type="button" className={footBtn}
            onClick={() => { setA({}); setChecked(false); setLeftPick(null); setFocusBlank(null); }}>
            <RotateCcw className="h-4 w-4" /> Làm lại
          </button>
          <button type="button" className={`${footBtn} border-green-300 text-green-800`}
            onClick={() => { setChecked(true); setLeftPick(null); }}>Kiểm tra đáp án</button>
          <button type="button" onClick={onPick}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700">
            <Check className="h-4 w-4" /> {picked ? "Đã chọn – Quay lại" : "Chọn câu hỏi"}
          </button>
        </div>
      </div>
    </>
  );
}

const ROW = 52;
const GAP = 12;
const LINK_W = 96;

function MatchTry({ q, a, checked, leftPick, setLeftPick, patch }: {
  q: EnetQuestion; a: EnetAttempt; checked: boolean; leftPick: number | null;
  setLeftPick: (i: number | null) => void; patch: (p: EnetAttempt) => void;
}) {
  const pairs = q.pairs ?? [];
  const right = enetMatchRight(q);
  const links = a.match ?? {};
  const leftOf = (j: number) => {
    const hit = Object.entries(links).find(([, v]) => v === j);
    return hit ? Number(hit[0]) : null;
  };
  const good = (i: number) => right[links[i] ?? -1] === pairs[i]?.right;
  const without = (i: number) => Object.fromEntries(Object.entries(links).filter(([k]) => Number(k) !== i));
  const box = (linked: boolean, ok: boolean | null, sel: boolean) =>
    `flex w-full items-center gap-2.5 rounded-lg border-[1.5px] px-3.5 text-left text-sm text-slate-900 ${
      ok === true ? "border-green-600 bg-green-50" : ok === false ? "border-red-500 bg-red-50"
      : sel ? "border-blue-600 bg-blue-50 ring-3 ring-blue-200" : linked ? "border-blue-600 bg-white" : "border-slate-200 bg-white"}`;
  const dot = (on: boolean) => `h-2.5 w-2.5 shrink-0 rounded-full ${on ? "bg-blue-600" : "border-[1.5px] border-slate-400 bg-white"}`;
  const height = pairs.length * ROW + (pairs.length - 1) * GAP;
  const y = (k: number) => k * (ROW + GAP) + ROW / 2;

  return (
    <>
      <div className="mt-3 text-xs text-slate-500">Bấm một ý ở cột trái, rồi bấm ý tương ứng ở cột phải để nối. Bấm lại ý đã nối để bỏ.</div>
      <div className="mt-2.5 grid grid-cols-[minmax(0,1fr)_96px_minmax(0,1fr)]">
        <div className="flex flex-col" style={{ gap: GAP }}>
          {pairs.map((p, i) => {
            const linked = links[i] != null;
            return (
              <button key={i} type="button" style={{ height: ROW }} aria-pressed={leftPick === i}
                className={box(linked, checked && linked ? good(i) : null, leftPick === i)}
                onClick={() => {
                  if (checked) return;
                  if (linked) { patch({ match: without(i) }); setLeftPick(null); } else setLeftPick(leftPick === i ? null : i);
                }}>
                <span className="min-w-0 flex-1 truncate">{p.left}</span><span className={dot(linked || leftPick === i)} />
              </button>
            );
          })}
        </div>
        <div className="relative">
          <svg width="100%" height={height} viewBox={`0 0 ${LINK_W} ${height}`} preserveAspectRatio="none" className="absolute inset-0 overflow-visible" aria-hidden="true">
            {Object.entries(links).map(([k, j]) => (
              <line key={k} x1={2} y1={y(Number(k))} x2={LINK_W - 4} y2={y(j)} strokeWidth={2} strokeLinecap="round"
                stroke={!checked ? "#2563EB" : good(Number(k)) ? "#16A34A" : "#E13236"} />
            ))}
          </svg>
        </div>
        <div className="flex flex-col" style={{ gap: GAP }}>
          {right.map((b, j) => {
            const from = leftOf(j);
            return (
              <button key={j} type="button" style={{ height: ROW }}
                className={box(from != null, checked && from != null ? good(from) : null, false)}
                onClick={() => {
                  if (checked) return;
                  if (from != null) { patch({ match: without(from) }); return; }
                  if (leftPick == null) { toast.info("Chọn một ý ở cột trái trước"); return; }
                  patch({ match: { ...links, [leftPick]: j } });
                  setLeftPick(null);
                }}>
                <span className={dot(from != null)} /><span className="min-w-0 flex-1 truncate">{b}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
}

/** Nhãn "New" đi kèm các điểm vào kho EnetStudy. */
export function EnetNewTag() {
  return <span className="inline-flex h-[18px] items-center rounded-full bg-green-100 px-1.5 text-[11px] font-bold text-green-700">New</span>;
}
