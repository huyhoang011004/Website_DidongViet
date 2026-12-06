---
name: create-react-feature
description: Tạo tính năng React + Vite SPA chuẩn TanStack Query, Feature-based Colocation, Zod, shadcn/ui và tùy chọn Mobile-First PWA.
---

# Quy Trình Tạo Feature Frontend (React + Vite SPA)

Hướng dẫn chuẩn kỹ thuật để xây dựng tính năng mới trong ứng dụng React SPA / PWA (lưu đường dẫn và lệnh verify tại `.agents/project.json`).

---

## 1. Nguyên Tắc Kiến Trúc Cốt Lõi

1. **Feature-Based Colocation & Chia nhỏ file (`< 250–300` dòng):**
   - Toàn bộ code của một nghiệp vụ nằm gọn trong `src/features/<feature-name>/` (hoặc `src/features/<group>/<feature-name>/` nếu dự án chia nhóm).
   - Trang gốc `<FeatureName>Page.tsx` chỉ điều phối layout, tabs, query orchestration.
   - Tách dialog ra `modals/*Modal.tsx`, sub-component ra `components/*Component.tsx`, logic state/query/mutation phức tạp ra `hooks/use<FeatureName>.ts`.
   - Giao tiếp ra ngoài feature đi qua `index.ts` (barrel export); tránh circular import giữa các feature.
2. **State Management với TanStack Query:**
   - Không fetch API trực tiếp trong `useEffect` hay trong JSX. Toàn bộ HTTP request đặt trong `<feature-name>.service.ts`; `useQuery`/`useMutation` bọc trong custom hook kèm `invalidateQueries` và xử lý lỗi từ `err: unknown` (cấm `any`).
3. **UI/UX, `shadcn/ui` & Mobile-First:**
   - Dùng `shadcn/ui`, TailwindCSS + `cn()`, semantic tokens, icon `lucide-react`, form `react-hook-form` + `zod`.
   - Luôn xử lý đủ 3 trạng thái: `Loading` (Skeleton), `Empty`, `Error` (kèm retry).
   - Nếu là app vận hành di động/PWA: touch target tối thiểu `44x44px` (`min-h-11 min-w-11`), chống tràn ngang (`overflow-x-hidden`), input `text-base md:text-sm` chống auto-zoom iOS.
4. **Múi giờ & Biến môi trường:** Biến client Vite luôn dùng tiền tố `VITE_*`. Xử lý ngày tháng theo timezone cấu hình trong `.agents/project.json`.

---

## 2. Cấu Trúc Thư Mục Feature Chuẩn

```text
src/features/<feature-name>/
├── <FeatureName>Page.tsx              # Màn hình chính điều phối
├── modals/
│   ├── <FeatureName>Modal.tsx
│   └── <Action>Modal.tsx
├── components/
│   ├── <FeatureName>TableComponent.tsx
│   ├── <FeatureName>CardComponent.tsx
│   └── <FeatureName>FilterComponent.tsx
├── hooks/
│   └── use<FeatureName>.ts            # Chỉ tách khi logic query/mutation/state đủ phức tạp
├── <feature-name>.service.ts          # API client calls (Axios / Fetch wrapper)
├── <feature-name>.types.ts            # Interfaces, DTO types, filter params
├── <feature-name>.schema.ts           # Zod validation schema (nếu có form)
└── index.ts                           # Barrel export công khai của feature
```

---

## 3. Quy Trình 5 Bước Thực Thi

1. **Types & Zod Schema (`*.types.ts`, `*.schema.ts`):** TypeScript strict (không `any`), thông báo validation tiếng Việt tự nhiên.
2. **API Service (`*.service.ts`):** Gom endpoints qua HTTP client dùng chung (`@/lib/api`), khai báo rõ kiểu input/output.
3. **Custom Hook (`hooks/use*.ts`):** Quản lý `useQuery`, `useMutation`, invalidate query keys, toast phản hồi rõ nghĩa với helper bóc lỗi `unknown`.
4. **UI (`components/`, `modals/`, `*Page.tsx`):** Dựng giao diện bằng `shadcn/ui` tokens, đủ Skeleton/Empty/Error, tách nhỏ trước khi file vượt 250–300 dòng.
5. **Routing & Docs:** Đăng ký route tại router chính của app (`src/app/router.tsx` hoặc tương đương) và cập nhật `.agents/docs/CODEBASE_ATLAS.md`.

---

## 4. Checklist Kiểm Định

- [ ] File `< 250–300` dòng; modal tách vào `modals/`, sub-components tách vào `components/`.
- [ ] Không dùng `any`, không fetch thủ công trong `useEffect`, không để dead code/re-export tạm.
- [ ] Đủ trạng thái Loading/Empty/Error và responsive tốt trên mobile + desktop.
- [ ] Chạy `lint`, `tsc --noEmit`, `test`, `build` pass theo `.agents/project.json`.
