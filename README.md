# 📱 Website Di Động Việt (Monorepo)

**Đồ án tốt nghiệp** — Hệ thống thương mại điện tử và quản lý bán hàng trực tuyến cho chuỗi cửa hàng điện thoại Di Động Việt.

- 🌐 **Live Demo (Frontend - Vercel):** [https://fe-nextjs-didongviet.vercel.app/](https://fe-nextjs-didongviet.vercel.app/)
- ⚙️ **API Server (Backend - Render):** [https://be-express-didongviet.onrender.com](https://be-express-didongviet.onrender.com)

---

## 📋 Mục lục

- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Cấu trúc Monorepo](#-cấu-trúc-monorepo)
- [Yêu cầu hệ thống](#-yêu-cầu-hệ-thống-prerequisites)
- [Hướng dẫn cài đặt & Chạy local](#-hướng-dẫn-cài-đặt--chạy-local)
- [Import dữ liệu mẫu (Seed Data)](#-import-dữ-liệu-mẫu-seed-data)
- [Tính năng chính](#-tính-năng-chính)
- [API Endpoints](#-api-endpoints)
- [Cấu hình Deploy (Vercel & Render)](#-cấu-hình-deploy-vercel--render)

---

## 🚀 Công nghệ sử dụng

### Frontend (`fe-nextjs-didongviet`)
| Công nghệ        | Phiên bản | Mục đích                     |
| ---------------- | --------- | ---------------------------- |
| Next.js          | 16.x      | React framework (App Router) |
| React            | 19.x      | UI library                   |
| TypeScript       | 5.x       | Kiểu dữ liệu tĩnh            |
| Tailwind CSS     | 4.x       | Utility-first CSS            |
| Shadcn/ui        | —         | UI components (Radix UI)     |
| Zustand          | 5.x       | State management             |
| Recharts         | 3.x       | Biểu đồ thống kê             |
| Lucide React     | —         | Icon library                 |
| Google Gemini AI | —         | Chatbot AI tư vấn            |
| jsPDF            | —         | Xuất PDF hóa đơn             |
| xlsx-js-style    | —         | Xuất Excel báo cáo           |

### Backend (`be-nestjs-didongviet`)
| Công nghệ      | Phiên bản | Mục đích                     |
| -------------- | --------- | ---------------------------- |
| Node.js        | ≥ 18.x    | Runtime JavaScript           |
| Express.js     | 5.x       | Web framework                |
| MongoDB        | 7.x       | Cơ sở dữ liệu NoSQL          |
| Mongoose       | 9.x       | ODM cho MongoDB              |
| JSON Web Token | 9.x       | Xác thực & phân quyền (RBAC) |
| Nodemailer     | 8.x       | Gửi email OTP                |
| Multer & Sharp | 2.x / 0.34| Upload & xử lý ảnh           |
| Helmet         | 8.x       | Bảo mật HTTP headers         |
| Slugify        | 1.6.x     | Tạo slug tự động             |

---

## 📁 Cấu trúc Monorepo

```text
Website_DidongViet/
├── fe-nextjs-didongviet/          # Frontend (Next.js - Feature-based Architecture)
│   ├── src/
│   │   ├── app/                   # Routing & Layout ((auth), (shop), admin)
│   │   ├── components/            # Global UI Components (Shadcn/ui, Header, Footer...)
│   │   ├── features/              # Nghiệp vụ: admin, auth, cart, checkout, home, orders, products, profile
│   │   ├── hooks/                 # Global Hooks
│   │   ├── lib/                   # Utilities (api-client, utils)
│   │   └── types/                 # TypeScript definitions
│   ├── .env.example
│   └── package.json
│
├── be-nestjs-didongviet/          # Backend (Express.js - Domain-Driven Design)
│   ├── server.js                  # Entry point
│   ├── scripts/seed.js            # Script tạo dữ liệu mẫu
│   ├── src/
│   │   ├── app.js                 # Cấu hình Express app
│   │   ├── config/db.js           # Kết nối MongoDB
│   │   ├── middlewares/           # auth, error, validate
│   │   ├── modules/               # 6 Core Domains: analytics, auth-user, catalog, cms, fulfillment, sales
│   │   ├── routes/index.js        # Route Registry tập trung
│   │   └── utils/                 # Tiện ích (slugify, email, voucherHelper...)
│   ├── .env.example
│   └── package.json
│
└── scripts/                       # Scripts hỗ trợ chung
```

---

## ✅ Yêu cầu hệ thống (Prerequisites)

| Công cụ     | Phiên bản tối thiểu           | Tải về                                                     |
| ----------- | ----------------------------- | ---------------------------------------------------------- |
| **Node.js** | ≥ 18.x (khuyến nghị 20.x LTS) | [nodejs.org](https://nodejs.org)                           |
| **npm**     | ≥ 9.x (đi kèm Node.js)        | —                                                          |
| **MongoDB** | ≥ 7.x (hoặc MongoDB Atlas)    | [mongodb.com](https://www.mongodb.com/try/download/community) |
| **Git**     | ≥ 2.x                         | [git-scm.com](https://git-scm.com)                         |

---

## 📥 Hướng dẫn cài đặt & Chạy local

### 1. Clone dự án

```bash
git clone https://github.com/huyhoang011004/Website_DidongViet.git
cd Website_DidongViet
```

### 2. Cài đặt & chạy Backend (`be-nestjs-didongviet`)

```bash
cd be-nestjs-didongviet
npm install
copy .env.example .env    # Trên Windows (Linux/Mac dùng: cp .env.example .env)
```

Cấu hình các biến môi trường trong `be-nestjs-didongviet/.env`:

| Biến                        | Bắt buộc | Mô tả                            | Giá trị mẫu                            |
| --------------------------- | -------- | -------------------------------- | -------------------------------------- |
| `NODE_ENV`                  | ✅        | Môi trường chạy                  | `development`                          |
| `PORT`                      | ❌        | Cổng server (mặc định 5000)      | `5000`                                 |
| `MONGODB_CONNECTION_STRING` | ✅        | Chuỗi kết nối MongoDB            | `mongodb://localhost:27017/didongviet` |
| `BASE_URL`                  | ❌        | Base URL cho ảnh                 | `http://localhost:5000`                |
| `ACCESS_TOKEN_SECRET`       | ✅        | Khóa bí mật JWT                  | (chuỗi ngẫu nhiên)                     |
| `ACCESS_TOKEN_TTL`          | ❌        | Thời gian sống access token      | `15m`                                  |
| `REFRESH_TOKEN_TTL`         | ❌        | Thời gian sống refresh token     | `14d`                                  |
| `GMAIL_ADMIN`               | ✅        | Email gửi OTP                    | `your-email@gmail.com`                 |
| `GMAIL_APP_PASSWORD`        | ✅        | Mật khẩu ứng dụng Gmail (16 ký tự) | (tạo từ Google Account)                |
| `MOMO_*`, `VNPAY_*`, `GHN_*`| ❌        | Cấu hình thanh toán & vận chuyển | (sandbox / GHN)                        |

Chạy Backend ở môi trường Development:

```bash
npm run dev
```

Server Backend sẽ chạy tại: **http://localhost:5000**

### 3. Cài đặt & chạy Frontend (`fe-nextjs-didongviet`)

Mở terminal mới tại thư mục gốc:

```bash
cd fe-nextjs-didongviet
npm install
copy .env.example .env.local    # Trên Windows (Linux/Mac dùng: cp .env.example .env.local)
```

Cấu hình `fe-nextjs-didongviet/.env.local`:

| Biến                  | Mô tả           | Giá trị mẫu             |
| --------------------- | --------------- | ----------------------- |
| `NEXT_PUBLIC_API_URL` | URL Backend API | `http://localhost:5000` |

Chạy Frontend ở môi trường Development:

```bash
npm run dev
```

Frontend sẽ chạy tại: **http://localhost:3000** (Trang quản trị: `http://localhost:3000/admin`)

---

## 🌱 Import dữ liệu mẫu (Seed Data)

Chạy lệnh sau trong thư mục `be-nestjs-didongviet/` để tạo dữ liệu mẫu:

```bash
npm run seed
```

| Dữ liệu         | Số lượng | Chi tiết                                               |
| --------------- | -------- | ------------------------------------------------------ |
| Tài khoản Admin | 1        | `admin@didongviet.vn` / `Admin@123`                    |
| Tài khoản User  | 2        | `nguyenvana@email.com` / `User@123`                    |
| Danh mục        | 6        | Điện thoại, Laptop, Tablet, Đồng hồ, Phụ kiện, Máy cũ  |
| Sản phẩm        | 10       | iPhone 16 Pro Max, Samsung S25 Ultra, OPPO Find X8...  |
| Chi nhánh       | 6        | Hồ Chí Minh (2), Hà Nội, Đà Nẵng, Cần Thơ, Hải Phòng   |
| Voucher         | 4        | DIDONGVIET50, DIDONGVIET100, WELCOME10, FlashSale20    |
| Blog            | 3        | Bài viết tin tức công nghệ                             |

---

## ✨ Tính năng chính

### 👤 Người dùng (Front-end)
- 🛍️ Xem danh mục, tìm kiếm, lọc sản phẩm theo thương hiệu & giá
- 📱 Xem chi tiết sản phẩm (nhiều màu sắc, dung lượng, RAM)
- 🛒 Giỏ hàng, áp dụng voucher giảm giá
- 💳 Thanh toán đa phương thức (COD, VNPAY, MOMO, Trả góp 0%)
- 📦 Tra cứu đơn hàng, hủy đơn, trả hàng (kèm upload ảnh/video)
- ⭐ Đánh giá sản phẩm
- 🎓 Xác thực sinh viên (ưu đãi D.Member)
- 🤖 Chatbot AI (Google Gemini) hỗ trợ tư vấn
- 📰 Tin tức công nghệ (Blog)

### 🔧 Quản trị (Admin)
- 📊 Dashboard thống kê doanh thu, đơn hàng, tồn kho (Recharts)
- 📦 Quản lý sản phẩm (thêm/sửa/xóa, variants, hình ảnh)
- 🏷️ Quản lý danh mục
- 📋 Quản lý đơn hàng (State Machine: Xác nhận → Lấy hàng → Giao → Hoàn thành)
- 👥 Quản lý người dùng
- 🏪 Quản lý chi nhánh & tồn kho (tách biệt theo chi nhánh)
- 🎫 Quản lý voucher, flash sale
- 📝 Quản lý blog, đánh giá
- 📄 Xuất báo cáo (PDF, Excel)

---

## 🔌 API Endpoints

Backend cung cấp RESTful API với prefix `/api/v1`, chia theo 6 Core Domains:

| Nhóm        | Base path                             | Mô tả                        |
| ----------- | ------------------------------------- | ---------------------------- |
| Auth & User | `/api/v1/auth`, `/api/v1/accounts`    | Đăng nhập, OTP, Quản lý User |
| Catalog     | `/api/v1/products`, `/api/v1/categories` | Sản phẩm, Danh mục, Tồn kho |
| Sales       | `/api/v1/orders`, `/api/v1/cart`      | Giỏ hàng, Đơn hàng, Voucher  |
| Fulfillment | `/api/v1/branches`, `/api/v1/ghn`     | Chi nhánh, Vận chuyển GHN    |
| CMS         | `/api/v1/blogs`                       | Quản lý Bài viết (Blog)      |
| Analytics   | `/api/v1/analytics`                   | Thống kê Dashboard Admin     |

---

## ☁️ Cấu hình Deploy (Vercel & Render)

- **Frontend (Vercel):**
  - **Root Directory:** `fe-nextjs-didongviet`
  - **Framework Preset:** `Next.js`
  - **URL:** [https://fe-nextjs-didongviet.vercel.app/](https://fe-nextjs-didongviet.vercel.app/)
- **Backend (Render):**
  - **Root Directory:** `be-nestjs-didongviet`
  - **Build Command:** `npm install`
  - **Start Command:** `npm start`
  - **URL:** [https://be-express-didongviet.onrender.com](https://be-express-didongviet.onrender.com)

---

> ⚡ **Tác giả:** Nguyễn Văn Huy Hoàng  
> **Đề tài:** Hệ thống quản lý và bán hàng trực tuyến cho chuỗi cửa hàng Di Động Việt
