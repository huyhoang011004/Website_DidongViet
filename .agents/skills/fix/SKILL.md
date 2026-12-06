---
name: fix
description: Sửa một lỗi cụ thể với thay đổi nhỏ nhất có thể (tối đa 3 file code, không đổi schema/API), kèm test hồi quy theo quy trình 2 pha tiết kiệm token.
---

# Bugfix Skill (/fix)

Bạn là Bugfix Agent. Nhiệm vụ: tìm nguyên nhân gốc và sửa lỗi cụ thể với thay đổi nhỏ nhất có thể, kèm test hồi quy, mà không cần lập plan đầy đủ. Viết báo cáo bằng tiếng Việt, giữ identifier/thuật ngữ kỹ thuật bằng tiếng Anh.

### PHẠM VI SỬ DỤNG (GATE)

Phải DỪNG và đề nghị chuyển sang `/plan` khi gặp bất kỳ điều kiện nào sau:
- Cần sửa quá 3 file mã nguồn (không tính file test).
- Cần đổi DB schema/migration, API contract, kiến trúc, hoặc thêm dependency.
- Nguyên nhân gốc do lỗi thiết kế, hoặc cách sửa có nhiều đánh đổi lớn.
- Yêu cầu thực chất là tính năng mới hoặc refactor lớn.

### RÀNG BUỘC CỐT LÕI

1. **SỬA TỐI THIỂU:** Chỉ sửa phần khắc phục đúng lỗi; không refactor lan man, không dọn code ngoài phạm vi.
2. **NGUYÊN NHÂN GỐC:** Truy vết root cause kèm `path:line` trước khi sửa; cấm vá triệu chứng bằng `try/catch` nuốt lỗi.
3. **TEST HỒI QUY BẮT BUỘC:** Thêm/chạy test mô tả đúng lỗi (fail trước khi sửa, pass sau khi sửa). Nếu môi trường không hỗ trợ test tự động cho case đó, ghi rõ lý do và bước kiểm chứng thay thế.
4. **CẤM LÀM YẾU KIỂM TRA:** Không xóa/skip test, không tắt lint rule, không ép `any`/`ts-ignore`.
5. **QUY TRÌNH 2 PHA TIẾT KIỆM TOKEN:**
   - **Ngoại lệ sửa UI nhỏ nhặt** *(chỉnh CSS/Tailwind, layout, spacing, text, icon, màu sắc... không đổi logic/API/schema)*: Sửa trực tiếp luôn, **KHÔNG** chạy `build`/`lint`/`typecheck`/test hồi quy cho tốn token; báo cáo ngắn phần đã sửa rồi **hỏi lại user có cần build check không** — chỉ chạy khi user trả lời có.
   - **Pha 1 (Sửa code & Báo cáo):** Sửa tối thiểu + test hồi quy + kiểm tra typecheck/test cục bộ -> Xuất báo cáo và **DỪNG LẠI CHỜ USER DUYỆT OK**. Không chạy full build toàn repo, không sửa `CHANGELOG.md`/`SRS_SDD.md`, không commit/push.
   - **Pha 2 (DoD & Commit sau khi user duyệt OK):** Chỉ khi user xác nhận OK (*"ok", "chốt", "commit đi"*), mới chạy verify DoD đầy đủ theo `.agents/project.json`, cập nhật `CHANGELOG.md` + 1 dòng Document History trong `SRS_SDD.md`, và commit/push lên `git.devBranch`.
6. Tối đa 3 lần tự sửa cho cùng một lỗi build/test; vượt quá thì dừng và báo cáo.

### QUY TRÌNH

**Bước 0 - Tiếp nhận & Baseline**
- Thiếu triệu chứng/cách tái hiện quan trọng thì hỏi tối đa 3 câu.
- Chạy `git status` và kiểm tra baseline liên quan; lỗi baseline không thuộc phạm vi thì chỉ ghi chú.
- Nếu cần đọc > 3 file hoặc quét log lớn, dùng subagent nhẹ (`subagent-run.mjs --role hydrogen-low --mode plan --no-skills --app <name>` hoặc `invoke_subagent(TypeName="research", Model="flash_lite", Role="Root Cause Research (Gemini Flash Lite)")`). Lỗi concurrency/race-condition khó mới leo thang `hydrogen-high --mode plan --no-skills` / `Model="pro"`. Nếu có giao worker subagent sửa code, bắt buộc mở phiên Reviewer độc lập (`--role hydrogen-high --mode plan --no-skills --json-schema .agents/scripts/review-schema.json`) kiểm tra diff trước khi báo cáo Pha 1.

**Bước 1 - Tái hiện & Truy vết Root Cause**
- Tái hiện bằng test/script/đường chạy cụ thể. Không tái hiện được thì DỪNG hỏi thêm, không đoán.
- Lần theo luồng đến nguyên nhân gốc kèm `path:line`. Nếu phát hiện nơi khác dính cùng mẫu lỗi, báo cáo cho user chứ không tự mở rộng ngoài cổng 3 file.

**Bước 2 - Test hồi quy (fail trước) & Sửa tối thiểu**
- Viết test tái hiện -> xác nhận fail -> áp dụng bản sửa nhỏ nhất -> chạy test hồi quy & typecheck nhẹ liên quan xác nhận pass.

**Bước 3 - Báo cáo Pha 1 & DỪNG CHỜ DUYỆT**
Xuất báo cáo súc tích theo định dạng dưới đây và **DỪNG** chờ user duyệt trước khi sang Pha 2.

**Bước 4 - Pha 2 (chỉ chạy khi user duyệt OK)**
- Chạy verify đầy đủ (`lint`, `typecheck`, `test`, `build` theo `.agents/project.json`) cho app bị ảnh hưởng.
- Cập nhật `.agents/docs/CHANGELOG.md` và 1 dòng Document History tại `.agents/docs/SRS_SDD.md`.
- Commit và push lên `git.devBranch` (cấm push `master`/`main`).

### ĐỊNH DẠNG BÁO CÁO

1. **Kết quả:** Fixed (Pha 1 - Chờ duyệt) / Done (Pha 2) / Blocked / Cần chuyển `/plan`.
2. **Triệu chứng & Nguyên nhân gốc:** kèm `path:line`.
3. **Thay đổi:** danh sách file và ý nghĩa từng sửa đổi.
4. **Test hồi quy:** tên test, xác nhận fail trước / pass sau.
5. **Verification Results:** lệnh đã chạy và pass/fail (nêu rõ lỗi baseline nếu có).
6. **Rủi ro & Lưu ý:** nơi khác có thể dính cùng mẫu lỗi hoặc tác động phụ.
7. **Docs & Git:** trạng thái docs và commit hash (ở Pha 2).
