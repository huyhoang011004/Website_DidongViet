# 🏪 Hệ thống quản lý và bán hàng trực tuyến — Di Động Việt

**Đồ án tốt nghiệp** — Hệ thống thương mại điện tử toàn diện cho chuỗi cửa hàng điện thoại Di Động Việt, bao gồm quản lý sản phẩm, đơn hàng, khách hàng, thanh toán, vận chuyển và các chương trình khuyến mãi.

---

## 📋 Mục lục

- [Công nghệ sử dụng](#-công-nghệ-sử-dụng)
- [Cấu trúc dự án](#-cấu-trúc-dự-án)
- [Yêu cầu hệ thống (Prerequisites)](#-yêu-cầu-hệ-thống-prerequisites)
- [Hướng dẫn cài đặt](#-hướng-dẫn-cài-đặt)
  - [1. Clone dự án](#1-clone-dự-án)
  - [2. Cài đặt Backend](#2-cài-đặt-backend)
  - [3. Cài đặt Frontend](#3-cài-đặt-frontend)
- [Cấu hình biến môi trường](#-cấu-hình-biến-môi-trường)
- [Import dữ liệu mẫu (Seed Data)](#-import-dữ-liệu-mẫu-seed-data)
- [Chạy dự án](#-chạy-dự-án)
  - [Môi trường Development](#môi-trường-development)
  - [Môi trường Production](#môi-trường-production)
- [Tính năng chính](#-tính-năng-chính)
- [API Endpoints](#-api-endpoints)
- [Liên hệ](#-liên-hệ)

---

## 🚀 Công nghệ sử dụng

### Backend (`be_didongviet_expressjs`)

| Công nghệ | Phiên bản | Mục đích |
|-----------|-----------|----------|
| Node.js | ≥ 18.x | Runtime JavaScript |
| Express.js | 5.x | Web framework |
| MongoDB | 7.x | Cơ sở dữ liệu NoSQL |
| Mongoose | 9.x | ODM cho MongoDB |
| JSON Web Token | 9.x | Xác thực người dùng |
| Nodemailer | 8.x | Gửi email OTP |
| Multer | 2.x | Upload file |
| Sharp | 0.34.x | Xử lý ảnh |
| Helmet | 8.x | Bảo mật HTTP headers |
| Slugify | 1.6.x | Tạo slug tự động |

### Frontend (`fe_didongviet_nextjs`)

| Công nghệ | Phiên bản | Mục đích |
|-----------|-----------|----------|
| Next.js | 16.x | React framework (App Router) |
| React | 19.x | UI library |
| TypeScript | 5.x | Kiểu dữ liệu tĩnh |
| Tailwind CSS | 4.x | Utility-first CSS |
| Shadcn/ui | — | UI components (Radix UI) |
| Zustand | 5.x | State management |
| Recharts | 3.x | Biểu đồ thống kê |
| Lucide React | — | Icon library |
| Google Gemini AI | — | Chatbot AI |
| jsPDF | — | Xuất PDF hóa đơn |
| xlsx-js-style | — | Xuất Excel báo cáo |

---

## 📁 Cấu trúc dự án

```
Project_Didongviet/
├── be_didongviet_expressjs/          # Backend (Express.js + MongoDB)
│   ├── server.js                     # Entry point
│   ├── src/
│   │   ├── app.js                    # Cấu hình Express app
│   │   ├── config/                   # Cấu hình (database)
│   │   ├── middlewares/              # Auth, Error, Upload middleware
│   │   ├── modules/                  # Domain modules (16 modules)
│   │   │   ├── Account/             # Quản lý người dùng
│   │   │   ├── Analytics/           # Thống kê báo cáo
│   │   │   ├── Auth/                # Đăng nhập, đăng ký, OTP
│   │   │   ├── Blog/                # Tin tức
│   │   │   ├── Branch/              # Chi nhánh cửa hàng
│   │   │   ├── Cart/                # Giỏ hàng
│   │   │   ├── Category/            # Danh mục sản phẩm
│   │   │   ├── Contact/             # Liên hệ hỗ trợ
│   │   │   ├── FlashSale/           # Flash sale
│   │   │   ├── GHN/                 # Giao Hàng Nhanh
│   │   │   ├── Inventory/           # Tồn kho
│   │   │   ├── Order/               # Đơn hàng
│   │   │   ├── Payment/             # Thanh toán (MOMO, VNPAY)
│   │   │   ├── Product/             # Sản phẩm
│   │   │   ├── Review/              # Đánh giá
│   │   │   ├── StudentProfile/      # Hồ sơ sinh viên
│   │   │   └── Voucher/             # Mã giảm giá
│   │   ├── routes/                  # Route Registry
│   │   └── utils/                   # Tiện ích
│   └── .env.example                 # Mẫu biến môi trường
│
├── fe_didongviet_nextjs/            # Frontend (Next.js + TypeScript)
│   ├── src/
│   │   ├── app/
│   │   │   ├── (auth)/              # Trang đăng nhập, đăng ký...
│   │   │   ├── (shop)/              # Trang mua sắm chính
│   │   │   ├── admin/               # Trang quản trị
│   │   │   └── api/                 # BFF API routes
│   │   ├── shared/                  # Components, hooks, stores...
│   │   ├── styles/                  # Global CSS
│   │   └── types/                   # TypeScript definitions
│   ├── middleware.ts                # Route protection
│   └── .env.example                 # Mẫu biến môi trường
│
└── README.md                        # Bạn đang đọc đây!
```

---

## ✅ Yêu cầu hệ thống (Prerequisites)

Trước khi cài đặt, máy tính của bạn cần có:

| Công cụ | Phiên bản tối thiểu | Tải về |
|---------|---------------------|--------|
| **Node.js** | ≥ 18.x (khuyến nghị 20.x LTS) | [nodejs.org](https://nodejs.org) |
| **npm** | ≥ 9.x (đi kèm Node.js) | — |
| **MongoDB** | ≥ 7.x | [mongodb.com](https://www.mongodb.com/try/download/community) |
| **Git** | ≥ 2.x | [git-scm.com](https://git-scm.com) |
| **MongoDB Compass** (khuyến nghị) | — | [mongodb.com/products/compass](https://www.mongodb.com/products/compass) |

> **Ghi chú:** Có thể sử dụng **MongoDB Atlas** (cloud) thay vì cài MongoDB local. Đăng ký miễn phí tại [mongodb.com/atlas](https://www.mongodb.com/atlas).

### Kiểm tra phiên bản đã cài đặt

Mở Terminal (Command Prompt / PowerShell) và chạy:

```bash
node --version    # Ví dụ: v20.18.0
npm --version     # Ví dụ: 10.8.0
git --version     # Ví dụ: 2.45.0
mongod --version  # Ví dụ: 7.0.0 (nếu cài MongoDB local)
```

---

## 📥 Hướng dẫn cài đặt

### 1. Clone dự án

> Bạn tải source code dưới dạng ZIP và giải nén.

### 2. Cài đặt Backend

```bash
# Di chuyển vào thư mục Backend
cd be_didongviet_expressjs

# Cài đặt tất cả dependencies
npm install

# Tạo file .env từ mẫu
cp .env.example .env
# (Trên Windows, dùng: copy .env.example .env)
```

Sau đó mở file `.env` và điền các giá trị cấu hình (xem hướng dẫn ở phần [Cấu hình biến môi trường](#-cấu-hình-biến-môi-trường)).

### 3. Cài đặt Frontend

Mở một Terminal riêng (giữ nguyên Terminal Backend đang chạy):

```bash
# Di chuyển vào thư mục Frontend
cd fe_didongviet_nextjs

# Cài đặt tất cả dependencies
npm install

# Tạo file .env.local từ mẫu
cp .env.example .env.local
# (Trên Windows, dùng: copy .env.example .env.local)
```

---

## 🔐 Cấu hình biến môi trường

### Backend (`be_didongviet_expressjs/.env`)

| Biến | Bắt buộc | Mô tả | Giá trị mẫu |
|------|----------|-------|-------------|
| `NODE_ENV` | ✅ | Môi trường chạy | `development` |
| `PORT` | ❌ | Cổng server (mặc định 5000) | `5000` |
| `MONGODB_CONNECTION_STRING` | ✅ | Chuỗi kết nối MongoDB | `mongodb://localhost:27017/didongviet` |
| `BASE_URL` | ❌ | Base URL cho ảnh | `http://localhost:5000` |
| `ACCESS_TOKEN_SECRET` | ✅ | Khóa bí mật JWT (tự tạo chuỗi ngẫu nhiên) | — |
| `ACCESS_TOKEN_TTL` | ❌ | Thời gian sống access token | `7d` |
| `REFRESH_TOKEN_TTL` | ❌ | Thời gian sống refresh token | `30d` |
| `GMAIL_ADMIN` | ✅ | Email gửi OTP | `your-email@gmail.com` |
| `GMAIL_APP_PASSWORD` | ✅ | Mật khẩu ứng dụng Gmail (16 ký tự) | — |
| `MOMO_*` | ❌ | Cấu hình thanh toán MOMO (có giá trị mặc định sandbox) | — |
| `VNPAY_*` | ❌ | Cấu hình thanh toán VNPAY (có giá trị mặc định sandbox) | — |
| `GHN_*` | ❌ | Cấu hình Giao Hàng Nhanh | — |

> **Tạo ACCESS_TOKEN_SECRET:** Dùng lệnh sau để tạo chuỗi ngẫu nhiên:
> ```bash
> node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
> ```

> **Tạo mật khẩu ứng dụng Gmail:**
> 1. Vào [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
> 2. Chọn "Ứng dụng khác" → Đặt tên → Lấy mật khẩu 16 ký tự

### Frontend (`fe_didongviet_nextjs/.env.local`)

| Biến | Bắt buộc | Mô tả | Giá trị mẫu |
|------|----------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | ❌ | URL Backend API (mặc định `http://localhost:5000/api/v1`) | `http://localhost:5000/api/v1` |
| `NEXT_PUBLIC_API_BASE_URL` | ❌ | Base URL Backend (mặc định `http://localhost:5000`) | `http://localhost:5000` |

---

## 🌱 Import dữ liệu mẫu (Seed Data)

Dự án cung cấp script seed data để tạo dữ liệu mẫu bao gồm:
- **Tài khoản admin** (để đăng nhập trang quản trị)
- **Danh mục sản phẩm** (Điện thoại, Laptop, Tablet, Phụ kiện...)
- **Sản phẩm mẫu** (iPhone 16 Pro Max, Samsung Galaxy S25, OPPO Find X8...)
- **Chi nhánh cửa hàng** (các cửa hàng Di Động Việt trên toàn quốc)
- **Voucher khuyến mãi** (mã giảm giá)
- **Bài viết Blog** (tin tức công nghệ)

### Cách chạy seed data

```bash
# Di chuyển vào thư mục Backend
cd be_didongviet_expressjs

# Chạy script seed
npm run seed
```

> **Lưu ý:** Script seed sẽ xóa toàn bộ dữ liệu cũ trước khi thêm dữ liệu mới. Chỉ chạy khi lần đầu cài đặt hoặc muốn reset dữ liệu.

### Dữ liệu mẫu sẽ được tạo

| Dữ liệu | Số lượng | Chi tiết |
|---------|----------|----------|
| Tài khoản Admin | 1 | `admin@didongviet.vn` / mật khẩu: `Admin@123` |
| Tài khoản User | 2 | Người dùng thử nghiệm |
| Danh mục | 6 | Điện thoại, Laptop, Tablet, Đồng hồ, Phụ kiện, Máy cũ |
| Sản phẩm | 10+ | iPhone, Samsung, OPPO, Xiaomi... (mỗi sản phẩm có nhiều variants) |
| Chi nhánh | 5 | Hồ Chí Minh, Hà Nội, Đà Nẵng, Cần Thơ, Hải Phòng |
| Voucher | 4 | Mã giảm giá các loại |
| Blog | 3 | Bài viết tin tức công nghệ |

---

## 🏃 Chạy dự án

### Môi trường Development

Chạy **Backend** (Terminal 1):

```bash
cd be_didongviet_expressjs
npm run dev
```

Server sẽ chạy tại: `http://localhost:5000` (tự động reload khi có thay đổi code)

Chạy **Frontend** (Terminal 2):

```bash
cd fe_didongviet_nextjs
npm run dev
```

Server sẽ chạy tại: `http://localhost:3000`

> **Mở trình duyệt:** Truy cập `http://localhost:3000` để xem giao diện người dùng.
> **Trang quản trị:** `http://localhost:3000/admin` (đăng nhập với tài khoản admin)

### Môi trường Production

**Bước 1: Build Frontend**

```bash
cd fe_didongviet_nextjs
npm run build
npm run start    # Chạy tại port 3000
```

**Bước 2: Chạy Backend**

```bash
cd be_didongviet_expressjs
NODE_ENV=production npm start
```

> **Lưu ý Production:** Đảm bảo đã cấu hình đúng các biến môi trường cho production (MongoDB Atlas, domain thật, HTTPS...).

---

## ✨ Tính năng chính

### 👤 Người dùng (Front-end)
- 🛍️ Xem danh mục sản phẩm, tìm kiếm, lọc sản phẩm
- 📱 Xem chi tiết sản phẩm (nhiều màu sắc, dung lượng)
- 🛒 Giỏ hàng, áp dụng voucher giảm giá
- 💳 Thanh toán (COD, VNPAY, MOMO)
- 📦 Tra cứu đơn hàng, hủy đơn, trả hàng
- ⭐ Đánh giá sản phẩm
- 🎓 Xác thực sinh viên (ưu đãi D.Member)
- 🤖 Chatbot AI hỗ trợ tư vấn
- 📰 Tin tức công nghệ (Blog)

### 🔧 Quản trị (Admin)
- 📊 Dashboard thống kê (doanh thu, đơn hàng, tồn kho)
- 📦 Quản lý sản phẩm (thêm/sửa/xóa, variants, hình ảnh)
- 🏷️ Quản lý danh mục
- 📋 Quản lý đơn hàng (xác nhận, giao hàng, trả hàng)
- 👥 Quản lý người dùng
- 🏪 Quản lý chi nhánh, tồn kho
- 🎫 Quản lý voucher, flash sale
- 📝 Quản lý blog, đánh giá
- 📄 Xuất báo cáo (PDF, Excel)

---

## 🔌 API Endpoints

Backend cung cấp RESTful API với prefix `/api/v1`. Các nhóm API chính:

| Nhóm | Base path | Mô tả |
|------|-----------|-------|
| Auth | `/api/v1/auth` | Đăng nhập, đăng ký, OTP, Google Login |
| Account | `/api/v1/accounts` | Quản lý người dùng |
| Product | `/api/v1/products` | Sản phẩm, variants |
| Category | `/api/v1/categories` | Danh mục sản phẩm |
| Cart | `/api/v1/carts` | Giỏ hàng |
| Order | `/api/v1/orders` | Đơn hàng |
| Voucher | `/api/v1/vouchers` | Mã giảm giá |
| Branch | `/api/v1/branches` | Chi nhánh |
| Review | `/api/v1/reviews` | Đánh giá |
| Blog | `/api/v1/blogs` | Tin tức |
| Contact | `/api/v1/contacts` | Liên hệ |
| Payment | `/api/v1/payment` | Thanh toán (MOMO, VNPAY) |
| GHN | `/api/v1/ghn` | Giao Hàng Nhanh |
| Inventory | `/api/v1/inventory` | Tồn kho |
| FlashSale | `/api/v1/flashsales` | Flash sale |
| Analytics | `/api/v1/analytics` | Thống kê (admin) |
| StudentProfile | `/api/v1/student-profiles` | Hồ sơ sinh viên |

> Xem tài liệu API chi tiết tại: `be_didongviet_expressjs/src/routes/index.js`

---

## 📧 Liên hệ

- **Tác giả:** Nguyễn Văn Huy Hoàng
- **Đề tài:** Hệ thống quản lý và bán hàng trực tuyến cho chuỗi cửa hàng Di Động Việt
- **Công nghệ:** Node.js + Express.js + MongoDB + Next.js + TypeScript + Tailwind CSS

---

> ⚡ **Chúc bạn cài đặt thành công!** Nếu gặp bất kỳ vấn đề gì, hãy kiểm tra lại các bước hoặc liên hệ tác giả để được hỗ trợ.