---
trigger: glob
globs: "**/*.{ts,tsx}"
description: Quy chuẩn TypeScript strict, chia nhỏ file (< 250-300 dòng), dọn dead code và an toàn múi giờ.
---

# Quy Chuẩn TypeScript & Cấu Trúc File

- **TypeScript Strict:** Tuyệt đối cấm `any` (`: any`, `as any`, `<any>`); dùng `unknown` rồi narrow bằng type guard, hoặc khai báo `type` / `interface` rõ ràng.
- **Kích thước file (SRP):** Giữ mỗi file gọn dưới `250–300` dòng. Khi file bắt đầu phình to, tách ngay sub-component (`components/`), modal (`modals/`), custom hook (`hooks/`), hoặc helper thuần (`*.helper.ts`).
- **Naming:** File `kebab-case` (trừ React Component/Page/Modal dùng `PascalCase`), biến/hàm `camelCase`, Class/Type/Interface `PascalCase`.
- **Dọn mã nguồn:** Xóa triệt để file re-export/bridge tương thích ngược tạm thời và dead code không còn nơi import trước khi verify/build.
- **Múi giờ (khi xử lý ngày theo lịch Việt Nam `Asia/Ho_Chi_Minh`):** Tránh `setHours(0,0,0,0)` theo local server hoặc `new Date().toISOString().split('T')[0]` quanh nửa đêm; gom logic ngày tháng qua helper dùng chung của dự án.
