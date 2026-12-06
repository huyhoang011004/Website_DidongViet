---
trigger: glob
globs: "**/README.md"
description: Quy chuẩn soạn thảo README.md 8 phần thống nhất, súc tích và đồng bộ với mã nguồn thực tế.
---

# Quy Chuẩn Soạn Thảo `README.md`

1. **Ngôn ngữ & Độ chính xác:** 100% tiếng Việt tự nhiên (giữ thuật ngữ kỹ thuật tiếng Anh). Mọi port, lệnh chạy, biến môi trường và cấu trúc thư mục phải khớp 100% với code và `.agents/project.json`.
2. **Package manager:** Dùng đúng package manager của dự án (khai báo trong `.agents/project.json`).
3. **Bảo mật:** Không ghi giá trị secret/token vào `README.md`; chỉ nêu tên biến môi trường và dẫn chiếu `.env.example`.

## Khung 8 Phần Chuẩn

1. **Tiêu đề, Badges & Định vị:** Tên dự án, badges stack chính, mô tả 2–3 câu về mục tiêu sản phẩm.
2. **Tính năng & Nghiệp vụ cốt lõi:** Bullet points ngắn gọn các luồng chính.
3. **Tech Stack & Kiến trúc:** Framework, DB, State/Validation, Auth, Design Patterns áp dụng.
4. **Cấu trúc thư mục (`tree`):** Cây thư mục chính (`src/` hoặc monorepo) kèm chú thích 1 dòng mỗi nhánh.
5. **Cài đặt & Chạy cục bộ:** Yêu cầu phiên bản runtime, bảng biến `.env.example`, khối lệnh `install` / `dev` / `test` / `build`, URL/Port.
6. **Routes / API Endpoints chính:** Bảng tóm tắt routes (FE) hoặc prefix endpoints + Auth/RBAC (BE).
7. **Đóng gói & Deploy:** Docker / CI/CD hoặc quy trình deploy thực tế của dự án (bỏ qua phần không áp dụng).
8. **Tài liệu liên quan:** Liên kết tới `.agents/docs/SRS_SDD.md`, `DATABASE_DICTIONARY.md`, `CODEBASE_ATLAS.md`, `CHANGELOG.md`.
