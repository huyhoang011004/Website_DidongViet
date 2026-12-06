---
trigger: glob
globs: "**/*.{controller,service,module,repository,schema,dto,guard,interceptor,filter}.ts"
description: Quy chuẩn phát triển Backend NestJS (Layered Architecture, DTO validation, DB access & bảo mật).
---

# Quy Chuẩn Backend NestJS (Stack Pack)

- **Phân tầng nghiêm ngặt:** `Controller` $\rightarrow$ `Service` $\rightarrow$ `Repository / Data Layer` $\rightarrow$ `Database`.
  - **Controller:** Chỉ nhận request, validate qua DTO/Pipes, gọi Service và trả response. Không đặt business logic hoặc query DB trong Controller.
  - **Service:** Xử lý nghiệp vụ; tránh circular dependency giữa các module.
  - **DB Access:** Khi dự án dùng Repository Pattern (Mongoose/Prisma/TypeORM), mọi truy vấn nằm trong Repository/DAO hoặc Service chuyên trách theo quy ước tại `.agents/project.json`, không inject Model/ORM thẳng vào Controller.
- **DTO & Validation:** Mọi `@Body()` và `@Query()` dùng Class DTO với `ValidationPipe` (`whitelist: true`, `transform: true`). Object/array lồng nhau dùng đủ bộ `@IsDefined()`, `@ValidateNested()`, `@Type(() => NestedDto)`.
- **Truy vấn & Hiệu năng:**
  - Read-only query chỉ select các field cần thiết (`.lean().select(...)` với Mongoose; `select` tường minh với Prisma/TypeORM).
  - Mọi list API bắt buộc phân trang và giới hạn `limit` tối đa; đánh Index cho field hay filter/sort.
  - Không truyền object filter thô từ client vào query; validate ID đầu vào (ví dụ `ObjectId.isValid` hoặc UUID pipe) để tránh crash 500.
  - Khi dùng Redis Cache, invalidate theo pattern bằng `SCAN`/`scanStream` (cấm dùng `KEYS` gây block Redis); giữ thống nhất Response Wrapper contract BE–FE (tránh tự bọc thêm lớp `data` nếu đã có global interceptor).
- **Bảo mật & Lỗi:** Không trả field nhạy cảm (`password`, `token`, `secret`, `hash`); dùng NestJS built-in exceptions (`NotFoundException`, `BadRequestException`, `ConflictException`, `ForbiddenException`), không nuốt lỗi trong `try/catch` rỗng.
- **Test:** Viết unit test cho Service (mock Repository/ORM) và test hồi quy cho bugfix/luồng trọng yếu.
