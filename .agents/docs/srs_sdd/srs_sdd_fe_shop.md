# ĐẶC TẢ PHÂN HỆ STOREFRONT (`fe_didongviet_nextjs`)

> Baseline: 2026-12-06 | Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, shadcn/ui (`radix-nova`), Zustand 5 | Kế hoạch: Plan 7–8

## 1. Cấu trúc Hiện tại
- **Routes:** `src/app/(auth)/*` (7 trang auth, là Server Components có `metadata`), `src/app/(shop)/*` (21 trang mua sắm/hồ sơ/tin tức/tra cứu), `src/app/admin/*` (15 files — sẽ tách sang `fe_didongviet_admin`), `src/app/api/*` (33 Route Handlers BFF).
- **Features Storefront:** `auth`, `cart` (Zustand `useCartStore`), `categories`, `checkout`, `home`, `orders`, `products`, `profile`, cộng thêm `components/chatbot/*` và `components/layout/*`.

## 2. Lỗi & Điểm Cần Tối Ưu (Plan 7 & Plan 8)
1. **Dọn sau khi tách Admin (Plan 7):**
   - Gỡ `app/admin/**`, `features/admin/**`, `components/layout/admin/**`, `app/api/admin/**`, `app/api/analytics/**`, `app/api/banners/upload/**` (lỗ hổng upload không auth/MIME check tại `api/banners/upload/route.ts:5-49`), và stub rỗng (`features/analytics|inventory|core`, `lib/api-client.ts`).
   - Gỡ dependencies nặng của Admin (`recharts`, `xlsx-js-style`, `html2pdf.js`, `jspdf`, `jspdf-autotable`), bỏ `react-icons` (7 files dùng -> chuyển sang `lucide-react`) và `ts-morph`.
2. **TypeScript, Config & Bảo mật (Plan 7):**
   - `eslint.config.mjs:9-14` đang tắt `@typescript-eslint/no-explicit-any: 'off'`; toàn `src/` có 440 chỗ `any` trên 123 file.
   - `tsconfig.json:33` trỏ nhầm `"../CategorySelectDropdown.tsx"` ra ngoài project.
   - `src/middleware.ts:4-6` là stub rỗng (`NextResponse.next()`) chưa bảo vệ `/profile` và `/checkout`.
   - `api/auth/logout/route.ts` chưa gọi BE thu hồi session; `google-login-callback.tsx` decode JWT ở client rồi gửi raw `{ email, name, googleId }`; `lib/api.ts:49-55` gửi `refreshToken` qua JSON body.
   - Thêm `POST /api/revalidate` có secret token để BE kích hoạt làm mới cache Next.js sau khi Admin sửa dữ liệu.
3. **RSC, SEO, Broken Links & Clean Code (Plan 8):**
   - Toàn bộ 21 trang `(shop)/**` đang gắn `"use client"` và thiếu `generateMetadata` (138 `useEffect` trong `src/`). Cần chuyển các trang public (`page.tsx`, `[categorySlug]`, `[categorySlug]/[productSlug]`, `blogs`, `blogs/[slug]`, `vouchers`, `trade-in`) sang RSC + `<Suspense>` + lá Client Component.
   - `app/(shop)/page.tsx:64..179`, `ChatProductCard.tsx:26`, `useChatbot.ts:197` trỏ link sai `/category/...` (404 vì `(category)` là Route Group).
   - Các file Shop vượt 300 dòng cần tách: `(shop)/cart/page.tsx` (754), `useCheckoutState.ts` (669), `trade-in/page.tsx` (550), `CartItem.tsx` (515), `useCheckout.ts` (468), `ProductInfo.tsx` (417), `api/chatbot/route.ts` (391), `checkout/page.tsx` (359), `StudentProfileTab.tsx` (359), `ProductReviews.tsx` (353), `AddressModal.tsx` (335), `ProductSection.tsx` (330), `contact/page.tsx` (327), `useInfo.ts` (320).
   - Loại bỏ `window.alert`/`confirm` (`cart/page.tsx:202`, `CartItem.tsx:44`, `profile/layout.tsx:64..92`, `useInfo.ts:136`), sửa `<Label asChild><Link>` trong `header.tsx:141-162`.
