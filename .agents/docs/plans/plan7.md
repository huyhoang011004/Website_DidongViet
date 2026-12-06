# Plan 7: Dọn Admin Khỏi `fe_didongviet_nextjs` & Nâng Cấp Hạ Tầng, Bảo Mật, Config

> Status: Draft | Created: 2026-12-06 | Target Model: Gemini 4 Hydrogen (Medium) | Depends on: Plan 2, Plan 3, Plan 6

## 1. Overview & Affected Files

- **Mục tiêu:** Sau khi `fe_didongviet_admin` (Plan 6) hoạt động hoàn chỉnh, dọn sạch toàn bộ code/API/dependencies của Admin ra khỏi `fe_didongviet_nextjs/`, khắc phục các lỗi hạ tầng & bảo mật (`tsconfig.json:33`, `eslint.config.mjs:12`, `middleware.ts`, `api/auth/logout`, `google-login-callback.tsx`, `api/banners/upload`), bổ sung `POST /api/revalidate` cho BE gọi, sửa các link 404 `/category/...` và thay `react-icons` + `window.alert/confirm`.
- **Out of scope:** Refactor các trang `(shop)` sang RSC/SEO & tách các file `(shop)` > 300 dòng (thuộc Plan 8).
- **Affected Files (Track sở hữu độc quyền `fe_didongviet_nextjs/`):**

| Path | Action | Lý do |
| :--- | :--- | :--- |
| `fe_didongviet_nextjs/src/app/admin/**`, `src/features/admin/**`, `src/components/layout/admin/**` | delete | Đã tách sang `fe_didongviet_admin` |
| `fe_didongviet_nextjs/src/app/api/admin/**`, `src/app/api/analytics/**`, `src/app/api/banners/upload/**` | delete | BFF Admin & lỗ hổng upload banner không auth (`api/banners/upload/route.ts:5-49`) |
| `fe_didongviet_nextjs/src/features/analytics/index.ts`, `features/inventory/index.ts`, `features/core/index.ts`, `src/lib/api-client.ts` | delete | Các file stub rỗng (2–5 dòng) không có nơi sử dụng |
| `fe_didongviet_nextjs/package.json` | edit | Gỡ `recharts`, `xlsx-js-style`, `html2pdf.js`, `jspdf`, `jspdf-autotable`, `react-icons`, `ts-morph`; thêm scripts `typecheck` (`tsc --noEmit`), `test` (`vitest` hoặc node test) |
| `fe_didongviet_nextjs/tsconfig.json`, `eslint.config.mjs`, `.env.example` | edit | Xóa `../CategorySelectDropdown.tsx` (`tsconfig.json:33`); bỏ tắt `@typescript-eslint/no-explicit-any` (`eslint.config.mjs:9-14`); thêm `REVALIDATE_SECRET` vào `.env.example` |
| `fe_didongviet_nextjs/src/middleware.ts` | edit | Triển khai kiểm tra `session_token` cookie bảo vệ `/profile/**` & `/checkout/**` (redirect `/login?redirect=...`) |
| `fe_didongviet_nextjs/src/app/api/auth/logout/route.ts`, `src/app/api/revalidate/route.ts` | edit / add | `logout` gọi BE `POST /api/v1/auth/logout` thu hồi session; tạo `POST /api/revalidate` kiểm tra `x-revalidate-secret` |
| `fe_didongviet_nextjs/src/features/auth/components/google-login/google-login-callback.tsx`, `actions.ts` | edit | Gửi raw `idToken` (JWT Google) về BE `POST /api/v1/auth/google-login` verify thay vì giải mã ở client |
| `fe_didongviet_nextjs/src/app/(shop)/page.tsx`, `src/components/chatbot/ChatProductCard.tsx`, `useChatbot.ts` | edit | Sửa link 404 `/category/<slug>` thành `/<slug>` và `/<categorySlug>/<productSlug>` |
| `fe_didongviet_nextjs/src/components/layout/header.tsx`, `footer.tsx`, `HeaderCategoriesDropdown.tsx`, `HeaderSearch.tsx` | edit | Bỏ `<Label asChild>` bọc `<Link>` ở `header.tsx:141-162`; thay `react-icons` bằng `lucide-react` |

## 2. Technical Approach

1. **Dọn sạch nhưng an toàn:** Kiểm tra `grep` toàn bộ import từ `@/features/admin`, `@/components/layout/admin`, `react-icons`, `recharts`, `xlsx-js-style`, `html2pdf.js`, `jspdf`, `ts-morph` trong `fe_didongviet_nextjs/src/` trước khi gỡ khỏi `package.json`.
2. **Bảo mật Middleware & Auth:**
   - `src/middleware.ts`: đọc cookie `session_token`; nếu truy cập `/profile/*` hoặc `/checkout/*` mà không có token $\rightarrow$ `NextResponse.redirect(new URL('/login', req.url))`. (Lưu ý đối chiếu tài liệu Next.js 16 trong `node_modules/next/dist/docs/` nếu Next 16 khuyến nghị `proxy.ts` hay vẫn hỗ trợ `middleware.ts`).
   - `src/app/api/auth/logout/route.ts`: gửi cookie `refreshToken` (hoặc body) tới `POST ${API_URL}/auth/logout` trước khi xóa `session_token` & `refreshToken`.
   - `google-login-callback.tsx`: gửi thẳng `token` (`idToken`) sang `googleLoginAction(idToken)` $\rightarrow$ BE `POST /api/v1/auth/google-login`.
3. **Next.js Revalidate Webhook:** `POST /api/revalidate` kiểm tra header `x-revalidate-secret === process.env.REVALIDATE_SECRET`, validate body `{ paths, tags }` bằng Zod, gọi `revalidatePath` / `revalidateTag`.
4. **Quy tắc ESLint `no-explicit-any`:** Khi bật lại `@typescript-eslint/no-explicit-any: 'error'` ở Plan 7, nếu còn `any` ở các file `(shop)` chưa refactor sang Plan 8 thì đổi tạm sang `warn` trong Plan 7 rồi khóa thành `error` ở task cuối Plan 8 (hoặc sửa dần trong Plan 8) — ghi rõ trong task T4 để `npm run lint` không gãy giữa Plan 7 và Plan 8!

## 3. Implementation Tasks (Checklist)

- [ ] T1: `fe_didongviet_nextjs/src/app/admin/**`, `src/features/admin/**`, `src/components/layout/admin/**`, `src/app/api/admin/**`, `src/app/api/analytics/**`, `src/app/api/banners/upload/**`, stub files - Xóa toàn bộ các file Admin, BFF Admin và 4 file stub rỗng (`features/analytics`, `features/inventory`, `features/core`, `lib/api-client.ts`) bằng lệnh xóa từng file an toàn (không xóa `public/banners/` trước khi chắc chắn đã copy sang BE) - Tiêu chí: `grep` không còn import tới `@/features/admin` hay `/api/admin` - Depends on: none
- [ ] T2: `fe_didongviet_nextjs/src/components/layout/header.tsx`, `footer.tsx`, `HeaderCategoriesDropdown.tsx`, `HeaderSearch.tsx` - Thay `Fa*`, `BiCategory`, `MdClose` (`react-icons`) sang `lucide-react`; sửa `header.tsx:141-162` bỏ `<Label asChild>` bọc `<Link>` - Tiêu chí: `grep "react-icons"` trong `fe_didongviet_nextjs/src` trả về 0 kết quả - Depends on: T1
- [ ] T3: `fe_didongviet_nextjs/package.json`, `tsconfig.json`, `.env.example`, `eslint.config.mjs` - Gỡ `recharts`, `xlsx-js-style`, `html2pdf.js`, `jspdf`, `jspdf-autotable`, `react-icons`, `ts-morph` khỏi `package.json`; xóa dòng `"../CategorySelectDropdown.tsx"` ở `tsconfig.json:33`; thêm `"typecheck": "tsc --noEmit"` và `"test"` (`vitest` hoặc `node --test`); chuyển `@typescript-eslint/no-explicit-any` trong `eslint.config.mjs:12` từ `'off'` sang `'warn'` (sẽ khóa thành `'error'` ở Plan 8); thêm `REVALIDATE_SECRET` vào `.env.example` - Tiêu chí: `npm install` sạch & `npm run lint` chạy được - Depends on: T1, T2
- [ ] T4: `fe_didongviet_nextjs/src/middleware.ts`, `src/app/api/auth/logout/route.ts`, `src/app/api/revalidate/route.ts` - **[Spec-locked Test]** Kiểm tra `node_modules/next/dist/docs/` cho `middleware`/`proxy` Next 16; bảo vệ `/profile/*` & `/checkout/*` trong `middleware.ts`; cập nhật `api/auth/logout` gọi BE `/auth/logout`; tạo `POST /api/revalidate` kiểm tra `x-revalidate-secret` (401 nếu sai secret); viết test cho `/api/revalidate` & `middleware` - Depends on: T3
- [ ] T5: `fe_didongviet_nextjs/src/features/auth/components/google-login/google-login-callback.tsx`, `actions.ts` - Gửi `idToken` trực tiếp lên BE `POST /api/v1/auth/google-login` thay vì tự decode JWT client làm payload; bỏ `any` trong thư mục `features/auth/` - Tiêu chí: `npm run typecheck` pass - Depends on: T3
- [ ] T6: `fe_didongviet_nextjs/src/app/(shop)/page.tsx`, `src/components/chatbot/ChatProductCard.tsx`, `src/components/chatbot/useChatbot.ts` - Sửa toàn bộ `/category/<slug>` tại `page.tsx:64..179` thành `/<slug>`; sửa `ChatProductCard.tsx:26` và `useChatbot.ts:197` trỏ đúng route `/<categorySlug>/<productSlug>` (fallback `/search?q=...` nếu thiếu `categorySlug`) - Tiêu chí: click link xem tất cả & chatbot không còn 404 - Depends on: T3
- [ ] T7: Verify tổng thể Plan 7 - Chạy `npm run lint`, `npm run typecheck`, `npm run test`, `npm run build` tại `fe_didongviet_nextjs/`; cập nhật `.agents/docs/CODEBASE_ATLAS.md`, `srs_sdd/srs_sdd_fe_shop.md`, `CHANGELOG.md` - Depends on: T4, T5, T6

## 4. Verification & Testing

- Lệnh kiểm chứng trong `fe_didongviet_nextjs/`:
  - `npm run lint`
  - `npm run typecheck`
  - `npm run test`
  - `npm run build`
- `[Spec-locked Test]` trọng yếu:
  - `POST /api/revalidate` trả `401` khi thiếu/sai `x-revalidate-secret`, trả `200` khi hợp lệ.
  - Truy cập `/profile/info` hoặc `/checkout` khi chưa có cookie `session_token` bị redirect về `/login`.

## 5. Risks & Rollback

- **Rủi ro:** Xóa dependencies ở `package.json` khi còn file sót import gây lỗi `next build`. *Giảm thiểu:* Grep 100% trước T3 và chạy `npm run build` ngay ở T7.
- **Rollback:** Khôi phục thư mục `admin` từ commit trước đó trên nhánh `dev` nếu cần đối chiếu.

## Changelog

- 2026-12-06: Khởi tạo `plan7.md` chi tiết cho `Gemini 4 Hydrogen (Medium)`.
