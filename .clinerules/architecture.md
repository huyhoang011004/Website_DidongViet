# Architecture Decisions

## 1. Backend Architecture (be_didongviet_expressjs)

### Tổng quan kiến trúc
```
be_didongviet_expressjs/src/
├── app.js              — Entry point, middleware & route registration
├── config/             — Cấu hình (database, env...)
├── middlewares/        — Middleware xử lý request (auth, error, upload)
├── modules/           — Domain modules (Product, Auth, Cart, Order...)
├── routes/            — Route Registry (tập trung tất cả routes)
└── utils/             — Utility functions (slugify, email, helpers...)
```

### Chiến lược kiến trúc chính

#### 1.1 Route Registry Pattern
- File `routes/index.js` tập trung đăng ký tất cả routes của toàn bộ ứng dụng
- `app.js` chỉ cần gọi `registerRoutes(app)` — gọn nhẹ, dễ bảo trì
- Khi thêm module mới, chỉ cần import route vào `routes/index.js` và thêm vào mảng `routes`

```js
// routes/index.js
const routes = [
    { path: '/api/v1/products', router: productRoute },
    { path: '/api/v1/auth', router: authRoute },
    // ...
];
export const registerRoutes = (app) => {
    routes.forEach(({ path, router }) => {
        app.use(path, router);
    });
};
```

#### 1.2 Domain-driven Module Design
- Mỗi module là một domain độc lập, đóng gói đầy đủ:
  - `*.route.js` — định nghĩa endpoints
  - `*.controller.js` — xử lý request/response
  - `*.service.js` — business logic
  - `*.model.js` — Mongoose schema
- **Admin Separation**: Tách controller/service riêng cho admin (`*.admin.controller.js`, `*.admin.service.js`)

#### 1.3 Middleware Pipeline
- **auth.middleware.js** — xác thực JWT, phân quyền role (admin/user)
- **error.middleware.js** — xử lý lỗi tập trung (404, 500)
- **upload.middleware.js** — upload file qua multer

#### 1.4 Database Strategy (Mongoose)
- Virtual populate: Product ↔ Inventory (không nhồi nhét dữ liệu kho vào Product)
- Virtual fields cho computed properties: `imageUrl`, `priceRange`
- Pre-save hooks: tự động tạo slug từ name
- `.populate()` cho field references, `.lean()` cho plain object performance

---

## 2. Frontend Architecture (fe_didongviet_nextjs)

### Tổng quan kiến trúc
```
fe_didongviet_nextjs/src/
├── app/               — Next.js App Router pages & API routes
│   ├── (auth)/        — Auth pages (login, signup, verify-otp...)
│   ├── (shop)/        — Main shop pages (category, cart, checkout...)
│   ├── admin/         — Admin pages (layout riêng)
│   └── api/           — BFF API routes (auth, cart, orders...)
├── middleware.ts       — Request interception & route protection
├── shared/            — Shared module (components, hooks, lib...)
├── styles/            — Global styles (globals.css)
└── types/             — TypeScript type definitions
```

### Chiến lược kiến trúc chính

#### 2.1 Next.js App Router với Route Groups
- **`(auth)/`** — nhóm trang auth: `login/`, `signup/`, `verify-otp/`, `forgot-password/`, `reset-password/`
- **`(shop)/`** — nhóm trang chính: `(category)/`, `cart/`, `checkout/`, `profile/`, `search/`, `blogs/`, `contact/`, `vouchers/`, `track/`
- **`admin/`** — admin riêng biệt với layout riêng: `accounts/`, `analytics/`, `products/`, `orders/`, `categories/`...
- Route Groups dùng `()` để tổ chức layout mà không ảnh hưởng đến URL path

#### 2.2 Shared Module Pattern
```
shared/
├── components/     — UI components (shadcn/ui + custom)
│   └── ui/         — Button, Card, Dialog, Input, Table...
├── constants/      — Menu items (menu.ts), contact info (contact.ts)
├── hooks/          — Custom hooks (use-mobile.ts)
├── lib/            — Utilities (api.ts, utils.ts)
├── service/        — API service layer (accountService.ts)
└── stores/         — State management (Zustand, Context...)
```

#### 2.3 BFF Pattern (Backend For Frontend)
- API routes trong `src/app/api/` đóng vai trò trung gian
- Xử lý authentication, transform data, aggregate từ nhiều backend endpoints
- Bảo vệ sensitive keys và logic phía server

#### 2.4 Middleware Layer
- File `src/middleware.ts` intercept requests trước khi đến pages
- Cấu hình `matcher` pattern để chỉ định routes cần xử lý
- Xử lý redirect, route protection, thêm headers

#### 2.5 TypeScript Type Safety
- Tất cả types tập trung trong `src/types/`: `product.d.ts`, `auth.d.ts`, `order.d.ts`, `blog.d.ts`, `student.d.ts`, `contact.d.ts`, `voucher.d.ts`
- Interface cho props, API responses, form data
- Giảm thiểu lỗi runtime, tăng maintainability

---

## 3. Communication Pattern

```
FRONTEND (Next.js)                         BACKEND (Express.js)
                                            
Browser ──→ Next.js Page ──→ BFF API ──→ REST API ──→ MongoDB
(src/app/)     (src/app/api/)    (be/src/api/v1/)
                                            
  • SSR/ISR rendering                  • JSON response
  • Client components (use client)     • Error handling via middleware
  • Shared service layer               • JWT authentication
  • Route protection (middleware.ts)    • Role-based access (adminRole)
```

## 4. Key Architectural Principles

1. **Separation of Concerns**: Domain modules độc lập, mỗi module có route/controller/service/model riêng
2. **Single Responsibility**: Route chỉ định nghĩa endpoints, controller xử lý request, service chứa business logic
3. **Centralized Routing**: Route Registry cho backend, Route Groups cho frontend
4. **Type Safety**: TypeScript toàn bộ frontend, Mongoose schema cho backend
5. **Reusability**: Shared module pattern cho UI components, hooks, utilities
6. **Admin/Public Separation**: Phân tách rõ giữa public API và admin API ở cả 2 phía

