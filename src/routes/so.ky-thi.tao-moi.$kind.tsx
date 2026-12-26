import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { OfficialExamWizard } from "@/components/exams/OfficialExamWizard";
import { ExamSessionFlow } from "@/routes/ky-thi.tao-moi.$kind";
import { addDepartmentExam } from "@/lib/department-exams";
import { getKnowledgeTree } from "@/lib/knowledge-tree";

const KINDS: Record<string, string> = { "chinh-thuc": "Tạo kỳ thi chính thức cấp Sở", "on-tap": "Tạo kỳ thi ôn tập cấp Sở" };

export const Route = createFileRoute("/so/ky-thi/tao-moi/$kind")({
  head: ({ params }) => {
    const title = `${KINDS[params.kind] ?? "Tạo kỳ thi cấp Sở"} | QLMS`;
    const description = "Tạo kỳ thi cấp Sở theo các bước: thông tin kỳ thi, nội dung đề, thí sinh và ca thi.";
    return { meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ] };
  },
  component: DepartmentExamCreate,
});

const chapterName = (grade: string, subject: string, chapter: string) =>
  getKnowledgeTree(grade, subject).find((c) => c.id === chapter)?.title ?? chapter;
const dayOf = (dateTime: string) => dateTime.slice(0, 10);

function DepartmentExamCreate() {
  const { kind } = Route.useParams();
  const navigate = useNavigate();
  const onExit = () => { void navigate({ to: "/so/ky-thi/$section", params: { section: kind } }); };

  // Same creation steps as the school flows: 3 steps for ôn tập, a 4th "Quản lý ca thi" step for chính thức.
  if (kind === "on-tap") {
    return (
      <ExamSessionFlow
        kind="on-tap"
        department={{
          onExit,
          onSave: (e) => addDepartmentExam({
            kind: "practice", name: e.name, grade: e.grade, subjects: [e.subject], chapter: chapterName(e.grade, e.subject, e.chapter),
            start: dayOf(e.startAt), end: dayOf(e.endAt || e.startAt), participants: e.candidates,
          }),
        }}
      />
    );
  }
  if (kind === "chinh-thuc") {
    return (
      <AppShell>
        {/* Sở pages put their content on a white surface; the wizard otherwise sat directly on the pale blue canvas. */}
        <div className="bg-card rounded-2xl border shadow-sm p-6">
          <OfficialExamWizard
            department={{
              onExit,
              onSave: (e) => addDepartmentExam({
                kind: "official", name: e.name, grade: e.grade, subjects: [e.subject], chapter: chapterName(e.grade, e.subject, e.chapter),
                start: dayOf(e.start), end: dayOf(e.end || e.start), participants: e.students.length,
              }),
            }}
          />
        </div>
      </AppShell>
    );
  }
  return (
    <AppShell>
      <p className="text-muted-foreground">Không tìm thấy loại kỳ thi này. <Link to="/so" className="font-medium text-primary hover:underline">Về trang chủ</Link></p>
    </AppShell>
  );
}
