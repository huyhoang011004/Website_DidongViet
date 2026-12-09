# Website Di Động Việt (Monorepo)

Monorepo chứa mã nguồn Frontend và Backend cho hệ thống Website Di Động Việt.

## Cấu trúc thư mục

```text
Website_DidongViet/
├── fe-nextjs-didongviet/   # Frontend (Next.js)
├── be-nestjs-didongviet/   # Backend (Express/Node.js)
└── scripts/                # Scripts hỗ trợ
```

## Chạy dự án Local

### 1. Backend (`be-nestjs-didongviet`)
```bash
cd be-nestjs-didongviet
npm install
cp .env.example .env
npm start
```

### 2. Frontend (`fe-nextjs-didongviet`)
```bash
cd fe-nextjs-didongviet
npm install
cp .env.example .env.local
npm run dev
```

## Cấu hình Deploy

- **Vercel (Frontend):**
  - **Root Directory:** `fe-nextjs-didongviet`
  - **Framework Preset:** `Next.js`
- **Render (Backend):**
  - **Root Directory:** `be-nestjs-didongviet`
  - **Build Command:** `npm install`
  - **Start Command:** `npm start`
