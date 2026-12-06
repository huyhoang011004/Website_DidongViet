---
name: archify
description: Chuyển kiến trúc hệ thống, codebase hoặc state machine thành file HTML/SVG tương tác độc lập (zoom/pan, search, trace dependency, dark/light mode).
---

# Archify - Interactive System Architecture & Diagram Engine

Skill này hướng dẫn tạo **file HTML tương tác độc lập (Self-contained Interactive HTML)** trực quan hóa kiến trúc, luồng dữ liệu hoặc máy trạng thái của bất kỳ dự án nào.

## 1. Nguyên Tắc Bắt Buộc

1. **Self-contained 100%:** Toàn bộ CSS, SVG và JS viết inline trong 1 file HTML duy nhất, không dùng CDN ngoài, mở trực tiếp được bằng trình duyệt qua `file://`.
2. **Tương tác đầy đủ:**
   - **Node Search:** Lọc nhanh tên app, module, service, database, external API.
   - **Trace Dependency:** Click/Hover một node làm sáng các edge & node liên kết trực tiếp, làm mờ phần còn lại (`dimmed`).
   - **Controls & Theme:** Zoom In/Out, Pan bằng kéo chuột, Reset/Fit View, chuyển Dark/Light Mode, nút tải về SVG.
   - **Inspection Drawer:** Click node mở panel bên phải hiển thị Tech Stack, Port, File nguồn (tham chiếu `CODEBASE_ATLAS.md`), Database/Schema và ghi chú kỹ thuật.
3. **Source-Grounded 100%:** Mọi tên app, port, collection/table, route và file path phải lấy từ `.agents/project.json`, `.agents/docs/SRS_SDD.md`, `CODEBASE_ATLAS.md`, `DATABASE_DICTIONARY.md` hoặc mã nguồn thật — không vẽ thành phần bịa đặt.

## 2. Các Loại Sơ Đồ Hỗ Trợ

1. **System Topology:** Các tầng Client $\rightarrow$ API/Backend $\rightarrow$ Database/Cache $\rightarrow$ External Services.
2. **Business Workflow:** Luồng nghiệp vụ đa bước giữa các vai trò/hệ thống.
3. **Data-Flow:** Dòng chảy dữ liệu từ input/webhook/queue đến storage & export.
4. **Sequence / Integration:** Chuỗi giao tiếp Auth, Webhook, Idempotency, Background Jobs.
5. **State Machine:** Vòng đời trạng thái của entity cốt lõi.

## 3. Quy Trình Tạo File

1. **Khảo sát dữ liệu thật:** Đọc `.agents/project.json` và phần liên quan trong `.agents/docs/SRS_SDD.md`, `CODEBASE_ATLAS.md`, `DATABASE_DICTIONARY.md` (dùng `Flash` nếu codebase lớn).
2. **Thiết kế dữ liệu đồ thị (IR JSON ngay trong `<script>`):**
   - Chia cụm (`clusters`), danh sách `nodes` (`id`, `label`, `sublabel`, `layer`, `port`, `tech`, `fileRef`, `description`, `x`, `y`) và `edges` (`from`, `to`, `label`, `protocol`).
   - Layout tọa độ gọn gàng theo cột/hàng, tránh đè nhãn.
3. **Xuất file HTML hoàn chỉnh:**
   - Ghi mặc định tại `.agents/docs/architecture-interactive.html` (hoặc đường dẫn người dùng chỉ định).
   - Cung cấp link `file:///...` chính xác của workspace hiện tại để người dùng click mở ngay trên trình duyệt.
