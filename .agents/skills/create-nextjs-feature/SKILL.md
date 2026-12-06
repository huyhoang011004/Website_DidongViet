---
name: create-nextjs-feature
description: Tạo tính năng Next.js App Router chuẩn Server Components (RSC), SEO Metadata, Feature-based Colocation, shadcn/ui và Zod.
---

# Quy Trình Tạo Feature Frontend (Next.js App Router)

Hướng dẫn chuẩn kỹ thuật để xây dựng tính năng mới trong các ứng dụng Next.js App Router theo cấu trúc trong `.agents/project.json`.

---

## 1. Nguyên Tắc Kiến Trúc Cốt Lõi

1. **Server Components Mặc Định (RSC First):**
   - Route `page.tsx`, `layout.tsx` và các khối hiển thị dữ liệu tĩnh/SEO mặc định là **Server Components** để tối ưu LCP/FCP/TTFB và SEO.
   - Chỉ gắn `"use client"` cho component lá nhỏ nhất cần state, hook, event handler hoặc Browser API (`window`, `localStorage`).
2. **Feature-Based Colocation:**
   - Gom code theo nghiệp vụ tại `src/features/<feature-name>/`; component UI hệ thống dùng chung đặt ở `src/components/ui/` hoặc `src/components/common/`.
3. **Tách Rời Giao Diện & Logic:**
   - JSX chỉ lo layout và binding. Logic form, validate, xử lý API nằm trong **Custom Hook**, **Server Action** (`"use server"`), hoặc **Service**.
4. **UI/UX & Styling:**
   - Dùng `shadcn/ui`, TailwindCSS + `cn()`, semantic tokens (`bg-background`, `text-foreground`, `bg-primary`, `border-border`), icon `lucide-react`.
   - Form dùng `react-hook-form` + `@hookform/resolvers/zod`.
   - Đủ 3 trạng thái: `Loading` (`Suspense` + `Skeleton`), `Empty` (trạng thái trống kèm CTA), `Error` (thông báo thân thiện + nút thử lại).
   - Giữ mỗi file `< 250–300` dòng; tách modal sang `modals/*Modal.tsx`, phần con sang `components/*Component.tsx`.

---

## 2. Cấu Trúc Thư Mục Feature Chuẩn

```text
src/features/<feature-name>/
├── <FeatureName>Page.tsx               # View chính điều phối layout
├── modals/                             # Các Dialog / Modal ("use client")
│   └── <Action>Modal.tsx
├── components/                         # Sub-components (Server hoặc Client lá)
│   ├── <FeatureName>CardComponent.tsx
│   ├── <FeatureName>FormComponent.tsx
│   └── <FeatureName>SkeletonComponent.tsx
├── actions/                            # Server Actions ("use server") xử lý mutation + revalidate
│   └── <feature-name>.actions.ts
├── hooks/                              # Custom Hooks ("use client") quản lý state/form phức tạp
│   └── use-<feature-name>.ts
├── schemas/                            # Zod schemas validation
│   └── <feature-name>.schema.ts
├── types/                              # TypeScript interfaces/types
│   └── <feature-name>.types.ts
└── services/                           # Fetcher đọc dữ liệu (Next fetch cache / API client)
    └── <feature-name>.service.ts
```

---

## 3. Quy Trình 5 Bước Thực Thi

1. **Khai báo Types & Zod Schemas:** Dùng TypeScript strict (cấm `any`), thông báo lỗi Zod bằng tiếng Việt tự nhiên.
2. **Data Fetcher / Server Actions:**
   - Query từ Server Component dùng `services/` với `next: { revalidate, tags }` phù hợp (hoặc `cache: 'no-store'` với dữ liệu realtime/auth).
   - Mutation dùng Server Action (`"use server"`), validate lại input bằng Zod trước khi gọi API/DB và gọi `revalidatePath` / `revalidateTag` sau khi thành công.
3. **Custom Hook (`hooks/`):** Bọc `useForm` + `zodResolver` + trạng thái loading/error/toast khi form hoặc tương tác client phức tạp.
4. **UI Components (`components/`, `modals/`):** Áp dụng tokens `shadcn/ui`, a11y (`label`, `aria-*`, `focus-visible`), responsive mobile không tràn ngang.
5. **Tích hợp App Router & SEO Metadata:**
   - Gắn vào `src/app/.../page.tsx` kèm `generateMetadata` (`title`, `description`, `openGraph`) cho trang public.
   - Bọc khối async động trong `<Suspense fallback={<...Skeleton />}>`.
   - Cập nhật `.agents/docs/CODEBASE_ATLAS.md`.

---

## 4. Checklist Kiểm Định

- [ ] Trang public giữ là Server Component; `"use client"` đặt đúng tại component lá.
- [ ] Không có file vượt quá `250–300` dòng hoặc re-export tạm thời.
- [ ] Có đủ Skeleton loading, Empty state, Error state và Metadata SEO (nếu public).
- [ ] Chạy `lint`, `tsc --noEmit`, `test`, `build` pass theo `.agents/project.json`.
