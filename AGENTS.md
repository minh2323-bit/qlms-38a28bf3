<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- School class cards and details share identity metadata from `src/lib/school-classes.ts`; keep dedicated school IDs separate from existing teacher class IDs to prevent cross-class navigation.
- Official exams use `src/lib/official-exams.ts` as their shared mock domain store and `src/components/exams` for list, creation and detail flows; all account checks are presentation-only, not authenticated authorization.
- The mock account selector shares in-memory context through `src/lib/demo-account.ts` so shared exam URLs retain the selected account without browser-storage authorization claims.
- Teacher assessment transfer uses a separate mock domain from exam transfer so assessment edits and confirmation locks cannot affect exam scores; confirmation remains in-memory, not a live CSDL integration.
- Both score-transfer pages share ScoreTypeFilter and score-column selection logic; visibility selection only narrows available columns and never changes score data or confirmation permissions.
- Exam transfer uses the shared multi-subject filter; teacher transfer requires a single grade/class/subject scope so each table and export contains only that teaching context.
- Both transfer pages share ExamScorePicker and exam-score-import adapters; imported exams add independent in-memory score columns, match students by CCCD plus subject, and never overwrite existing scores or bypass confirmation locks.
- Content picker assignment counts and class options use the selected source's full student roster; outer scope filters content availability only, so assignment metadata stays consistent.
- Teacher source imports use the outer destination class without an internal class selector; retain full source rosters for assignment counts so metadata stays accurate.
- Teacher column locks, removal and source metadata are scoped by grade/class/subject; replacement uses the shared picker and teacher-score-columns validation to preserve other contexts and reject locked edits. Source dates are recorded as the mock import date when original grading timestamps are unavailable.
- Seed teacher-score provenance from the same mock rows as the displayed values; new imports write scores only into the scope where their source is recorded, so populated cells always retain traceable content.
- Exam-transfer column sources remain separate from teacher assessments; exam-score-columns enforces exam-only replacement and mock BGH/lock checks, while teachers may only trace confirmed columns.
- Transfer receipts use shared formatting and tags but remain in each page's in-memory source entry; append every successful transfer and reset receipts on source replacement to avoid attributing old transfers to new content.
- Exam provenance stores official/practice classification separately from organizer level so tracing does not infer exam type from its name or level; legacy exam sources default to official.
- DTI activity indicators and teacher/class panels derive from detail-report rows; resource indexes, donut charts, monthly series and copyright statistics share the school-statistics mock store with the existing school page to preserve its totals and URL.
- School resource totals use stable mock grade/activity buckets when filtering DTI; keep bucket sums equal to the original school totals and use the submitted overview filter for all imported sections.
- DTI overview applies one submitted filter to every dataset via the existing mock report unit/activity assignments; keep draft filter edits separate until search so charts and index totals use the same scope.
- AppShell can expose a controlled school-year selection to report pages so the header and report subtitle stay synchronized; the displayed DTI update timestamp describes the mock dataset, not page load time.
- DTI homework completion compares submitted homework with explicit assigned-homework totals in student mock rows, never teacher grading counts or lesson-content rates.
- The Sở administrator lives under `/so/*` with its own AppShell role and nav; `src/lib/department.ts` is its in-memory store so the Cấu hình approval switch and Quản lý học liệu share one state across navigation.
- Sở dashboard analytics use department material identities and moderation state with explicitly labeled supplemental mock usage/question metrics; one URL filter scopes all cards, charts and lists, and period comparisons use an equal-length preceding interval to avoid invented growth.
- Sở exam lists use the `src/lib/department-exams.ts` in-memory store; creation reuses the school wizards through a `department` prop (save/exit callbacks) instead of copying the steps, so both levels keep one flow.
- Sở Kho học liệu derives its items from the `department.ts` materials and approval switch via `department-library.ts`, so the Kho never lists a material Quản lý học liệu has not released.
- Teacher EnetStudy question import uses one shared `EnetQuestionBankDialog` backed by the `src/lib/enet-question-bank.ts` mock store; each host screen maps picked questions to its own question type so the picker stays independent of host data shapes.
- `AppShell` owns the single sonner `Toaster` for every role; pages must not mount their own or toasts render twice.
- The assistant connection (`src/lib/mcp`) requires OAuth through Lovable Cloud; `/login` and the consent route exist only for that flow, so the mock app pages stay open and the demo account selector remains presentation-only.
- `tsconfig.json` excludes `*.test.*` files because `bun:test` types redefine `fetch` and break the generated Cloud clients; tests are checked by `bun test` only.
