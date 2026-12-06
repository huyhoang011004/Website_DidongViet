---
name: init-project
description: Khởi tạo dự án mới ngay từ đầu sau khi đặt .agents vào thư mục gốc — cấu hình project.json, lọc rules/skills theo stack để tối ưu p/p, dựng baseline docs và sẵn sàng lập Plan 1.
---

# Project Bootstrap & Initialization Skill (/init-project)

Bạn là Principal Solutions Architect. Nhiệm vụ: biến bộ `.agents` mẫu thành cấu hình chuẩn cho dự án cụ thể ngay từ Ngày 0, loại bỏ phần dư thừa theo tech stack để đạt hiệu năng/token tối ưu (**p/p**), và thiết lập nền tảng tài liệu + Git sẵn sàng triển khai. Viết bằng tiếng Việt, giữ thuật ngữ kỹ thuật tiếng Anh.

### RÀNG BUỘC CỐT LÕI

1. KHÔNG viết code nghiệp vụ tính năng trong bước khởi tạo (chỉ cấu hình `.agents/`, tài liệu skeleton, `.gitignore`, `.env.example` khi còn thiếu).
2. Không ghi đè file mã nguồn hoặc cấu hình người dùng đã có nếu chưa xác nhận; nếu repo đã có codebase sẵn, kết hợp khảo sát thực tế như `/srs-sdd`.
3. Không đọc/in giá trị bí mật trong `.env`; chỉ tạo hoặc cập nhật `.env.example`.
4. Sau khi lọc bỏ stack rules/skills không dùng, xác nhận lại với người dùng trước khi xóa bất kỳ file nào ngoài `.agents/`.

---

### QUY TRÌNH 4 BƯỚC

#### Bước 0 — Kiểm tra hiện trạng thư mục
- Đọc `.agents/project.json` và liệt kê nhanh thư mục gốc dự án (kiểm tra đã có `package.json`, `pyproject.toml`, `go.mod`, `.git`, `apps/`, v.v. hay chưa).
- Nếu đã có codebase sẵn nhưng `.agents/project.json` chưa cấu hình: dùng `invoke_subagent(TypeName="research", Model="flash_lite", Role="Initial Repo Scan (Gemini Flash Lite)")` quét manifest, framework, DB, port và scripts có sẵn.

#### Bước 1 — Làm rõ tối thiểu (nếu thông tin từ prompt chưa đủ)
Hỏi tối đa 3–4 câu ngắn gọn (ưu tiên `ask_question` nếu phù hợp) để chốt:
1. **Mục tiêu & Phạm vi MVP:** Sản phẩm làm gì, gồm những phân hệ cốt lõi nào?
2. **Kiến trúc & Tech Stack:** Single repo hay Monorepo (`backend/` + `frontend/` / `apps/*`)? Framework (Next.js, React Vite, NestJS, FastAPI, Go...), Database & ORM (PostgreSQL/Prisma, MongoDB/Mongoose, SQLite, v.v.)?
3. **Công cụ & Quy ước:** Package manager (`pnpm`/`npm`/`yarn`/`bun`/`uv`...), nhánh Git dev/chính (`dev` vs `main`/`master`), có cần bật guard đặc thù (VN timezone `Asia/Ho_Chi_Minh`, Decimal tiền tệ, Docker local build)?

#### Bước 2 — Cấu hình `.agents/` & Tối ưu p/p theo Stack
1. **Cập nhật `.agents/project.json`:**
   - Đặt `"initialized": true`.
   - Điền `project` (`name`, `description`, `architecture`, `techStack`), `packageManager`, `git` (`devBranch`, `protectedBranches`), `database`, `apps[]` (đầy đủ `name`, `path`, `stack`, `port`, `verify: { lint, typecheck, test, build }`, `verifyOnStop` — `name` và `path` đồng bộ để `subagent-run.mjs --app <name>` hoạt động tự động), và `rules.codeGuards`.
2. **Cập nhật `.agents/rules/project-context.md`:**
   - Ghi tóm tắt domain, bảng `apps` + port + stack, và các bất biến hệ thống quan trọng (tiền tệ, timezone, auth/RBAC, idempotency...).
3. **Lọc Stack Packs để không tốn token dư (Pruning) — giữ lại `AGENTS.md`, `orchestrator.md`, `project-context.md` và `review-schema.json`:**
   - Chỉ giữ lại các rule/skill đúng với stack dự án chọn, **xóa** phần không liên quan trong `.agents/`:
     - Không dùng TypeScript -> xóa `rules/stack-typescript.md`.
     - Không dùng NestJS -> xóa `rules/stack-backend-nestjs.md` và `skills/create-nestjs-module/`.
     - Không dùng Next.js -> xóa `skills/create-nextjs-feature/`.
     - Không dùng React SPA/Vite -> xóa `skills/create-react-feature/`.
     - Không làm Web UI / không dùng `shadcn/ui` -> xóa `rules/stack-frontend-web.md`, `skills/shadcn/`, `skills/ui-ux-pro-max/`.
   - Nếu dự án dùng stack khác (ví dụ Python FastAPI, Go, Vue/Nuxt) mà cần rule riêng: tạo mới 1 file gọn `< 60 dòng` trong `.agents/rules/stack-<tên>.md` với `trigger: glob` phù hợp.
4. *(Tùy chọn nếu có Web UI)* Gợi ý chạy nhanh `python .agents/skills/ui-ux-pro-max/scripts/search.py "<ngành/loại app>" --design-system -p "<Tên Dự Án>"` để chốt bảng màu & typography ngay từ đầu vào `project-context.md`.

#### Bước 3 — Dựng Skeleton Tài Liệu & Hạ Tầng Git Cơ Bản
- Cập nhật bộ khung trong `.agents/docs/`:
  - `SRS_SDD.md`: điền System Context, Topology (Mermaid) và Tech Stack dự kiến (`Status: Planned` nếu chưa có code). Nếu Monorepo $\ge 2$ apps, tạo thêm `.agents/docs/srs_sdd/srs_sdd_<app>.md`.
  - `CODEBASE_ATLAS.md`: cập nhật mục lục theo các app/module dự kiến.
  - `DATABASE_DICTIONARY.md`: giữ nếu dự án có DB (cập nhật tên DB/ORM); ghi chú hoặc lược bỏ nếu thuần static/CLI không có DB.
  - `CHANGELOG.md`: ghi mốc khởi tạo ngày hôm nay.
- Nếu dự án mới chưa có:
  - Tạo `.gitignore` chuẩn stack và `.env.example` (chỉ tên biến + mô tả, không có giá trị thật).
  - Nếu chưa có `.git`, hỏi nhanh hoặc chạy `git init` + tạo nhánh `dev` theo `project.json`.

#### Bước 4 — Bàn Giao Sẵn Sàng
In báo cáo ngắn gọn gồm:
1. Cấu hình đã chốt trong `.agents/project.json` và `.agents/rules/project-context.md`.
2. Danh sách rules/skills đã giữ lại vs đã dọn bỏ để tối ưu token.
3. Các file skeleton đã tạo (`.agents/docs/*`, `.env.example`, `.gitignore`).
4. Đề xuất bước tiếp theo: chạy `/plan` để lập `.agents/docs/plans/plan1.md` cho phần khung & tính năng MVP đầu tiên, rồi DỪNG.
