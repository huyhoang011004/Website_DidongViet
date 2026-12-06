# BẢN ĐỒ MÃ NGUỒN HỆ THỐNG (CODEBASE ATLAS)

> **Mục đích:** Chỉ mục tra cứu Route / Endpoint $\leftrightarrow$ Controller / Page $\leftrightarrow$ Service / Hook $\leftrightarrow$ Schema cho toàn bộ các app.

---

## 1. Backend API Endpoints (`be_didongviet_expressjs` $\rightarrow$ Đích `be_didongviet_nestjs`)

| Nghiệp Vụ | Prefix (`/api/v1/...`) | Route File | Controllers | Services | Models |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Auth | `/api/v1/auth` | `auth-user/Auth/auth.route.js` (Express) / `be_didongviet_nestjs/src/modules/auth-user/*` (NestJS) | `login.auth.controller.js`, `signup.auth.controller.js` | `auth.service.js` | `Session`, `Account` |
| Account | `/api/v1/accounts` | `auth-user/Account/account.route.js` (Express) / `be_didongviet_nestjs/src/modules/auth-user/*` (NestJS) | `account.controller.js`, `account.admin.controller.js` | `account.service.js` | `Account`, `Address` |
| StudentProfile | `/api/v1/student-profile` | `auth-user/StudentProfile/studentProfile.route.js` (Express) / `be_didongviet_nestjs/src/modules/auth-user/*` (NestJS) | `studentProfile.controller.js` | `studentprofile.service.js` | `StudentProfile` |
| Category | `/api/v1/categories` | `catalog/Category/category.route.js` | `category.controller.js`, `category.admin.controller.js` | `category.service.js` *(stub)* | `Category` |
| Product | `/api/v1/products` | `catalog/Product/product.route.js` | `product.controller.js`, `product.admin.controller.js` | `product.service.js`, `product.admin.service.js` | `Product` |
| FlashSale | `/api/v1/flash-sales` | `catalog/FlashSale/flashSale.route.js` | `flashSale.controller.js`, `flashSale.admin.controller.js` | `flashsale.service.js` *(stub)* | `FlashSale` |
| Branch | `/api/v1/branches` | `fulfillment/Branch/branch.route.js` | `branch.controller.js` | `branch.service.js` *(stub)* | `Branch` |
| GHN | `/api/v1/ghn` | `fulfillment/GHN/ghn.route.js` | `ghn.controller.js` | `ghn.service.js` | — |
| Inventory | `/api/v1/inventory` | `fulfillment/Inventory/inventory.route.js` | `inventory.admin.controller.js` | `inventory.admin.service.js`, `inventory.service.js` *(stub)* | `Inventory`, `StockReceipt` |
| Cart | `/api/v1/cart` | `sales/Cart/cart.route.js` | `cart.controller.js`, `cart.admin.controller.js` | `cart.service.js` | `Cart` |
| Order | `/api/v1/orders` | `sales/Order/order.route.js` | `order.controller.js` | `order.service.js` | `Order` |
| Payment | `/api/v1/payment` | `sales/Payment/payment.route.js` | `payment.controller.js` | `payment.service.js` | `Order` |
| Voucher | `/api/v1/vouchers` | `sales/Voucher/voucher.route.js` | `voucher.user.controller.js`, `voucher.admin.controller.js` | `voucher.service.js` *(stub)* | `Voucher` |
| Analytics | `/api/v1/analytics` | `analytics/Analytics/analytics.route.js` | `analytics.controller.js` | `analytics.service.js` | `Order`, `Product`, `Inventory` |
| Banner | `/api/v1/banners` | `cms/Banner/banner.route.js` | `banner.controller.js` | `banner.service.js` *(stub)* | `Banner` |
| Blog | `/api/v1/blogs` | `cms/Blog/blog.route.js` | `blog.controller.js` | `blog.service.js` *(stub)* | `Blog` |
| Contact | `/api/v1/contacts` | `cms/Contact/contact.route.js` | `contact.controller.js` | `contact.service.js` *(stub)* | `Contact` |
| Review | `/api/v1/reviews` | `cms/Review/review.route.js` | `review.controller.js` | `review.service.js` *(stub)* | `Review` |

## 2. Frontend Storefront & Auth (`fe_didongviet_nextjs/src/`)

| Route | Page / Layout | Features / Sub-components | Hooks / Actions / BFF | Quyền |
| :--- | :--- | :--- | :--- | :--- |
| `/login`, `/signup`, `/verify-otp`, `/resend-otp`, `/forgot-password`, `/reset-password`, `/google-login` | `app/(auth)/*/page.tsx` | `features/auth/components/*-form.tsx`, `google-login-callback.tsx` | `features/auth/components/*/actions.ts` | Public |
| `/` | `app/(shop)/page.tsx` | `features/home/components/*` (`CategoriesSection`, `FlashSaleSection`, `ProductSection`, `TradeInSection`, `PromoBanners`, `CustomerGallery`, `BlogSection`) | `useShop.ts`, `shop-actions.ts` | Public |
| `/[categorySlug]` | `app/(shop)/(category)/[categorySlug]/page.tsx` | `features/categories/components/*` (`BrandFilters`, `SortBar`, `ProductGrid`, `SeoContent`, `FaqSection`) | `useCategory.ts`, `category-actions.ts` | Public |
| `/[categorySlug]/[productSlug]` | `app/(shop)/(category)/[categorySlug]/[productSlug]/page.tsx` | `features/products/components/*` (`ProductGallery`, `ProductInfo`, `StoreStock`, `ProductDescription`, `ProductSpecs`, `ProductFAQ`, `ProductNews`, `ProductReviews`, `RelatedProducts`) | `useProductDetail.ts`, `product-detail-actions.ts` | Public |
| `/trade-in` | `app/(shop)/(category)/trade-in/page.tsx` | Thu cũ đổi mới | `shop-actions.ts` | Public |
| `/search`, `/track`, `/vouchers`, `/contact`, `/blogs`, `/blogs/[slug]` | `app/(shop)/*/page.tsx` | Trang tìm kiếm, tra cứu đơn, kho voucher, liên hệ, tin tức | Direct fetch `NEXT_PUBLIC_API_URL` / `/api/*` | Public |
| `/cart`, `/checkout`, `/checkout/success` | `app/(shop)/cart|checkout/**/page.tsx` | `features/cart/*`, `features/checkout/*` | `useCartStore.ts`, `useCheckoutState.ts`, `useCheckout.ts`, `/api/cart/*`, `/api/orders`, `/api/payments/*` | Auth (Cart hỗ trợ guest local) |
| `/profile`, `/profile/info`, `/profile/orders`, `/profile/orders/return/[id]`, `/profile/orders/review/[id]`, `/profile/vouchers` | `app/(shop)/profile/**/page.tsx` | `features/profile/*`, `features/orders/*` | `useInfo.ts`, `useOrders.ts`, `useReturn.ts`, `useReview.ts`, `/api/auth/me`, `/api/student-profile/*`, `/api/reviews/*` | Auth |
| `/api/*` (33 routes) | `app/api/**/route.ts` | BFF proxy tới BE (`auth/*`, `cart/*`, `orders/*`, `payments/*`, `reviews/*`, `student-profile/*`, `branches`, `vouchers`, `chatbot`, `admin/*`, `analytics/*`, `banners/upload`) | `lib/api.ts` (`fetchWithAuth`) | Hỗn hợp |

## 3. Frontend Admin (`fe_didongviet_nextjs/src/app/admin` $\rightarrow$ Đích tách sang `fe_didongviet_admin`)

| Route Admin | Page hiện tại | Feature Module (`features/admin/`) | Actions / Hooks | Quyền |
| :--- | :--- | :--- | :--- | :--- |
| `/admin` | `app/admin/page.tsx` | Dashboard tổng quan (Recharts PieChart + feed + leaderboards) | `/api/admin/dashboard-overview` | `admin`, `staff` |
| `/admin/analytics` | `app/admin/analytics/page.tsx` | `components/analytics/*`, `utils/export-utils.ts` | `useAnalytics.ts`, `analytics-actions.ts` | `admin` |
| `/admin/orders` | `app/admin/orders/page.tsx` | `components/orders/*` | `useOrder.ts`, `order-actions.ts` | `admin`, `staff` |
| `/admin/products` | `app/admin/products/page.tsx` | `components/products/*` (`ProductFormFields.tsx` 1098 dòng) | `useProduct.ts`, `product-actions.ts` | `admin` |
| `/admin/inventory` | `app/admin/inventory/page.tsx` | `components/inventory/*` | `useInventory.ts`, `inventory-actions.ts` | `admin`, `staff` |
| `/admin/categories` | `app/admin/categories/page.tsx` | `components/categories/*` | `useCategory.ts`, `category-actions.ts` | `admin` |
| `/admin/branches` | `app/admin/branches/page.tsx` | `components/branches/*` | `useBranch.ts`, `branch-actions.ts` | `admin` |
| `/admin/accounts` | `app/admin/accounts/page.tsx` | `components/accounts/*` | `useAccount.ts`, `account-actions.ts` | `admin` |
| `/admin/vouchers` | `app/admin/vouchers/page.tsx` | `components/vouchers/*` | `useVoucher.ts`, `voucher-actions.ts` | `admin` |
| `/admin/flashsales` | `app/admin/flashsales/page.tsx` | Giao diện gộp trong `page.tsx` (782 dòng) | `flashsale-actions.ts` | `admin` |
| `/admin/banners` | `app/admin/banners/page.tsx` | Giao diện gộp trong `page.tsx` (585 dòng) | `banner-actions.ts`, `/api/banners/upload` | `admin` |
| `/admin/blogs` | `app/admin/blogs/page.tsx` | `components/blogs/*` | `useBlog.ts`, `blog-actions.ts` | `admin`, `staff` |
| `/admin/contacts` | `app/admin/contacts/page.tsx` | `components/contacts/*` | `useContact.ts`, `contact-actions.ts` | `admin`, `staff` |
| `/admin/student-verifications` | `app/admin/student-verifications/page.tsx` | `components/student-verifications/*` | `useStudentVerification.ts`, `student-verification-actions.ts` | `admin`, `staff` |
