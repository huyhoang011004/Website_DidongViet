# NHẬT KÝ THAY ĐỔI HỆ THỐNG (CHANGELOG)

> Ghi nhận các Plan, Bugfix và mốc nâng cấp kỹ thuật theo thứ tự mới nhất lên trên. Khi vượt ~600 dòng, chuyển các khối cũ sang `.agents/docs/changelogs/CHANGELOG_ARCHIVE_V<N>.md`.

---

## 2026-12-06 — Plan 1: Chuẩn hóa `.agents/`, gỡ `.clinerules/` & Baseline Docs
- Kích hoạt `.agents/project.json` (`initialized: true`, `packageManager: "npm"`, khai báo 4 apps `fe-shop`, `fe-admin`, `be-nestjs`, `be-express`, bật `codeGuards`).
- Tạo nhánh Git `dev` từ `main`; xóa thư mục `.clinerules/` và `.clineignore` để tránh xung đột quy chuẩn.
- Đồng bộ `.agents/rules/project-context.md`, `stack-frontend-web.md` (`radix-nova`), `stack-backend-nestjs.md`.
- Dựng bộ tài liệu kiến trúc baseline: `SRS_SDD.md`, `srs_sdd/srs_sdd_be.md`, `srs_sdd/srs_sdd_fe_shop.md`, `srs_sdd/srs_sdd_fe_admin.md`, `DATABASE_DICTIONARY.md` (16 collections + 1 subschema), `CODEBASE_ATLAS.md`.
- Khởi tạo lộ trình 8 plans (`plan1.md` Done; `plan2.md`–`plan8.md` Draft) tối ưu cho thực thi bằng `Gemini 4 Hydrogen (Medium)`.
