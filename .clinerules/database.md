## Database Schema Overview (MongoDB — didongviet)

### Danh sách collections (15 collections)

| # | Collection | Mô tả |
|---|-----------|-------|
| 1 | `accounts` | Người dùng (thay vì `users`) — auth, profile, phân quyền |
| 2 | `products` | Sản phẩm — variants, images, giá, khuyến mãi |
| 3 | `categories` | Danh mục sản phẩm — phân cấp cha-con qua ancestors |
| 4 | `inventories` | Tồn kho theo chi nhánh — liên kết Product qua virtual populate |
| 5 | `orders` | Đơn hàng — thanh toán, vận chuyển, trả hàng |
| 6 | `carts` | Giỏ hàng — items, voucher, tính tiền tự động |
| 7 | `vouchers` | Mã giảm giá — điều kiện, hạn sử dụng |
| 8 | `branches` | Chi nhánh cửa hàng — địa chỉ, liên hệ |
| 9 | `reviews` | Đánh giá sản phẩm — rating, nội dung |
| 10 | `blogs` | Tin tức / bài viết |
| 11 | `studentprofiles` | Hồ sơ sinh viên — xác thực ưu đãi |
| 12 | `contacts` | Liên hệ / yêu cầu hỗ trợ |
| 13 | `flashsales` | Flash sale — thời gian, sản phẩm khuyến mãi |
| 14 | `sessions` | Phiên đăng nhập |
| 15 | `stockreceipts` | Phiếu nhập kho |

### Cấu trúc chi tiết các collections chính

#### `accounts`
```
_id            ObjectId
name           String         — Họ tên (required, trim)
email          String         — Email (required, unique, lowercase)
password       String         — Mật khẩu đã hash (required, minlength 6)
avatar         String         — URL avatar (default '')
phone          String         — SĐT (unique, sparse)
googleId       String         — Google OAuth ID (unique, sparse)
address[]      Array          — Địa chỉ (embedded subdocument)
  ├ province       String     — Tỉnh/Thành phố
  ├ district       String     — Quận/Huyện
  ├ ward           String     — Phường/Xã
  ├ streetAddress  String     — Số nhà, đường
  └ isDefault      Boolean    — Mặc định (default false)
role           String         — 'user' | 'admin' | 'staff' (default 'user')
membershipLevel String         — 'Tiêu chuẩn' | 'Bạc' | 'Vàng' | 'Kim cương'
isVerified     Boolean        — Xác thực email/OTP (default false)
otpCode        String         — Mã OTP
otpExpires     Date           — Hạn OTP
isDeleted      Boolean        — Soft delete (default false)
deletedAt      Date           — TTL index: tự xóa sau 60 ngày
createdAt      Date           — Timestamp
updatedAt      Date           — Timestamp

Virtual: orderHistory → ref 'Order', localField '_id', foreignField 'user'
```

#### `products`
```
_id            ObjectId
name           String         — Tên sản phẩm (required, trim, index)
slug           String         — Slug tự động từ name (unique)
brand          String         — Thương hiệu (required)
category       ObjectId       — ref 'Category' (required)
description    String         — Mô tả HTML
condition      String         — 'Mới' | 'LikeNew' | 'Cũ' (default 'Mới')
warrantyPeriod String         — Bảo hành (default '12 tháng')
video          String         — URL video YouTube
images[]       Array
  ├ url           String      — URL ảnh (required)
  ├ isUploaded    Boolean     — Ảnh upload local?
  ├ isThumbnail   Boolean     — Ảnh thumbnail?
  └ alt           String      — Alt text
variants[]     Array
  ├ variantImage  String      — URL ảnh variant
  ├ color         String      — Màu sắc (required)
  ├ ram           String      — RAM (VD: '8GB')
  ├ rom           String      — ROM (VD: '256GB')
  ├ price         Number      — Giá gốc (required)
  ├ salePrice     Number      — Giá khuyến mãi
  └ sku           String      — Mã SKU (required, unique)
ratingsAverage Number         — Điểm TB đánh giá (default 0)
ratingsCount   Number         — Số lượng đánh giá (default 0)
discountDMember Number        — % giảm D.Member (default 1)
tradeInBonus   Number         — Trợ giá thu cũ (default 0)
isActive       Boolean        — Kích hoạt (default true)
createdAt      Date           — Timestamp
updatedAt      Date           — Timestamp

Virtual: imageUrl → URL ảnh đầu tiên
Virtual: priceRange → { min, max } từ variants
Virtual: inventories → ref 'Inventory', localField '_id', foreignField 'product'
```

#### `categories`
```
_id              ObjectId
name             String     — Tên danh mục (required, unique, trim)
slug             String     — Slug tự động (unique, index)
parentCategory   ObjectId   — ref 'Category' (default null) — danh mục cha
ancestors[]      ObjectId[] — Mảng các ObjectId ref 'Category' — tổ tiên
image            String     — URL ảnh đại diện
displayOrder     Number     — Thứ tự hiển thị (default 0)
isActive         Boolean    — Hiển thị trên menu (default true)
createdAt        Date       — Timestamp
updatedAt        Date       — Timestamp
```

#### `orders`
```
_id              ObjectId
user             ObjectId     — ref 'Account' (required)
branch           ObjectId     — ref 'Branch' (required)
orderItems[]     Array
  ├ imei[]         String[]   — IMEI sản phẩm
  ├ name           String     — Tên SP tại thời điểm mua
  ├ qty            Number     — Số lượng
  ├ image          String     — Ảnh SP
  ├ price          Number     — Giá tại thời điểm mua
  ├ product        ObjectId   — ref 'Product'
  ├ variantId      ObjectId   — ID variant
  ├ selectedColor  String     — Màu đã chọn
  ├ selectedStorage String    — Dung lượng đã chọn
  └ sku            String     — SKU
shippingAddress   Object
  ├ fullName       String     — Họ tên người nhận
  ├ phone          String     — SĐT
  ├ province       String     — Tỉnh/TP
  ├ district       String     — Quận/Huyện
  ├ ward           String     — Phường/Xã
  └ streetAddress  String     — Địa chỉ cụ thể
paymentMethod     String     — 'COD' | 'VNPAY' | 'Trả góp 0%'
paymentResult     Object
  ├ id             String
  ├ status         String
  └ update_time    String
itemsPrice        Number     — Tổng tiền hàng
discountDMember   Number     — Giảm D.Member
tradeInBonus      Number     — Trợ giá thu cũ
appliedVoucher    String     — Mã voucher đã áp
discountVoucher   Number     — Giảm từ voucher
shippingPrice     Number     — Phí ship
totalPrice        Number     — Tổng cộng
isPaid            Boolean    — Đã thanh toán
paidAt            Date
isDelivered       Boolean    — Đã giao
deliveredAt       Date
orderStatus       String     — 'Chờ xác nhận' | 'Chờ lấy hàng' | 'Đang giao' | 'Đã giao' | 'Đã hủy' | 'Trả hàng/Hoàn tiền'
returnReason      String     — Lý do trả hàng
returnImages[]    String[]   — Ảnh trả hàng
returnVideos[]    String[]   — Video trả hàng
returnCode        String     — Mã trả hàng
returnStatus      String     — 'none' | 'pending' | 'approved' | 'rejected'
isReceived        Boolean    — Khách đã nhận hàng
receivedAt        Date
createdAt         Date       — Timestamp
updatedAt         Date       — Timestamp
```

#### `carts`
```
_id              ObjectId
user             ObjectId     — ref 'Account' (required, unique)
items[]          Array
  ├ product        ObjectId   — ref 'Product' (required)
  ├ variantId      ObjectId   — ID variant (required)
  ├ quantity       Number     — Số lượng (default 1, min 1)
  ├ selectedColor  String     — Màu đã chọn
  ├ selectedStorage String    — Dung lượng đã chọn
  └ price          Number     — Giá tại thời điểm thêm (required)
totalPrice       Number       — Tổng tiền gốc (auto-calc via pre-save)
appliedVoucher   String       — Mã voucher (uppercase)
discountAmount   Number       — Tiền giảm (auto-calc)
finalPrice       Number       — Tiền sau giảm (auto-calc)
createdAt        Date         — Timestamp
updatedAt        Date         — Timestamp

Pre-save hook: tự động tính totalPrice, discountAmount, finalPrice
```

#### `inventories`
```
_id              ObjectId
product          ObjectId     — ref 'Product' (required)
branch           ObjectId     — ref 'Branch' (required)
variants[]       Array
  ├ variantId     ObjectId    — ID variant từ Product
  └ stock         Number      — Tồn kho tại chi nhánh
```

#### `reviews`
```
_id              ObjectId
product          ObjectId     — ref 'Product' (required)
user             ObjectId     — ref 'Account' (required)
rating           Number       — Điểm đánh giá (1-5)
comment          String       — Nội dung
createdAt        Date         — Timestamp
```
