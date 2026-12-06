# Review 3: Chuyển Đổi `Catalog`, `CMS` & `Fulfillment` Sang `be_didongviet_nestjs`

> Plan: .agents/docs/plans/plan3.md | Reviewed: 2026-12-06 | Base: `605c96b` (nhánh `dev`) | Verdict: Request changes

## 1. Tóm tắt

- Commit `605c96b` đã migrate đầy đủ 10 module (`Category`, `Product`, `FlashSale`, `Banner`, `Blog`, `Contact`, `Review`, `Branch`, `GHN`, `Inventory` + `StockReceipt`) và `RevalidateService` sang `be_didongviet_nestjs/` theo kiến trúc `Controller -> Service -> BaseRepository`, không sửa code ngoài phạm vi tại `be_didongviet_expressjs/` hay `fe_didongviet_nextjs/`.
- Toàn bộ file mã nguồn thực thi (`.ts` không tính `.spec.ts`) đều `< 280` dòng (lớn nhất là `product-admin.service.ts` 265 dòng), 0 `any`, 0 `@InjectModel` ngoài `*.repository.ts`, 0 `console.log`/`TODO`/`parseFloat`. Toàn bộ kiểm chứng (`pnpm lint`, `pnpm typecheck`, `pnpm test` 23 suites / 124 tests, `TZ=UTC` cho `flash-sale.service.spec.ts`, `pnpm build`) đều pass.
- Tuy nhiên còn **5 phát hiện mức Major** (lỗi nén video `.mp4` ghi đè chính nó + lệch whitelist magic bytes ở Review, lỗi ghép `variant` theo index & cập nhật kho ngoài transaction ở `ProductAdminService.updateProduct`, lỗ hổng `?showAll=true` lộ bài nháp ở `GET /blogs`, thiếu unit test cho `ProductImageService`/nhánh update, và lệch tên file/schema trong bộ tài liệu docs) cùng **2 phát hiện mức Minor**, cần xử lý trước khi chốt Approve.

## 2. Đối chiếu với Plan

| Task | Trạng thái | Ghi chú |
| :--- | :--- | :--- |
| T1: `RevalidateService` & `CommonModule` | Đạt | `revalidate.service.ts` (62 dòng) dùng `AbortSignal.timeout(3000)`, non-blocking warning khi Next.js offline; `revalidate.service.spec.ts` pass. |
| T2: `Catalog / Category` | Đạt | Đủ `CategorySchema`, `CategoryRepository`, `CategoryService` (191 dòng), `CategoryController`, `CategoryAdminController`, tự tính `ancestors` & cập nhật đệ quy danh mục con; `category.service.spec.ts` pass. |
| T3: `Catalog / Product` | Thiếu một phần | Tách file gọn (`< 266` dòng), bọc transaction tạo `Product` + `Inventory`, có 4 endpoint quản lý ảnh, escape regex & cap `limit <= 100`. Còn lỗi ghép variant theo `idx` & sync kho ngoài transaction tại `updateProduct` (R2) và thiếu test cho `ProductImageService`/`updateProduct` (R4). |
| T4: `Catalog / FlashSale` | Đạt | Dùng `vn-date.helper.ts` (`getVnNow`, `getVnHour`, `getVnDayRange`); spec-locked test pass dưới `TZ=UTC`. |
| T5: `CMS / Banner` & `Blog` | Thiếu nhẹ | `POST /banners/upload` (`@Roles('admin')`, magic bytes, 5MB) + 5 file mẫu tại `uploads/banners/` đạt spec-locked test từ chối `.svg`/`.html`/giả MIME. `Blog` còn lỗ hổng `GET /blogs?showAll=true` công khai lộ bài nháp (R3). |
| T6: `CMS / Contact` & `Review` | Thiếu một phần | `Contact` kiểm tra ownership đúng ở `soft-delete`; `Review` kiểm tra `order.user === currentUser._id`, trạng thái `Đã giao`, hạn 30 ngày và tính lại `ratingsCount`/`ratingsAverage`. Còn lỗi `processReviewVideo` với `.mp4` và lệch whitelist magic bytes (R1). |
| T7: `Fulfillment / Branch` & `GHN` | Đạt | `Branch` có `2dsphere` index, `ParseObjectIdPipe`, chặn xóa khi còn tồn kho (`ConflictException`); `GHN` có DTOs, timeout 5s và fallback phí ship. |
| T8: `Fulfillment / Inventory` | Đạt | Khóa toàn bộ `InventoryController` bằng `JwtAuthGuard` + `RolesGuard` (`ADMIN`, `STAFF`); dùng MongoDB Aggregation (`$lookup`, `$facet`) phân trang và transaction cho `createStockReceipt`/`cancelStockReceipt`; spec-locked test pass. |
| T9: `AppModule`, Verify & Docs | Thiếu đồng bộ docs | `AppModule` wiring đủ, mọi lệnh verify pass; nhưng `CODEBASE_ATLAS.md`, `DATABASE_DICTIONARY.md` và `srs_sdd_be.md` chưa khớp tên file/schema thực tế (R5). |

- **File ngoài phạm vi / Deviations:** Trong `be_didongviet_nestjs/`, ngoài các file liệt kê ở bảng Plan 3 còn thêm `src/common/utils/discount.helper.ts`, `src/modules/catalog/product/product-image.service.ts` và cập nhật `src/config/env.validation.ts`, `.env.example` — đều hợp lý để giữ file `< 280` dòng và validate env. Không có thay đổi ngoài phạm vi ở `be_didongviet_expressjs/`, `fe_didongviet_nextjs/` hoặc `fe_didongviet_admin/`.

## 3. Phát hiện

| ID | Mức độ | Vị trí (`path:line`) | Vấn đề | Hướng xử lý |
| :--- | :--- | :--- | :--- | :--- |
| R1 | Major | `be_didongviet_nestjs/src/modules/cms/review/review-media.util.ts:71-83`, `review-upload.config.ts:7-11`, `be_didongviet_nestjs/src/common/utils/media.service.ts:45-56,149-170` | Khi upload video `.mp4`, `outputFilename` trùng `videoFile.filename` (`outputPath === videoFile.path`), khiến `MediaService.compressVideo` gọi FFmpeg đọc và ghi đè lên cùng một file (gây lỗi/hỏng file, nhánh fallback `copyFile` cũng tự chép lên chính nó). Ngoài ra `review-upload.config.ts` cho phép `.webm`, `.mkv`, `.avi`, `.heic` nhưng `MediaService.validateMagicBytes` chỉ nhận `ftyp` cho video và `jpeg/png/webp/avif` cho ảnh (từ chối `.webm`/`.mkv`/`.avi`/`.heic`). | Trong `processReviewVideo` (và `processReviewImages`), luôn ghi output ra file tạm khác tên (vd. `${file.path}.tmp.mp4`) rồi mới đổi tên/xóa file gốc sau khi nén xong; đồng bộ danh sách extension/MIME giữa `review-upload.config.ts` và `MediaService.validateMagicBytes`. |
| R2 | Major | `be_didongviet_nestjs/src/modules/catalog/product/product-admin.service.ts:166-212` | `updateProduct` ghép `oldVariant` theo vị trí mảng `oldProduct.variants[idx]` (`:169`) thay vì đối chiếu theo `sku`. Nếu admin xóa một variant ở đầu/giữa hoặc đổi thứ tự mảng, logic này có thể xóa nhầm `variantImage` hoặc kế thừa nhầm ảnh của variant khác. Đồng thời `updateOne` (`:187`), `upsertInventoryStock` (`:202`) và `deleteInventoriesByProduct` (`:211`) chạy ngoài transaction, dễ lệch `Product` và `Inventory` nếu có lỗi giữa chừng. | Đối chiếu `oldVariant` theo `sku` trước khi fallback, bọc toàn bộ cập nhật `Product` + đồng bộ `Inventory` vào `session.withTransaction(...)`, và chỉ xóa ảnh cũ sau khi transaction commit thành công. |
| R3 | Major | `be_didongviet_nestjs/src/modules/cms/blog/blog.controller.ts:33-36`, `be_didongviet_nestjs/src/modules/cms/blog/blog.service.ts:36-40` | Endpoint công khai `GET /api/v1/blogs` không có guard nhưng cho phép client truyền `?showAll=true` để bỏ điều kiện `status = PUBLISHED`, làm lộ toàn bộ bài viết `Lưu nháp` ra ngoài. Ngoài ra `getAllBlogs` và `getBlogBySlug` chưa lọc `isActive: true` cho người dùng công khai. | Gắn `OptionalJwtGuard` cho `GET /blogs` và chỉ cho phép `showAll === 'true'` khi `currentUser` có role `ADMIN` hoặc `STAFF` (hoặc tách route admin riêng), đồng thời lọc `isActive: true` ở luồng công khai. |
| R4 | Major | `be_didongviet_nestjs/src/modules/catalog/product/product-image.service.ts`, `product-admin.service.ts`, `product-public.service.ts`, `be_didongviet_nestjs/src/modules/fulfillment/inventory/inventory-query.service.ts` | Chưa có unit test cho toàn bộ `ProductImageService` (4 endpoint mới `reorder`, `thumbnail`, `updateImage`, `deleteImage`), `ProductAdminService.updateProduct`/`toggleActive`, `ProductPublicService.getProductsByCategory`/`getRelatedProducts`, và `InventoryQueryService.getProductsByBranch`/`updateProductStock`/`updateLowStockThreshold`. | Bổ sung unit test phủ các service/phương thức còn thiếu (đặc biệt `ProductImageService` và `ProductAdminService.updateProduct` sau khi sửa R2). |
| R5 | Major | `.agents/docs/CODEBASE_ATLAS.md:14-31`, `.agents/docs/DATABASE_DICTIONARY.md:16-28`, `.agents/docs/srs_sdd/srs_sdd_be.md:3` | Tài liệu chưa đồng bộ chính xác với code Plan 3: `CODEBASE_ATLAS.md` liệt kê các file không tồn tại (`branch.admin.controller.ts`, `banner.admin.controller.ts`, `blog.admin.controller.ts`, `contact.admin.controller.ts`, `review.admin.controller.ts`, `inventory.admin.controller.ts`, `inventory.admin.service.ts`, `product.service.ts`) thay vì tên thực tế (`inventory.controller.ts`, `inventory-query.service.ts`, `inventory-receipt.service.ts`, `product-public.service.ts`, `product-admin.service.ts`, `product-image.service.ts`); `DATABASE_DICTIONARY.md` chưa thêm đường dẫn 10 schema NestJS mới; `srs_sdd_be.md:3` vẫn ghi trạng thái cũ (`hoàn tất cốt lõi auth-user`). | Cập nhật chính xác tên Controller/Service/Schema thực tế trong `CODEBASE_ATLAS.md`, `DATABASE_DICTIONARY.md` và cập nhật trạng thái Plan 3 ở `srs_sdd_be.md`. |
| R6 | Minor | `be_didongviet_nestjs/src/modules/catalog/category/category.service.ts:56-65`, `be_didongviet_nestjs/src/modules/fulfillment/inventory/inventory-query.service.ts:165-192`, `inventory-receipt.service.ts:46-72`, `stock-receipt.repository.ts:16-33` | `CategoryService.resolveAncestors` trả `[]` âm thầm nếu `parentCategory` không tồn tại trong DB (lưu dangling ObjectId); `updateProductStock` và `createStockReceipt` chưa kiểm tra `branchId` có tồn tại trong collection `branches`; `generateReceiptNumber` dùng `new Date().getFullYear()` (chưa theo giờ VN) và có thể va chạm `11000` nếu 2 request tạo phiếu nhập kho đồng thời. | Kiểm tra tồn tại `parentCategory` (ném `NotFoundException`/`BadRequestException`) và `branchId`; dùng helper giờ VN cho năm của `receiptNumber` và cân nhắc atomic counter hoặc retry khi gặp `11000`. |
| R7 | Minor | `be_didongviet_nestjs/src/config/env.validation.ts`, `be_didongviet_nestjs/.env.example`, `be_didongviet_nestjs/src/modules/fulfillment/inventory/inventory.service.spec.ts` | `BASE_URL` được đọc qua `ConfigService` ở `ProductPublicService`, `ProductAdminService`, `InventoryQueryService` nhưng chưa khai báo trong `EnvironmentVariables` và `.env.example`; file test `inventory.service.spec.ts` dài 392 dòng (`> 300` dòng). | Bổ sung `BASE_URL` optional vào `env.validation.ts` và `.env.example`; cân nhắc tách `inventory.service.spec.ts` thành `inventory-query.service.spec.ts` và `inventory-receipt.service.spec.ts`. |

## 4. Kết quả Verification

Chạy trực tiếp trong `be_didongviet_nestjs/` tại commit `605c96b`:

| Lệnh | Kết quả | Khớp với báo cáo Executor? |
| :--- | :--- | :--- |
| `pnpm lint` | Pass (exit 0) | Khớp |
| `pnpm typecheck` | Pass (exit 0) | Khớp |
| `pnpm test` | Pass — 23 suites, 124/124 tests (22.604s) | Khớp |
| `TZ=UTC pnpm test src/modules/catalog/flash-sale/flash-sale.service.spec.ts` | Pass — 1 suite, 3/3 tests (4.586s) | Khớp |
| `pnpm build` | Pass (exit 0, `nest build`) | Khớp |

## 5. Kiểm tra Tài liệu

- `CHANGELOG.md` và `SRS_SDD.md` (Document History) đã được cập nhật cho Plan 3 trong commit `605c96b`.
- `CODEBASE_ATLAS.md`, `DATABASE_DICTIONARY.md` và `srs_sdd/srs_sdd_be.md` bị lệch so với mã nguồn thực tế — đã ghi nhận tại **R5**.

## 6. Open Questions

1. **Public Product `isActive` filter (`product-public.service.ts:37,78`):** Hiện `getAllProducts` và `getProductsByCategory` không lọc `isActive: true` (giữ nguyên hành vi từ Express `product.controller.js:19,85`) vì trang Admin cũ cũng gọi `GET /products`. Khi `fe_didongviet_admin` chuyển sang endpoint quản trị riêng (hoặc thêm query param `includeInactive`), cần xác nhận có khóa `isActive: true` mặc định cho public storefront hay không.
2. **Định dạng `limit=200` từ Storefront Chatbot (`fe_didongviet_nextjs/src/app/api/chatbot/route.ts:19`):** Storefront hiện đang gọi `GET /products?limit=200&isActive=true`, trong khi Plan 3 chuẩn hóa `@Max(100)` trên `ProductListQueryDto` (sẽ trả `400`). Cần lưu ý đồng bộ ở phía Storefront khi cắt chuyển traffic sang `be_didongviet_nestjs`.
3. **Runtime HTTP/MongoDB integration:** Quá trình review chỉ chạy build & unit test (mock repository/model), chưa boot HTTP server với MongoDB Replica Set thật để kiểm tra end-to-end transaction và multipart upload qua HTTP.

## 7. Verdict & Bước tiếp theo

- **Verdict:** **Request changes** (còn 5 phát hiện Major: R1–R5).
- **Bước tiếp theo:** Chạy `/act` xử lý dứt điểm **R1–R5** (và cân nhắc **R6–R7**), chạy lại đầy đủ bộ verify (`pnpm lint`, `pnpm typecheck`, `pnpm test`, `TZ=UTC pnpm test ...`, `pnpm build`), sau đó chạy `/review plan3` Round 2 để chốt **Approve**.
