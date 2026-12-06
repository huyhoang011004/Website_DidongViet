# ĐẶC TẢ PHÂN HỆ STOREFRONT (`fe_didongviet_nextjs`)

> Cập nhật: 2026-12-06 (sau Plan 7) | Stack: Next.js 16.5 (App Router), React 19.3, TypeScript 5, Tailwind v4.3, shadcn/ui (`radix-nova`), Zustand 5.1 | Kế hoạch tiếp theo: Plan 8

## 1. Cấu trúc Hiện tại
- **Routes:** `src/app/(auth)/*` (7 trang auth, là Server Components có `metadata`), `src/app/(shop)/*` (21 trang mua sắm/hồ sơ/tin tức/tra cứu), `src/app/api/*` (25 Route Handlers BFF, đã gỡ `admin/*`, `analytics/*`, `banners/upload` và bổ sung `POST /api/revalidate`).
- **Features Storefront:** `auth`, `cart` (Zustand `useCartStore`), `categories`, `checkout`, `home`, `orders`, `products`, `profile`, cộng thêm `components/chatbot/*` và `components/layout/*` (đã dọn sạch `app/admin/**`, `features/admin/**`, `components/layout/admin/**` và 4 stub rỗng).

## 2. Đã Hoàn Thành (Plan 7) & Điểm Cần Tối Ưu Tiếp (Plan 8)
1. **Đã hoàn thành ở Plan 7:**
   - Gỡ toàn bộ `app/admin/**`, `features/admin/**`, `components/layout/admin/**`, `app/api/admin/**`, `app/api/analytics/**`, `app/api/banners/upload/**`, link `/admin` ở `HeaderUserDropdown.tsx`, và 4 stub rỗng (`features/analytics|inventory|core`, `lib/api-client.ts`).
   - Gỡ dependencies Admin (`recharts`, `xlsx-js-style`, `html2pdf.js`, `jspdf`, `jspdf-autotable`), `react-icons` (chuyển sang `lucide-react` / inline SVG), `ts-morph`; chuyển lockfile sang `pnpm-lock.yaml` và nâng minor các gói cốt lõi (`next@^16.5`, `react@^19.3`, `tailwindcss@^4.3`, `zustand@^5.1`).
   - Sửa `tsconfig.json` (gỡ `../CategorySelectDropdown.tsx`), đặt `@typescript-eslint/no-explicit-any: 'warn'` (sẽ khóa `'error'` ở Plan 8), bổ sung `REVALIDATE_SECRET` vào `.env.example`.
   - Triển khai `src/proxy.ts` (`lib/auth-guard.ts`) bảo vệ `/profile/*` & `/checkout/*`, `api/auth/logout` gọi BE `/api/v1/auth/logout` thu hồi refresh token, `POST /api/revalidate` kiểm tra `x-revalidate-secret` (kèm `timingSafeEqual` và validate `paths` trước parse JSON), và `google-login-callback.tsx` gửi raw `idToken` về BE.
   - Sửa link 404 `/category/<slug>` ở `app/(shop)/page.tsx`, `ChatProductCard.tsx`, `useChatbot.ts` và bỏ `<Label asChild>` bọc `<Link>` ở `header.tsx`.
2. **RSC, SEO & Clean Code (Plan 8):**
   - Toàn bộ 21 trang `(shop)/**` đang gắn `"use client"` và thiếu `generateMetadata` (138 `useEffect` trong `src/`), đồng thời còn **38 lỗi ESLint baseline** thuộc phạm vi `(shop)` từ rule React 19 của `eslint-config-next@^16.5.0`. Cần chuyển các trang public (`page.tsx`, `[categorySlug]`, `[categorySlug]/[productSlug]`, `blogs`, `blogs/[slug]`, `vouchers`, `trade-in`) sang RSC + `<Suspense>` + lá Client Component và xử lý dứt điểm 38 lỗi ESLint + `no-explicit-any: 'error'`.
   - Các file Shop vượt 300 dòng cần tách: `(shop)/cart/page.tsx` (754), `useCheckoutState.ts` (669), `trade-in/page.tsx` (550), `CartItem.tsx` (515), `useCheckout.ts` (468), `ProductInfo.tsx` (417), `api/chatbot/route.ts` (391), `checkout/page.tsx` (359), `StudentProfileTab.tsx` (359), `ProductReviews.tsx` (353), `AddressModal.tsx` (335), `ProductSection.tsx` (330), `contact/page.tsx` (327), `useInfo.ts` (320).
   - Loại bỏ `window.alert`/`confirm` (`cart/page.tsx:202`, `CartItem.tsx:44`, `profile/layout.tsx:64..92`, `useInfo.ts:136`).
