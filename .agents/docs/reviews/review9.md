# Review 9: White-Label Đa Ngành Hàng (Hướng A) — Backend `be_didongviet_nestjs` & Admin `fe_didongviet_admin`

> Plan: .agents/docs/plans/plan9.md | Reviewed: 2026-12-08 | Base: 1a3cb2e (dev) | Verdict: Request changes

## 1. Tóm tắt
- Tổng thể triển khai Plan 9 trên `be_didongviet_nestjs` và `fe_didongviet_admin` bám sát kiến trúc phân tầng (Controller $\rightarrow$ Service $\rightarrow$ Repository), tương thích ngược tốt với schema cũ (`color`/`ram`/`rom`/`imei`), giữ 0 `any`, mọi file chỉnh sửa/tạo mới $\le 281$ dòng và toàn bộ kiểm chứng `lint`, `typecheck`, `test`, `build` trên cả 2 app đều pass.
- Tuy nhiên, còn **3 vấn đề mức Major** và **4 vấn đề mức Minor**: (1) lỗi đồng bộ `attributes` bị giữ giá trị cũ (stale) khi sửa sản phẩm thuộc danh mục chưa cấu hình `variantAttributes`, (2) `OrderPricingService` thiếu unit test cho rule phí ship đọc từ `StoreSettings` và dùng so sánh `>` thay vì `>=` ở ngưỡng miễn phí ship, và (3) phạm vi chuẩn hóa nhãn nhóm thành viên trên `Voucher` trong `plan9.md` chưa được thực hiện trong commit `1a3cb2e`.

## 2. Đối chiếu với Plan

| Task | Trạng thái | Ghi chú |
| :--- | :--- | :--- |
| T1 (BE: `settings/**`, `email.service.ts`) | Đạt | `StoreSettingSchema`, `SettingsController`, `SettingsService`, `EmailService` đọc branding & sanitize HTML/header; `settings.service.spec.ts` & `email.service.spec.ts` pass. |
| T2 (BE: `category/**`, `product/**`) | Đạt | Đầy đủ `variantAttributes`, `specTemplates`, `iconName`, `seoTitle`, `seoContent`, `faqs[]`, `variants[].attributes`, `specs[]`, `GET /products/brands`; `category.service.spec.ts` & `product.admin.service.spec.ts` pass. |
| T3 (BE: `order/**`, `cart/**`, `home-section/**`) | Thiếu | `HomeSectionModule` & `selectedAttributes` đạt; tuy nhiên thiếu test cho `OrderPricingService` đọc `StoreSettings` shipping rule, `serialNumbers` mới dừng ở `order.schema.ts`, và phần chuẩn hóa nhãn nhóm thành viên trên `voucher/**` (nêu ở Overview `plan9.md:15`) chưa có trong diff. |
| T4 (BE: `migrate-generic-data.ts`) | Đạt | Script idempotent + `[Spec-locked Test]` trong `migrate-generic-data.spec.ts` pass. |
| T5 (Admin: `settings/**`, `components/layout/**`) | Đạt | `SettingsPage` 2 tab, upload logo/favicon, inject `--primary` & branding, ẩn menu theo feature flags; `settings.spec.tsx` pass. |
| T6 (Admin: `home-sections/**`, `router.tsx`) | Đạt | Trang `/home-sections` CRUD + reorder; các file $\le 233$ dòng, 0 `any`. |
| T7 (Admin: `categories/**`, `products/**`) | Thiếu | `CategoryFormFields`, `ProductVariantsManagerComponent`, `ProductSpecsEditorComponent` pass test, nhưng còn bug stale `attributes` khi sửa biến thể ở danh mục không có `variantAttributes` (R1). |
| T8 (Verify & Docs Sync) | Đạt | Full verify pass trên `be_didongviet_nestjs` và `fe_didongviet_admin`; 4 file docs đã được đồng bộ. |

- **File ngoài phạm vi / Deviations:** Không có file ngoài phạm vi `be_didongviet_nestjs`, `fe_didongviet_admin` và `.agents/docs/`. Trong `plan9.md:15` có liệt kê sửa `be_didongviet_nestjs/src/modules/sales/voucher/**` ("chuẩn hóa nhãn nhóm thành viên chung trên `Voucher`") nhưng commit `1a3cb2e` không có thay đổi nào trong `voucher/`.

## 3. Phát hiện

| ID | Mức độ | Vị trí (path:line) | Vấn đề | Hướng xử lý |
| :--- | :--- | :--- | :--- | :--- |
| R1 | Major | `be_didongviet_nestjs/src/modules/catalog/product/helpers/product-formatter.helper.ts:9-18`, `fe_didongviet_admin/src/features/products/hooks/useProductForm.ts:54-58`, `fe_didongviet_admin/src/features/products/components/ProductVariantRowComponent.tsx:106-144` | Khi sửa sản phẩm thuộc Category chưa cấu hình `variantAttributes` (`hasDynamicAttributes === false`), `mapProductToFormValues` khởi tạo sẵn `attributes` từ `color/ram/rom`. Khi admin sửa input `color`/`ram`/`rom` fallback, `attributes` không được cập nhật theo. Lên BE, `normalizeVariantInput` chỉ gán `attributes['Màu sắc']`/`attributes['RAM']`/`attributes['ROM']` khi các key này đang rỗng (`!attributes['RAM']`), khiến `attributes` cũ bị giữ lại và `formatProductWithInventories` ưu tiên trả về giá trị cũ. | Khi `!hasDynamicAttributes`, đồng bộ lại `attributes` từ `color`/`ram`/`rom` trước khi submit ở `useProductForm.ts` (hoặc đồng bộ `attributes` trong `ProductVariantRowComponent.tsx` khi `color`/`ram`/`rom` thay đổi); ở `normalizeVariantInput` cân nhắc cập nhật `attributes` nếu có truyền `v.color`/`v.ram`/`v.rom` khác rỗng và không đi kèm cặp key động mới. |
| R2 | Major | `be_didongviet_nestjs/src/modules/sales/order/order-pricing.service.ts:173-186`, `be_didongviet_nestjs/src/modules/sales/order/order-security.spec.ts:140-144` | `order-security.spec.ts` khởi tạo `OrderPricingService` không truyền `settingsService`, nên chưa có unit test nào kiểm chứng nhánh đọc `freeShippingThreshold` và `defaultShippingFee` từ `StoreSettings` (kể cả case `freeShippingThreshold === 0`). Đồng thời dòng 186 dùng `itemsPrice > freeShippingThreshold`, làm đơn hàng có `itemsPrice === freeShippingThreshold` (đúng ngưỡng) vẫn bị tính phí vận chuyển. | Bổ sung unit test trong `order-security.spec.ts` với mock `settingsService` kiểm tra `itemsPrice < threshold`, `itemsPrice >= threshold` và `threshold === 0`; sửa điều kiện tại `order-pricing.service.ts:186` thành `itemsPrice >= freeShippingThreshold` nếu nghiệp vụ miễn phí áp dụng "từ ngưỡng trở lên". |
| R3 | Major | `.agents/docs/plans/plan9.md:15,53`, `be_didongviet_nestjs/src/modules/sales/order/schemas/order.schema.ts:35`, `be_didongviet_nestjs/src/modules/sales/voucher/voucher-calculator.service.ts:57`, `fe_didongviet_admin/src/features/vouchers/components/VoucherFormFieldsComponent.tsx:130` | Commit `1a3cb2e` chưa thực hiện phần "chuẩn hóa nhãn nhóm thành viên chung trên `Voucher`" như mô tả ở `plan9.md:15` (vẫn dùng nhãn cứng `"Chỉ dành cho HSSV"`, `"Chỉ HSSV đã duyệt thẻ"`, `"Dành riêng cho HSSV"`). Ngoài ra `serialNumbers` ở T3 mới chỉ thêm vào `order.schema.ts:35`, chưa có DTO/service hoặc UI Admin đi kèm. | Chuẩn hóa các nhãn hiển thị nhóm thành viên trên module `Voucher` (BE message + Admin UI) cho đồng bộ với `OperationsSettingsTab.tsx:37`, hoặc cập nhật lại scope trong `plan9.md` nếu chuyển phần này cùng luồng `serialNumbers` sang Plan tiếp theo. |
| R4 | Minor | `fe_didongviet_admin/src/features/categories/modals/CategoryFormFields.tsx:70-77`, `be_didongviet_nestjs/src/modules/catalog/category/schemas/category.schema.ts` | Admin form `CategoryFormFields` có input `description` và `CreateCategoryModal`/`EditCategoryModal` gửi trường `description`, nhưng `Category` schema & DTOs ở BE không có trường `description` nên dữ liệu nhập vào không được lưu. | Bổ sung `description?: string` vào `Category` schema & DTOs ở BE nếu cần lưu, hoặc bỏ input thừa này trên Admin nếu đã dùng `seoContent`. |
| R5 | Minor | `fe_didongviet_admin/src/features/products/components/ProductSpecsEditorComponent.tsx:22-28`, `fe_didongviet_admin/src/features/products/product-dynamic.spec.tsx:69` | `useEffect` chỉ nạp `specTemplates` khi `current.length === 0`. Khi người dùng đổi qua lại giữa 2 Category có `specTemplates` trên form thật (chưa nhập giá trị nào ở các dòng spec cũ), danh sách spec mẫu không tự đổi theo Category mới (test pass nhờ tự gọi `form.setValue('specs', [])`). | Trong `ProductSpecsEditorComponent.tsx`, cho phép `replace(...)` khi `current.length === 0 || current.every((item) => !item.value.trim())`. |
| R6 | Minor | `be_didongviet_nestjs/src/modules/settings/dto/store-setting.dto.ts:28-37`, `fe_didongviet_admin/src/features/settings/settings.schema.ts:6-7` | `logoUrl` và `faviconUrl` chỉ giới hạn `@IsString()` / `@MaxLength(500)` mà chưa chặn scheme không an toàn (VD: `javascript:` hoặc `data:text/html`). | Bổ sung validate prefix hợp lệ (`''`, `http://`, `https://`, `/uploads/`) ở BE DTO và FE Zod schema. |
| R7 | Minor | `be_didongviet_nestjs/src/modules/catalog/product/dto/create-product.dto.ts:56-58` | `ProductVariantInputDto.attributes` chỉ dùng `@IsObject()`, chưa kiểm tra từng value trong object là kiểu chuỗi phẳng. | Thêm validator hoặc bước ép kiểu phẳng `Record<string, string>` trong `normalizeVariantInput` để chặn nested object từ API request trực tiếp. |

## 4. Kết quả Verification

| Lệnh | Kết quả | Khớp với báo cáo Executor? |
| :--- | :--- | :--- |
| `be_didongviet_nestjs`: `pnpm lint && pnpm typecheck && pnpm test && pnpm build` | Pass (`eslint`, `tsc --noEmit`, Jest `37/37` suites, `192/192` tests, `nest build`) | Khớp (`plan9.md:79`) |
| `fe_didongviet_admin`: `pnpm lint && pnpm typecheck && pnpm test && pnpm build` | Pass (`eslint --max-warnings 0`, `tsc --noEmit`, Vitest `13/13` files, `43/43` tests, `vite build`) | Khớp (`plan9.md:79`) |
| Kiểm tra tĩnh (`wc -l`, scan `any`/`@ts-ignore`/`console.log`/`parseFloat`) | Pass: file dài nhất `281` dòng (`product.admin.service.spec.ts`), `0` `any`/`@ts-ignore`/`parseFloat` mới; 1 `console.log` trong CLI script `migrate-generic-data.ts:207`. | Khớp |

## 5. Kiểm tra Tài liệu
- `.agents/docs/DATABASE_DICTIONARY.md`: Đã cập nhật collection `homesections`, `storesettings`, và các field mới của `categories`, `products`, `carts`, `orders`.
- `.agents/docs/CODEBASE_ATLAS.md`: Đã cập nhật module/route `/api/v1/home-sections`, `/api/v1/settings` và 2 trang Admin `/home-sections`, `/settings`.
- `.agents/docs/SRS_SDD.md` & `.agents/docs/CHANGELOG.md`: Đã ghi nhận lịch sử Plan 9 ngày `2026-12-08`. Lưu ý phần mô tả `serialNumbers` trong `CHANGELOG.md` đang chỉ có ở mức schema DB.

## 6. Open Questions
- `StoreSettings` có trường `defaultBranchId` ở schema/DTO nhưng trang `SettingsPage` (`OperationsSettingsTab.tsx`) chưa có UI chọn chi nhánh mặc định khi tắt `multiBranchEnabled` — cần xác nhận đây là chủ đích để cấu hình ở Plan 10 hay cần bổ sung trong Admin.
- `SettingsService` cache `cachedSettings` trên RAM process (`settings.service.ts:49`); nếu triển khai nhiều instance BE cần có cơ chế invalidate liên process (hoặc TTL ngắn).

## 7. Verdict & Bước tiếp theo
- **Verdict:** **Request changes** (còn 3 finding Major: R1, R2, R3).
- **Bước tiếp theo:** Dùng `/fix` (hoặc `/act`) để xử lý các finding R1–R3 (và cân nhắc xử lý luôn R4–R7), sau đó chạy lại verify và cập nhật Round 2 vào `.agents/docs/reviews/review9.md`.
