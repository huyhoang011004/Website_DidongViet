# Coding Standards

## 1. Backend (be_didongviet_expressjs)

### Module Import
- Sử dụng **ES Module** (`import`/`export`) thay vì CommonJS
- Dùng **alias `#`** cho import paths (VD: `#product/product.controller.js`, `#middlewares/auth.middleware.js`)
- Không dùng relative path `../../` dài dòng

### Module Structure (Domain-driven)
Mỗi module tuân theo pattern:
```
*.route.js      → Routes definitions
*.controller.js → Request handling (try/catch, response)
*.service.js    → Business logic
*.model.js      → Mongoose schema/model
```

### Admin Separation
- `*.admin.controller.js` — controller riêng cho admin (CRUD, active/inactive...)
- `*.admin.service.js` — service riêng cho admin
- Phân tách rõ ràng giữa public API và admin API

### Route Conventions
- **Static paths đặt trước dynamic params** (`/:id`)
  ```js
  // ✅ Đúng
  router.get("/search", searchProducts);
  router.get("/trade-in", getTradeInProducts);
  router.get("/sku/:sku", getProductBySKU);
  router.get("/:id", getProductById);

  // ❌ Sai
  router.get("/:id", getProductById);
  router.get("/search", searchProducts); // Không bao giờ được gọi
  ```
- API prefix version: `/api/v1/...`

### Response Format
- Luôn trả về JSON với format nhất quán:
  ```js
  { success: true/false, message: "...", data: {...} }
  // Hoặc cho paginated:
  { success: true, currentPage, totalPages, totalProducts, products: [...] }
  ```

### Error Handling
- Middleware tập trung trong `error.middleware.js`:
  - `notFound` — 404 handler
  - `errorHandler` — Global error handler (500)
- Controller xử lý `try/catch`, gọi `next(error)` cho async errors

### Database (Mongoose)
- Dùng `.populate()` cho field references
- Dùng `.lean()` khi chỉ cần plain object (hiệu năng)
- Dùng virtual fields cho computed properties (`imageUrl`, `priceRange`)
- Pre-save hooks cho auto-generate fields (slug)

### File Naming
- `snake-case.extension` (VD: `product.admin.controller.js`, `auth.middleware.js`)
- Tên file mô tả rõ vai trò (controller, service, model, route, middleware)

### Code Style
- Semicolons bắt buộc (`;`)
- Dấu nháy kép `""` cho strings
- Comment tiếng Việt mô tả business logic
- `console.warn()` cho fallback, không dùng `console.log()` trong production

---

## 2. Frontend (fe_didongviet_nextjs)

### Ngôn ngữ
- **TypeScript** (`.ts`, `.tsx`) — tận dụng type safety
- Type definitions tập trung trong `src/types/` (auth, product, order, blog, student...)

### Import Alias
- Dùng `@/` alias (VD: `@/shared/components/ui/button`, `@/styles/globals.css`)
- Cấu hình trong `tsconfig.json`

### Component Classification
- **`'use client'`** — cho interactive components (state, effects, event handlers)
- **Server Component (mặc định)** — cho static/presentational components
- Tách component private với prefix `_` (VD: `_product-detail-components/`)

### Route Structure (App Router)
- **Route Groups** dùng `()` để tổ chức layout:
  - `(auth)/` — auth pages (login, signup, verify-otp...)
  - `(shop)/` — main shop pages (category, cart, checkout, profile...)
  - `admin/` — admin pages với layout riêng
- **Dynamic routes**: `[categorySlug]/[productSlug]`
- **API Routes**: `src/app/api/` — đóng vai trò BFF (Backend For Frontend)

### UI & Styling
- **Tailwind CSS** utility classes cho styling
- **Shadcn/ui** components trong `shared/components/ui/` (button, card, dialog...)
- Format tiền tệ VND:
  ```ts
  const formatVND = (num: number) =>
    new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
    }).format(num);
  ```

### Shared Module Pattern
```
shared/
├── components/  — UI components (shadcn/ui + custom)
├── constants/   — Menu items, contact info
├── hooks/       — Custom hooks (use-mobile...)
├── lib/         — Utilities (api client, utils)
├── service/     — API service layer
└── stores/      — State management
```

### Middleware
- File `src/middleware.ts` — intercept requests, route protection, redirects
- Cấu hình `matcher` trong export config

### Code Style
- Dấu nháy đơn `''` cho strings (theo Prettier config)
- Semicolons bắt buộc
- JSX với Tailwind classes
- Import từ `lucide-react` cho icons