import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listExams from "./tools/list-exams";
import getExam from "./tools/get-exam";
import listMatrices from "./tools/list-matrices";
import listCurriculum from "./tools/list-curriculum";

// Vite inlines the stable ref; the published backend URL may be a proxy, which issuer matching rejects.
const projectRef = import.meta.env["VITE_SUPABASE_PROJECT_ID"] ?? "project-ref-unset";

export default defineMcp({
  name: "qlms-mockup",
  title: "QLMS mockup",
  version: "0.1.0",
  instructions:
    "Read-only tools for the QLMS teaching-management demo app. Use `list_curriculum` to browse chapters and lessons, `list_exams` / `get_exam` for exams and their questions, and `list_matrices` for exam matrices.",
  // Callers must sign in through the app's OAuth flow; copied session tokens carry no client claim and are rejected.
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listCurriculum, listExams, getExam, listMatrices],
});
