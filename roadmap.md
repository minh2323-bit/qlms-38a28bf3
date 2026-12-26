# DTI overview number navigation

- [x] Remove the teacher activity progress bar and its legend from the supplied image.
- [x] Make indicator, resource index and teacher contribution numbers open their corresponding report tabs.
- [x] Verify the clickable numbers and removal in the live report.
- [x] Make every index tile, donut chart and monthly bar open its matching report tab; the HLBQ index scrolls to the copyright section.

# DTI overview readability and indicators

- [x] Show selected school year and mock report update time in the page subtitle.
- [x] Increase overview section text; rename the main section with an icon and matching copyright heading size.
- [x] Remove the three lower indicators and replace lesson-content rate with homework completion; verify filters and layout.

# Merge school statistics into DTI overview

- [x] Replace indexes and add five school donut charts in a two/three layout.
- [x] Add a horizontally scrollable four-series monthly chart after teacher/grade activity.
- [x] Replace the final three panels with copyright statistics; preserve overview filters and verify.

# Monitoring fixes

# Principal DTI overview

- [x] Remove target levels and add a slide-out unit/grade/date filter applied to every overview statistic.
- [x] Reorder and redesign six index tiles without subtitles; verify filtering and reset.

- [x] Add the default Tổng quan tab using the existing mock report data, with indicators and links to detailed tabs.
- [x] Verify overview, detail navigation and existing tab links; the overview stays within the mobile content width, while the existing shared header overflows on narrow screens.
- [x] Match the two supplied screenshots: target indicators, six summary tiles, teacher activity, grade chart, material types, question matrix and lecture participation.
- [x] Verify the reference layout and report navigation at desktop and mobile sizes.

# Source picker destination class

- [x] Remove the internal class selector and show the outer destination class below the title.
- [x] Limit imports to the outer destination class while preserving source assignment counts.
- [x] Verify destination import behavior with tests and the live popup.

# Exam provenance popup

- [x] Distinguish official/practice exam types and add organizer level beside the type.
- [x] Verify the source popup and existing exam import tests.

# Content assignment class selection

- [x] Disable the class picker until content is selected; offer only that content's assigned classes, selected in full by default.
- [x] Show assigned student count beside assigned class count and rename the teacher picker date to Ngày giao.
- [x] Verify selection, reset and import behavior with focused tests and the live popup.

# Transfer tags and source history

- [x] Add exam transfer-count tags and rename the picker label to Loại điểm CSDL.
- [x] Record source-specific transfer times on both pages and the exam transferer's name and position.
- [x] Verify repeated transfers, empty history and both source dialogs.

# Exam column source management

- [x] Add vertical menus with lock/unlock, tracing, removal and exam-only replacement while preserving BGH permissions.
- [x] Provide sources for all existing exam scores and verify teacher read-only and BGH management flows.

# Teacher column source management

- [x] Use compact vertical column menus with lock icons only inside menu options.
- [x] Supply provenance for every existing score and verify scoped source details.

- [x] Require single grade, class and subject selections; remove their table/export columns.
- [x] Add column menus, source details, scoped removal and replacement using the content picker.
- [x] Verify default selection, source replacement and lock rules with tests and browser checks.

- [x] Restore teacher assessment-column unlocking after confirmation and verify editing/reconfirmation.
- [x] Align the principal class report's class-size total and verify the footer.

# Official exams

- [x] Match the uploaded HTML official-exam interface and complete one/multiple-session mock creation flow.
- [x] Apply leadership, department head/deputy, and assigned-teacher presentation permissions and approval visibility.
- [x] Verify mock creation, approval, viewing, supervision and grading flows and focused rule tests.

Scope: this project remains a mockup. Exam data and account selection are in-memory; real authenticated permissions, durable storage and live student submissions are not implemented.

# Teacher score transfer

- [x] Add the final teacher Statistics & Reports submenu and assessment-score page.
- [x] Verify multi-select filters, score validation, export and mock confirmation/locking.

# Score type filter

- [x] Add matching checked score-type dropdowns to both score-transfer pages.
- [x] Verify column visibility, teacher confirmed-column restrictions, and filtered exports.

# Subject filters and transfer reminders

- [x] Add subject columns and default-all multi-checkbox subject filters on both transfer pages, including exports.
- [x] Add the linked GKI/CKI reminder and dark warning text with red horizontal borders.
- [x] Verify subject selection, exports and reminder navigation.

# Add scores from other exams

- [x] Add shared plus-button picker with score type, search, level filter, grouped single-choice exam list and confirmation on both transfer pages.
- [x] Import selected exam scores without overwriting existing columns; exclude already-added exams and preserve existing confirmation permissions.
- [x] Verify picker filters, single selection, added columns and exports with focused tests and browser checks.

# Content picker wording and class filter

- [x] Rename the teacher picker search field to "Tìm tên nội dung" and drop the Bài tập / Bài kiểm tra labels above the list.
- [x] Swap the exam-level filter for a class-name filter when Bài tập or Bài kiểm tra is selected, importing only that class's scores.
- [x] Verify both pickers in the browser and keep the focused filter tests passing.
# Quản trị Sở account

- [x] Add the Quản trị Sở account to the avatar switcher with its own menu.
- [x] Build Trang chủ, Quản lý học liệu (approval tabs driven by Cấu hình), Kỳ thi cấp Sở (4 submenus), Quản lý tài khoản and Cấu hình.
- [x] Test the approval-tab rule and check the flow in the browser.

# Sở dashboard redesign
- [x] Replace the overview with the requested global filters, six KPIs and analysis charts.
- [x] Add unit ranking/zero-activity tabs, review queue and trending resources using consistent mock data.
- [x] Verify filter calculations, moderation updates and the dashboard in the browser.

# Sở material management reference layout
- [x] Match toolbar, left filters and selectable material table to the supplied reference.
- [x] Preserve approval configuration and actions; verify filters and selection in the browser.

# Giao diện cấp Sở theo ảnh
- [x] Đồng bộ nền xanh nhạt, khung trắng, chữ và màu thao tác theo hai ảnh mẫu.
- [x] Kiểm tra Trang chủ và Quản lý học liệu trên trình duyệt, giữ nguyên các chức năng.

# Sở menu bar and account pages
- [x] Wide Sở sidebar with icons, full labels and indented sub-items.
- [x] Quản lý tài khoản sub-pages: Tài khoản nhân sự, Đồng bộ CSDL, Nhật ký hoạt động.

# Sở: Học liệu số menu and exam list actions
- [x] Group Kho học liệu (new page) and Quản lý học liệu under the Học liệu số menu.
- [x] Kỳ thi chính thức / ôn tập: Duyệt, Bỏ duyệt, Tạo kỳ thi and a right-side Bộ lọc panel (Khối, Môn, Chương, Thời gian tổ chức, Trạng thái; Đặt lại / Tìm kiếm).
- [x] Tạo kỳ thi reuses the existing flows: 4 steps with ca thi for chính thức, 3 steps for ôn tập.

# EnetStudy destination metadata
- [x] Enable source grade/subject filters and add destination confirmation.
- [x] Preserve destination metadata in all four hosts and verify tests/browser (full browser flow checked in personal question bank).

# Trang chủ cấp Sở: chỉ số và biểu đồ
- [x] Đổi sáu chỉ số và thêm bốn biểu đồ tròn.
- [x] Biểu đồ đường theo cấp học có tab Học liệu/Bài giảng; cột kép đóng góp/khai thác; ô độ phủ chỉ một số.
- [x] Kiểm tra số liệu, bộ lọc và hiển thị trình duyệt.

# Trang chủ cấp Sở: bộ lọc và mô tả chỉ số
- [x] Bỏ nhãn Dữ liệu mô phỏng và thêm nút Tìm kiếm cạnh Đặt lại.
- [x] Cập nhật mô tả mặc định; khi tìm kiếm, hiển thị phạm vi đã áp dụng và tính lại số liệu.
- [x] Kiểm tra luồng nhập bộ lọc, tìm kiếm, đặt lại trên trình duyệt.

# Sở pages background

- [x] Remove the pale blue page background from every Sở page and return to the shared white/gray canvas.
- [x] Drop the white wrapper that only existed to cover the blue canvas on the official-exam creation page.
- [x] Verify the canvas on home, exam list, exam creation, materials, library and staff pages.
