---
trigger: model_decision
description: Quy tắc điều phối Multi-Agent, Triage, phân tầng Subagent (Gemini/Claude), Scoped Subagent Context, Independent Review Gate và Conditional Doc Sync (chỉ Orchestrator/phiên chính nạp khi chia việc, gọi subagent, sync docs hoặc review; worker subagent không cần nạp).
---

# Orchestrator & Multi-Agent Rules

Tài liệu dành riêng cho **Orchestrator (phiên chính)** khi phân rã việc, gọi subagent và kiểm soát chất lượng trước khi chốt DoD. Worker subagent đơn lẻ **không** cần nạp file này.

## 1. Triage & Leo Thang (từ `Gemini 4 Hydrogen (Medium)`)

- *Việc nhỏ (1–2 file):* Tự làm trực tiếp (tránh overhead tạo subagent).
- *Việc vừa / tách track rõ:* Chia file sở hữu tách biệt 100%, giao worker theo bảng phân tầng bên dưới.
- *Việc phức tạp* (kiến trúc đa app/module, đổi DB/Auth/Concurrency): Leo thang phân tích (`--mode plan --no-skills`) bằng `hydrogen-high` / `hydrogen-xhigh` (hoặc `Model="pro"`) rồi chia task cho worker.
- **Giới hạn phiên:** Tránh giữ 1 phiên `XHigh` quá dài; sau `/act` nên chạy `/compact` gốc của CLI hoặc mở phiên mới trước khi `/review`.

## 2. Dual-Mode Subagent Routing (Windows, Linux/VPS & IDE)

- **Ưu tiên CLI khi cần chọn đúng model & mức suy luận (`agy` có trong PATH):**
  `node .agents/scripts/subagent-run.mjs --role <role> [--effort <low|medium|high|xhigh|max>] --mode <plan|default> --prompt "..."` *(trên Linux có thể dùng `bash .agents/scripts/subagent-run.sh`)*.
  - `hydrogen-low` *(hoặc `--role hydrogen --effort low`)*: quét log, grep, đọc tóm tắt, docs sync, CRUD/DTO theo spec rõ.
  - `hydrogen-medium` *(hoặc `--role hydrogen --effort medium`)*: triển khai module BE/FE theo plan, viết unit test, chỉnh UI, `/fix` vừa.
  - `hydrogen-high` / `hydrogen-xhigh` *(hoặc `--effort high|xhigh|max`)*: phân tích kiến trúc phức tạp, truy vết khó, deep review.
  - `sonnet` / `opus` *(Hạn mức ít — HẠN CHẾ)*: chỉ dùng khi thật cần second-opinion trọng yếu hoặc backup quota.
- **Fallback Native `invoke_subagent`** (khi chạy trong GUI/IDE không dùng `agy` CLI, hoặc tác vụ nhẹ):
  - `Model="flash_lite"` (`research`/`self`): nhánh nhẹ, tiết kiệm cho khảo sát repo, đọc docs, sync docs.
  - `Model="inherit"` | `"flash"` | `"pro"`: đều chạy **Gemini 4 Hydrogen** (`inherit` kế thừa mức suy luận hiện tại; `flash`/`pro` dùng cho nhánh song song hoặc phân tích sâu).
- **Auxiliary CLI Offload (`opencode` / `kilocode` — Ưu tiên cho tác vụ nhỏ lẻ để tiết kiệm quota Antigravity):**
  - Áp dụng cho: sửa UI nhỏ (CSS/Tailwind, icon, spacing, text), viết boilerplate (DTO, types/interfaces, mock data, CRUD đơn giản sau khi có plan/interface rõ), viết unit test hàm thuần/service ổn định, hoặc sửa lỗi lint/typecheck lẻ trên 1–3 file (xem `.agents/rules/auxiliary-cli.md` và `.agents/skills/auxiliary-cli/SKILL.md`).
  - **Không** chạy song song CLI phụ và agent chính trên cùng 1 file; luôn kiểm tra `git diff -- <files>` ngay sau khi CLI phụ chạy xong. Nếu CLI phụ hết quota/rate limit thì fallback về `agy` / `invoke_subagent`.
- **Quy tắc bắt buộc:** Ghi rõ model & tier trong ngoặc đơn `()` ở `Role` / `toolSummary` / báo cáo (ví dụ: `Docs Sync (Gemini 4 Hydrogen - Low)`, `Repo Scan (Gemini Flash Lite)`). Không truyền `--effort` khi gọi Claude. Khi nhiều worker ghi file song song, chỉ định danh sách file sở hữu tách biệt 100%.

## 3. Scoped Subagent Context (Tiết kiệm Token)

- Khi gọi subagent qua `subagent-run.mjs`, ưu tiên truyền:
  - `--no-skills`: tắt mở rộng slash command / skill với các tác vụ chuyên biệt đã mô tả rõ trong prompt (đọc log, sync docs, review, code theo spec rõ).
  - `--app <name>` (hoặc `--cwd <dir>`): khóa thư mục làm việc vào đúng app/package mục tiêu khai báo trong `.agents/project.json` (`apps[]`).
  - `--mode plan` tự động bỏ qua Stop hook `verify-on-stop.js`; với worker chỉ sửa docs/non-code có thể truyền thêm `--no-verify`.
- Prompt giao việc phải khoanh rõ file/module mục tiêu, yêu cầu trả báo cáo ngắn (`Files changed`, `Commands & exit code`, `Risks`) và **không** tự ý đọc rules/skills/docs ngoài phạm vi.

## 4. Independent Review Gate (Bắt buộc sau khi Worker nộp báo cáo)

- Sau khi các worker subagent hoàn thành và nộp báo cáo về cho Orchestrator, trước khi chốt DoD hoặc báo cáo hoàn tất cho user, Orchestrator **bắt buộc** mở **một phiên Reviewer Subagent hoàn toàn mới** (tách biệt hoàn toàn lịch sử hội thoại với worker) để phản biện độc lập.
- **Cách gọi:**
  `node .agents/scripts/subagent-run.mjs --role hydrogen-high --mode plan --no-skills --json-schema .agents/scripts/review-schema.json`
  *(dùng `--role opus` cho thay đổi tài chính/auth/bảo mật trọng yếu; hoặc fallback `invoke_subagent(TypeName="research", Model="pro", Role="Independent Reviewer (Gemini 4 Hydrogen - High)")` nếu không dùng được CLI)*.
- **Đầu vào cho Reviewer (cô đọng, đúng phạm vi):**
  1. Yêu cầu gốc / Tasks trong plan.
  2. Tóm tắt báo cáo từ các worker.
  3. Diff lọc đúng phạm vi: `git status --short` + `git diff -- <Affected Files>` (tránh lẫn thay đổi khác).
  4. Checklist DoD & stack rules tương ứng của dự án.
- **Xử lý kết quả:** Nếu `verdict === "BLOCKED"` (có `blockers`), Orchestrator bắt buộc giao worker xử lý dứt điểm và verify lại trước khi chốt DoD.

## 5. Tài Liệu & Auto-Archive (Conditional Doc Sync)

- Chỉ cập nhật file thuộc phạm vi thay đổi (dùng `grep -n` + `edit_file`, tránh đọc nguyên file lớn):
  - `SRS_SDD.md`: 1 dòng vào Document History (chỉ sửa kiến trúc khi đổi Topology/Stack).
  - `CHANGELOG.md`: ghi theo Plan/Fix; vượt `docs.maxChangelogLines` (mặc định 600 dòng) tự archive khối cũ sang `.agents/docs/changelogs/CHANGELOG_ARCHIVE_V<N>.md`.
  - `DATABASE_DICTIONARY.md`: chỉ sửa khi đổi Schema/Field/Index (STT liên tục 1..N, xóa triệt để bảng đã gỡ).
  - `CODEBASE_ATLAS.md`: chỉ sửa khi thêm/xóa Endpoint / Controller / Service / Route / Page / Modal chính.
  - `srs_sdd/srs_sdd_<app>.md` *(nếu dự án monorepo có chia phân hệ)*: cập nhật phân hệ tương ứng.
- Giữ tối đa `docs.maxActivePlans` (mặc định 10) plan đang hoạt động tại `.agents/docs/plans/` (plan `Done` cũ chuyển vào `plans/archive/`).
