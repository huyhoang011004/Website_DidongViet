# Review 2: Khởi Tạo `be_didongviet_nestjs` Core Infrastructure & Chuyển Đổi `Auth-User`

> Plan: .agents/docs/plans/plan2.md | Reviewed: 2026-12-06 | Base: `578d2f6` (nhánh `dev`) | Verdict: Request changes

## 1. Tóm tắt

- Hạ tầng lõi của `be_didongviet_nestjs/` (`BaseRepository`, `AllExceptionsFilter`, `TransformResponseInterceptor`, `ParseObjectIdPipe`, `vn-date.helper`, `MediaService`, `EmailService`, `JwtAuthGuard`/`RolesGuard`) được tổ chức rõ ràng, tuân thủ TypeScript `strict: true`, 0 lỗi `any` và 0 `@InjectModel` ngoài `*.repository.ts`.
- Toàn bộ lệnh kiểm chứng (`pnpm lint`, `pnpm typecheck`, `TZ=UTC pnpm test`, `pnpm build`) đều pass (7 test suites, 33/33 tests).
- Tuy nhiên còn **5 phát hiện mức Major** (lỗi không xóa `rejectedReason` trong MongoDB, lỗ hổng `studentCardImage` + thiếu kiểm tra khi duyệt HSSV, sinh `voucherCode` giả, lệch contract `address` string với Admin FE + thiếu guard admin mặc định khi update, và độ phủ unit/boot test còn mỏng) cùng **4 phát hiện mức Minor**, cần xử lý trước khi chốt Approve.

## 2. Đối chiếu với Plan

| Task | Trạng thái | Ghi chú |
| :--- | :--- | :--- |
| T1: Khởi tạo NestJS 12, TS 5 strict, ESLint, `.env.example` | Đạt | Dùng `eslint.config.cjs` (ESLint 9 flat config) thay `.eslintrc.cjs`, đã ghi nhận trong Execution Log. |
| T2: `BaseRepository`, `ParseObjectIdPipe`, `AllExceptionsFilter`, `TransformResponseInterceptor` | Đạt | Đúng thiết kế, `BaseRepository` giới hạn `MAX_PAGINATION_LIMIT = 100`. Thiếu test riêng cho `BaseRepository` và `TransformResponseInterceptor`. |
| T3: `vn-date.helper`, `slugify`, `regex`, `EmailService`, `MediaService`, `upload.config` | Đạt | `vn-date.helper.spec.ts` pass dưới `TZ=UTC`; `EmailService` đã bỏ CC `GMAIL_ADMIN` và thống nhất TTL OTP 5 phút. |
| T4: `main.ts`, `app.module.ts`, `env.validation.ts`, `app.controller.ts` | Thiếu nhẹ | Code cấu hình đủ prefix `/api/v1`, Helmet, CORS, Throttler, static `/uploads` & `/banners`; chưa có test/bằng chứng chạy boot thực tế `GET /api/v1(/health)` trả `200`. |
| T5: Module `account/**` | Thiếu | Chức năng chính đủ, nhưng lệch contract `address` string ở `AdminUpdateAccountDto` và thiếu guard bảo vệ admin mặc định trong `updateAccountByAdmin`. `account.service.ts` 261 dòng (`< 300`, nhỉnh hơn mốc 250 của task). |
| T6: Guards (`JwtAuthGuard`, `RolesGuard`, `OptionalJwtGuard`) & `guards.spec.ts` | Đạt | `JwtAuthGuard` và `RolesGuard` đạt đủ spec-locked tests. `OptionalJwtGuard` chưa có test riêng. |
| T7: Module `auth/**` & `auth.service.spec.ts` | Thiếu nhẹ | Đã sửa `Session` `ref: 'Account'`, Google `verifyIdToken` fail-closed, refresh token rotation nguyên tử (`findOneAndDelete`), mount `logout`. Còn hardcode `7d` thay vì đọc `REFRESH_TOKEN_EXPIRES_IN`; `auth.service.ts` 289 dòng (`< 300`). |
| T8: Module `student-profile/**` & `student-profile.service.spec.ts` | Thiếu | Có các lỗi logic ở `updateProfile` và `verifyProfile` (xem R1–R3). |
| T9: Verify tổng thể & đồng bộ docs | Đạt một phần | `lint`, `typecheck`, `test`, `build` đều pass; docs đã cập nhật nhưng còn chi tiết chưa chính xác (xem R9). |

- **File ngoài phạm vi / Deviations:** Thêm `be_didongviet_nestjs/src/app.controller.ts`, `src/common/guards/guards.module.ts`, `src/common/utils/upload.config.ts`, `pnpm-workspace.yaml` — đều hợp lý để phục vụ kiến trúc NestJS và `sharp` build trên `pnpm`. Không chạm vào `be_didongviet_expressjs/` hay `fe_didongviet_nextjs/`.

## 3. Phát hiện

| ID | Mức độ | Vị trí (`path:line`) | Vấn đề | Hướng xử lý |
| :--- | :--- | :--- | :--- | :--- |
| R1 | Major | `be_didongviet_nestjs/src/modules/auth-user/student-profile/student-profile.service.ts:75,123` | `updateProfile` (`:75`) và `verifyProfile` (`:123`) truyền `rejectedReason: undefined` vào `updateById` (`findByIdAndUpdate`). Mongoose bỏ qua key `undefined` trong update document nên `rejectedReason` cũ không bị xóa khỏi MongoDB. | Dùng toán tử `$unset: { rejectedReason: 1 }` khi update (tương tự cách `uploadCard` đã làm ở `:49`). |
| R2 | Major | `be_didongviet_nestjs/src/modules/auth-user/student-profile/dto/student-profile.dto.ts:14-16`, `student-profile.service.ts:66-94,104-137` | `UpdateStudentProfileDto.studentCardImage` chỉ gắn `@IsString()`, cho phép client truyền chuỗi/URL tùy ý vào `POST /student-profile/update` (kể cả khi tạo mới ở `:83-93`), bỏ qua `uploadCard` và `MediaService.validateMagicBytes`; `updateProfile` cũng không chặn hồ sơ đã `VERIFIED`. Ngoài ra `verifyProfile` không kiểm tra `studentIdCard`/`schoolName` thực tế (có thể duyệt `PENDING_ID`/`PENDING_SCHOOL`) và thiếu kiểm tra trùng lặp `(studentIdCard, schoolName)` như Express (`be_didongviet_expressjs/src/modules/auth-user/StudentProfile/studentProfile.controller.js:128-140`). | Ràng buộc `studentCardImage` chỉ nhận đường dẫn `/uploads/verify/...` hợp lệ (hoặc không cho tạo mới qua chuỗi thô), chặn sửa khi `VERIFIED` nếu không cho reset duyệt lại, và bổ sung kiểm tra `studentIdCard`/`schoolName` hợp lệ + chống trùng trong `verifyProfile`. |
| R3 | Major | `be_didongviet_nestjs/src/modules/auth-user/student-profile/student-profile.service.ts:130-136` | `verifyProfile` tự sinh `voucherCode = HSSV-${String(profile._id).slice(-6).toUpperCase()}` thay vì lấy từ collection `vouchers` (`isHSSVOnly: true, isActive: true` ở `studentProfile.controller.js:150-161`). Mã tự sinh không tồn tại trong DB nên khách hàng dùng sẽ thất bại khi checkout. | Khi chưa migrate `VoucherModule` (Plan 4), trả `voucherCode: null` kèm thông báo phù hợp hoặc truy vấn read-only collection `vouchers`, rồi nối `VoucherRepository` ở Plan 4. |
| R4 | Major | `be_didongviet_nestjs/src/modules/auth-user/account/dto/admin-account.dto.ts:77-81`, `account.service.ts:194-223` | `AdminUpdateAccountDto.address` chỉ nhận `@IsArray()` (`AddressItemDto[]`), trong khi Admin FE hiện tại (`fe_didongviet_nextjs/src/features/admin/hooks/useAccount.ts:124`) đang gửi `address` dạng `string` lên `PUT /accounts/admin/update/:id`, gây lỗi `400`. Đồng thời `updateAccountByAdmin` chưa chặn khóa (`isDeleted: true`) hoặc đổi `role` tài khoản admin mặc định (`admin@gmail.com` / `Admin`) như `toggleSoftDeleteByAdmin` (`:230`). | Cho phép `AdminUpdateAccountDto.address` nhận `AddressItemDto[] | string` (parse bằng `parseAddressString` như `account.admin.controller.js:120-123`) và bổ sung kiểm tra bảo vệ admin mặc định trong `updateAccountByAdmin`. |
| R5 | Major | `be_didongviet_nestjs/src/modules/auth-user/auth/auth.service.spec.ts`, `account.service.spec.ts`, `guards.spec.ts` | Độ phủ test còn thiếu các nhánh trọng yếu: `signup`, `verifyOtp` (sai/hết hạn), `login` (chưa verify `403`, tự khôi phục `isDeleted`), `googleLogin` thành công (tạo/gắn `googleId` với mock `OAuth2Client`), `resetPassword` thu hồi sessions, `OptionalJwtGuard`, và smoke/e2e test app boot (`GET /api/v1`, `GET /api/v1/health`) theo T4. | Bổ sung unit test cho các nhánh trên và thêm e2e/boot test nhẹ cho `AppModule` / `AppController` (mock Mongoose connection). |
| R6 | Minor | `be_didongviet_nestjs/src/modules/auth-user/auth/auth.service.ts:28`, `auth.controller.ts:17`, `config/env.validation.ts:27-37` | `REFRESH_TOKEN_EXPIRES_IN` trong `.env.example:12` và `env.validation.ts:35-37` không được đọc ở runtime; `AuthService` và `AuthController` đang hardcode `7 * 24 * 60 * 60 * 1000`. `REFRESH_TOKEN_SECRET` và `EMAIL_FROM_NAME` khai báo trong env nhưng chưa sử dụng. | Đọc và parse `REFRESH_TOKEN_EXPIRES_IN` qua `ConfigService` dùng chung giữa cookie `maxAge` và `Session.expiresAt`; dùng `EMAIL_FROM_NAME` trong `EmailService` hoặc bỏ biến thừa. |
| R7 | Minor | `be_didongviet_nestjs/src/modules/auth-user/account/account.service.ts:105-118,136-145,225-260` | `updateAvatar` xóa ảnh cũ trước khi kiểm tra `if (!updated)` (`:111-117`) và không dọn `file.path` mới nếu `updateById` trả `null`. Ngoài ra `softDeleteOwnProfile`, `toggleSoftDeleteByAdmin` (khi khóa) và `hardDeleteByAdmin` chưa thu hồi các `Session` đang hoạt động của user. | Dời `deleteFileIfExists(currentUser.avatar)` xuống sau kiểm tra `updated`, dọn `file.path` khi không tìm thấy user, và gọi `sessionRepository.deleteAllByUserId` khi khóa/xóa tài khoản. |
| R8 | Minor | `be_didongviet_nestjs/src/main.ts:40-50`, `app.module.ts:25-30`, `auth.controller.ts:87-103` | CORS callback (`main.ts:47`) ném `Error` nên bị `AllExceptionsFilter` biến thành `500` thay vì `403`; chưa cấu hình `trust proxy` cho Express khi chạy sau Nginx/Next.js BFF (có thể khiến `ThrottlerGuard` giới hạn nhầm theo IP proxy); `POST /auth/refresh` chưa có `@Throttle` riêng. | Trả `ForbiddenException` khi origin không hợp lệ, cân nhắc cấu hình `trust proxy` theo env, và gắn `@Throttle` phù hợp cho `refresh`. |
| R9 | Minor | `.agents/docs/CODEBASE_ATLAS.md:11-13`, `DATABASE_DICTIONARY.md:13-15`, `SRS_SDD.md:25` | `CODEBASE_ATLAS.md:12-13` xóa nhầm nhãn `*(stub)*` của Express `account.service.js`/`studentprofile.service.js` (hiện vẫn là stub 6 dòng) và chỉ ghi wildcard `be_didongviet_nestjs/src/modules/auth-user/*` thay vì tên Controller/Service/Repository/Schema cụ thể; `SRS_SDD.md:25` ghi `CLIENT_ORIGINS` khác với `CORS_ORIGINS` thực tế; `srs_sdd/srs_sdd_be.md` chưa cập nhật trạng thái Plan 2. | Cập nhật đúng đường dẫn/symbol NestJS vào `CODEBASE_ATLAS.md` & `DATABASE_DICTIONARY.md`, giữ `*(stub)*` cho Express, đồng bộ tên biến env ở `SRS_SDD.md` và cập nhật tiến độ ở `srs_sdd/srs_sdd_be.md`. |

## 4. Kết quả Verification

Chạy trực tiếp trong `be_didongviet_nestjs/` tại commit `578d2f6`:

| Lệnh | Kết quả | Khớp với báo cáo Executor? |
| :--- | :--- | :--- |
| `pnpm lint` | Pass (exit 0) | Khớp |
| `pnpm typecheck` | Pass (exit 0) | Khớp |
| `$env:TZ='UTC'; pnpm test` | Pass — 7 suites, 33/33 tests (15.221s) | Khớp |
| `pnpm build` | Pass (exit 0, `nest build`) | Khớp |

## 5. Kiểm tra Tài liệu

- `CHANGELOG.md`, `SRS_SDD.md` (Document History), `CODEBASE_ATLAS.md`, `DATABASE_DICTIONARY.md` đã được cập nhật trong `578d2f6`.
- Cần tinh chỉnh các điểm lệch nhỏ đã nêu ở **R9** để giữ chuẩn tham chiếu chính xác trước khi chuyển sang Plan 3.

## 6. Open Questions

1. **Khóa tài khoản bởi Admin vs tự xóa 60 ngày (`auth.service.ts:136-141` vs `account.service.ts:225-247`):** Hiện cả hai luồng đều dùng chung cờ `isDeleted`, nên tài khoản bị Admin khóa bằng `toggleSoftDeleteByAdmin` vẫn có thể tự mở lại bằng cách đăng nhập (`login`/`googleLogin`) tương tự code Express cũ. Cần xác nhận giữ nguyên hành vi này hay tách trường khóa riêng (vd. `isBanned`/`lockedByAdmin`) ở Plan sau.
2. **Hồ sơ `orderHistory` trong `GET /accounts/profile` (`account.service.ts:44-53`):** Express cũ populate `orderHistory`, nhưng `Order` schema chưa migrate trong Plan 2 nên NestJS hiện chưa populate. Cần ghi nhớ nối lại khi hoàn thành `OrderModule` ở Plan 4.
3. **Boot thực tế với MongoDB:** Quá trình review chỉ chạy build & unit test (mock repository), chưa boot HTTP server kết nối MongoDB thật để verify runtime `GET /api/v1/health` và các route qua Supertest.

## 7. Verdict & Bước tiếp theo

- **Verdict:** **Request changes** (còn 5 phát hiện Major: R1–R5).
- **Bước tiếp theo:** Chạy `/act` sửa dứt điểm các finding **R1–R5** (và cân nhắc xử lý luôn R6–R9), chạy lại bộ verify (`pnpm lint`, `pnpm typecheck`, `TZ=UTC pnpm test`, `pnpm build`) rồi `/review plan2` vòng 2 trước khi sang Plan 3.
