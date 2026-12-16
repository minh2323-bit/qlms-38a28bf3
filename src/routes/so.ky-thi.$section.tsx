import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Search } from "lucide-react";
import { AppShell } from "@/components/AppShell";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

type Section = { title: string; subtitle: string; search: string; columns: string[]; rows: string[][] };
const SECTIONS: Record<string, Section> = {
  "chinh-thuc": {
    title: "Kỳ thi chính thức", subtitle: "Các kỳ thi chính thức do Sở tổ chức cho các trường", search: "Tìm tên kỳ thi",
    columns: ["Tên kỳ thi", "Khối", "Môn", "Thời gian", "Số trường tham gia", "Số thí sinh", "Trạng thái"],
    rows: [
      ["Khảo sát chất lượng lớp 9 – Đợt 1", "Khối 9", "Toán, Ngữ văn, Tiếng Anh", "12/10/2026 – 13/10/2026", "652", "118.420", "Sắp diễn ra"],
      ["Khảo sát chất lượng lớp 12 – Đợt 1", "Khối 12", "Toán, Ngữ văn, Tiếng Anh", "20/09/2026 – 21/09/2026", "177", "96.305", "Đã kết thúc"],
      ["Kiểm tra định kỳ cuối kỳ I lớp 5", "Khối 5", "Toán, Tiếng Việt", "22/12/2026", "560", "142.870", "Sắp diễn ra"],
      ["Thi học sinh giỏi cấp Thành phố lớp 9", "Khối 9", "9 môn", "08/01/2027", "480", "5.214", "Sắp diễn ra"],
    ],
  },
  "on-tap": {
    title: "Kỳ thi ôn tập", subtitle: "Các kỳ thi ôn tập do Sở mở cho học sinh luyện tập", search: "Tìm tên kỳ thi",
    columns: ["Tên kỳ thi", "Khối", "Môn", "Thời gian mở", "Số trường tham gia", "Lượt làm bài", "Trạng thái"],
    rows: [
      ["Ôn tập tuyển sinh vào lớp 10 – Toán", "Khối 9", "Toán", "01/09/2026 – 31/05/2027", "640", "286.140", "Đang diễn ra"],
      ["Ôn tập tuyển sinh vào lớp 10 – Ngữ văn", "Khối 9", "Ngữ văn", "01/09/2026 – 31/05/2027", "638", "214.905", "Đang diễn ra"],
      ["Ôn tập tốt nghiệp THPT – Tiếng Anh", "Khối 12", "Tiếng Anh", "15/09/2026 – 15/06/2027", "175", "173.520", "Đang diễn ra"],
      ["Ôn tập cuối kỳ I lớp 5", "Khối 5", "Toán, Tiếng Việt", "01/12/2026 – 20/12/2026", "552", "0", "Sắp diễn ra"],
    ],
  },
  "de-thi": {
    title: "Đề thi", subtitle: "Đề thi dùng cho các kỳ thi cấp Sở", search: "Tìm tên đề thi",
    columns: ["Tên đề thi", "Khối", "Môn", "Số câu", "Thời lượng", "Người tạo", "Ngày tạo"],
    rows: [
      ["Đề khảo sát Toán 9 – Mã 101", "Khối 9", "Toán", "40", "90 phút", "Trần Thị Thu Hương", "02/09/2026"],
      ["Đề khảo sát Ngữ văn 9 – Mã 201", "Khối 9", "Ngữ văn", "6", "120 phút", "Lê Quang Vinh", "03/09/2026"],
      ["Đề khảo sát Tiếng Anh 12 – Mã 301", "Khối 12", "Tiếng Anh", "50", "60 phút", "Trần Thị Thu Hương", "28/08/2026"],
      ["Đề kiểm tra cuối kỳ I Toán 5", "Khối 5", "Toán", "20", "40 phút", "Nguyễn Văn Minh", "10/09/2026"],
    ],
  },
  "ngan-hang-cau-hoi": {
    title: "Ngân hàng câu hỏi", subtitle: "Câu hỏi dùng để ra đề cho các kỳ thi cấp Sở", search: "Tìm nội dung câu hỏi",
    columns: ["Nội dung câu hỏi", "Loại câu hỏi", "Mức độ", "Khối", "Môn", "Người tạo"],
    rows: [
      ["Giải phương trình x² − 5x + 6 = 0", "Một đáp án", "Thông hiểu", "Khối 9", "Toán", "Trần Thị Thu Hương"],
      ["Xác định biện pháp tu từ trong câu thơ sau…", "Tự luận", "Vận dụng", "Khối 9", "Ngữ văn", "Lê Quang Vinh"],
      ["Choose the word whose stress differs from the others", "Một đáp án", "Nhận biết", "Khối 12", "Tiếng Anh", "Trần Thị Thu Hương"],
      ["Tính diện tích hình thang có đáy lớn 12 cm…", "Điền khuyết", "Vận dụng", "Khối 5", "Toán", "Nguyễn Văn Minh"],
      ["Một vật dao động điều hòa với biên độ 5 cm…", "Đúng/Sai", "Thông hiểu", "Khối 12", "Vật lý", "Lê Quang Vinh"],
    ],
  },
};

export const Route = createFileRoute("/so/ky-thi/$section")({
  head: ({ params }) => {
    const title = `${SECTIONS[params.section]?.title ?? "Kỳ thi"} cấp Sở | QLMS`;
    const description = SECTIONS[params.section]?.subtitle ?? "Kỳ thi cấp Sở";
    return {
      meta: [
        { title }, { name: "description", content: description },
        { property: "og:title", content: title }, { property: "og:description", content: description },
        { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: DepartmentExamSection,
});

const STATUS_CLS: Record<string, string> = {
  "Sắp diễn ra": "bg-exam-warning-tint text-exam-warning",
  "Đang diễn ra": "bg-exam-tint text-exam-primary",
  "Đã kết thúc": "bg-exam-success-tint text-exam-success",
};

function DepartmentExamSection() {
  const { section } = Route.useParams();
  const [query, setQuery] = useState("");
  const config = SECTIONS[section];
  if (!config) {
    return (
      <AppShell role="department">
        <p className="text-slate-600">Không tìm thấy mục này. <Link to="/so" className="font-medium text-exam-primary hover:underline">Về trang chủ</Link></p>
      </AppShell>
    );
  }
  const rows = config.rows.filter((r) => (r[0] ?? "").toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <AppShell>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-exam-primary">Kỳ thi cấp Sở</p>
        <h1 className="text-2xl font-bold text-slate-900">{config.title}</h1>
        <p className="text-sm text-slate-500">{config.subtitle}</p>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-4">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={config.search} className="pl-9" aria-label={config.search} />
          </div>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow><TableHead className="w-12">STT</TableHead>{config.columns.map((c) => <TableHead key={c}>{c}</TableHead>)}</TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((r, i) => (
                <TableRow key={r[0]}>
                  <TableCell>{i + 1}</TableCell>
                  {r.map((cell, j) => (
                    <TableCell key={j} className={j === 0 ? "font-medium text-slate-800" : ""}>
                      {STATUS_CLS[cell] ? <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${STATUS_CLS[cell]}`}>{cell}</span> : cell}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
              {rows.length === 0 && <TableRow><TableCell colSpan={config.columns.length + 1} className="py-10 text-center text-slate-500">Không có kết quả phù hợp</TableCell></TableRow>}
            </TableBody>
          </Table>
        </div>
      </div>
    </AppShell>
  );
}
