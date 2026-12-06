---
name: create-nestjs-module
description: Tạo/mở rộng Module Backend NestJS chuẩn Layered Architecture (Controller -> Service -> Repository/ORM), Class DTO validation và Unit Tests.
---

# Quy Trình Tạo Module Backend NestJS

Hướng dẫn chuẩn kỹ thuật để tạo hoặc mở rộng một Module Backend trong NestJS (hỗ trợ cả Prisma/PostgreSQL, TypeORM và Mongoose/MongoDB theo `.agents/project.json`).

---

## 1. Nguyên Tắc Kiến Trúc Cốt Lõi

1. **Phân tầng nghiêm ngặt:**
   `Client Request` $\rightarrow$ `Controller` $\rightarrow$ `Service` $\rightarrow$ `Repository / ORM` $\rightarrow$ `Database`
   - **Controller:** Chỉ parse/validate input (DTO/Pipe), gắn Guard/RBAC, gọi Service và trả response. Không đặt business logic hay query DB trực tiếp.
   - **Service:** Xử lý nghiệp vụ, transaction/concurrency, ném built-in NestJS exceptions (`NotFoundException`, `BadRequestException`, `ConflictException`, `ForbiddenException`).
   - **Repository / Data Access:** Tập trung truy vấn DB; với Mongoose kế thừa `BaseRepository` (cấm `@InjectModel` ngoài Repository); với Prisma dùng `PrismaService` ở Service/Repository chuyên trách và `Prisma.$transaction` khi cần nguyên tử.
2. **TypeScript Strict & Clean Code:** Cấm `any`; file `kebab-case`, Class `PascalCase`, biến/hàm `camelCase`; giữ mỗi file `< 250–300` dòng; không để file re-export tạm thời.
3. **Múi giờ (`project.json` timezone):** Chuẩn hóa ngày báo cáo/lịch theo helper dùng chung của dự án (tránh `setHours(0,0,0,0)` theo local server).

---

## 2. Cấu Trúc Thư Mục Module Chuẩn

Đặt tại `<backend_dir>/src/modules/<module-name>/` (hoặc `<domain>/<module-name>/` nếu tách domain):

```text
<module-name>/
├── dto/
│   ├── create-<entity>.dto.ts
│   ├── update-<entity>.dto.ts
│   ├── query-<entity>.dto.ts
│   └── <entity>-response.dto.ts
├── repositories/                # Dùng khi tách tầng Repository (Mongoose / complex SQL)
│   └── <entity>.repository.ts
├── schemas/                     # Hoặc entities/ nếu dùng Mongoose/TypeORM
│   └── <entity>.schema.ts
├── specs/                       # Unit tests cho service, controller, state machine
│   ├── <entity>.service.spec.ts
│   └── <entity>.controller.spec.ts
├── controllers/                 # Tùy chọn khi module có >= 2 controllers
├── services/                    # Tùy chọn khi tách helper/worker services
├── <module-name>.controller.ts
├── <module-name>.service.ts
└── <module-name>.module.ts
```

---

## 3. Quy Trình 6 Bước Thực Thi

1. **Schema / Entity / Migration:**
   - Khai báo model/schema khớp thiết kế; đánh Index cho các cột/field hay filter, sort, search hoặc khóa duy nhất (`unique`).
   - Trường nhạy cảm (`passwordHash`, `secret`, `token`) tuyệt đối không trả về trong response mặc định (`select: false` hoặc omit rõ ràng).
2. **DTOs (`dto/`):**
   - Mọi `@Body()` và `@Query()` dùng Class DTO kết hợp `class-validator` + `class-transformer` (global `ValidationPipe` với `whitelist: true, transform: true`).
   - Nested object/array bắt buộc đủ bộ 3 decorator: `@IsDefined()`, `@ValidateNested({ each: true })`, `@Type(() => ChildDto)`.
   - `query-*.dto.ts` có `page`/`limit` và giới hạn `limit` tối đa (ví dụ `Max(100)`).
3. **Repository / Data Layer:**
   - Read-only query chỉ chọn trường cần thiết (`.lean().select(...)` ở Mongoose hoặc `select` tường minh ở Prisma/TypeORM).
   - List API luôn trả kèm thông tin phân trang (`data`, `total`, `page`, `totalPages`).
4. **Service:**
   - Defensive programming (`?.`, `??`), validate quan hệ trước khi ghi, không nhận raw filter object từ client đưa thẳng vào query DB.
5. **Controller & Module:**
   - Gắn Auth Guard & Roles/Permission Guard đúng phạm vi; validate `:id` bằng `ParseUUIDPipe` / `ParseIntPipe` / `ParseObjectIdPipe`.
   - Đăng ký module vào `AppModule` (hoặc module phân hệ cha), tránh circular dependency.
6. **Unit Test & Docs:**
   - Viết unit test mock Repository/ORM trong `specs/` (happy path + edge/error cases).
   - Cập nhật `.agents/docs/DATABASE_DICTIONARY.md` (nếu đổi schema) và `.agents/docs/CODEBASE_ATLAS.md`.

---

## 4. Checklist Kiểm Định

- [ ] Controller mỏng, không chứa query DB hay business logic.
- [ ] DTO đủ validation, nested object đủ `@IsDefined()` + `@ValidateNested()` + `@Type()`.
- [ ] Query đọc dùng `select`/`.lean()`, list API có phân trang và index phù hợp.
- [ ] Đã viết unit test và chạy `lint`, `tsc --noEmit`, `test`, `build` pass theo `.agents/project.json`.
