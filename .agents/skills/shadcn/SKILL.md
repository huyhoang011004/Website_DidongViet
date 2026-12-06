---
name: shadcn
description: Hướng dẫn dùng CLI và tùy biến component shadcn/ui theo package manager và Tailwind tokens trong dự án có components.json.
user-invocable: false
---

# shadcn/ui (Quick Reference)

1. **Kiểm tra cấu hình trước khi cài component:**
   - Đọc `components.json` tại app đích để xác định `style`, `base` (Radix vs Base UI), `tailwind` và `aliases` (`@/components/ui`, `@/lib/utils`).
   - Kiểm tra xem component đã có trong `src/components/ui/` chưa trước khi chạy CLI.
2. **Lệnh CLI chuẩn (theo `packageManager` trong `.agents/project.json`):**
   - `pnpm`: `pnpm dlx shadcn@latest add <component> --yes` (hoặc `search`, `diff`).
   - `npm`: `npx shadcn@latest add <component> --yes` | `yarn`: `yarn dlx ...` | `bun`: `bunx shadcn@latest add ...`.
3. **Quy tắc tích hợp trong dự án:**
   - Giữ semantic tokens (`bg-background`, `text-foreground`, `bg-primary`, `border-border`, `text-muted-foreground`), không hardcode màu hex tùy tiện.
   - Gộp class bằng `cn()` từ `@/lib/utils`.
   - Không nhét logic nghiệp vụ trực tiếp vào `components/ui/*`; tạo wrapper trong `features/*/components/` hoặc `components/common/`.
   - Form dùng `react-hook-form` + `zod`; icon dùng `lucide-react`.
4. **Tài liệu tham khảo chi tiết (chỉ đọc file cần dùng):**
   - Lệnh & options CLI: [cli.md](./cli.md)
   - Tùy biến theme/tokens: [customization.md](./customization.md)
   - Quy tắc chi tiết trong `rules/`: [base-vs-radix.md](./rules/base-vs-radix.md), [composition.md](./rules/composition.md), [forms.md](./rules/forms.md), [icons.md](./rules/icons.md), [styling.md](./rules/styling.md).
