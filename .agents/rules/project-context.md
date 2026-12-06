---
trigger: model_decision
description: Bối cảnh nghiệp vụ, kiến trúc tổng thể, danh sách app và các bất biến hệ thống của dự án (chỉ nạp khi cần hiểu domain hoặc onboarding).
---

# Project Context (Template — Cập nhật bởi `/init-project` hoặc `/srs-sdd`)

> File này lưu ngữ cảnh nghiệp vụ và kiến trúc đặc thù của dự án để giảm việc quét lại repo ở mỗi phiên mới.

## 1. Mục tiêu sản phẩm & Domain cốt lõi

- **Tên dự án:** `<Điền tên dự án>`
- **Bài toán & Đối tượng người dùng:** `<Mô tả ngắn 2–3 câu>`

## 2. Cấu trúc ứng dụng & Môi trường

| Ứng dụng / Service | Thư mục | Stack | Port dev | Ghi chú |
| :--- | :--- | :--- | :--- | :--- |
| `<app-name>` | `./` | `<framework>` | `<port>` | `<mô tả ngắn>` |

## 3. Bất biến hệ thống & Quy tắc nghiệp vụ trọng yếu

1. `<Ví dụ: Múi giờ chuẩn Asia/Ho_Chi_Minh; tiền tệ dùng kiểu Decimal không dùng float; RBAC phân tách vai trò...>`
2. `<Quy ước Response Contract, Cache/Queue, hoặc ràng buộc domain không được vi phạm>`

## 4. Bản đồ tài liệu sống

- Tổng quan kiến trúc & đặc tả: [.agents/docs/SRS_SDD.md](.agents/docs/SRS_SDD.md)
- Từ điển dữ liệu: [.agents/docs/DATABASE_DICTIONARY.md](.agents/docs/DATABASE_DICTIONARY.md)
- Bản đồ định vị mã nguồn: [.agents/docs/CODEBASE_ATLAS.md](.agents/docs/CODEBASE_ATLAS.md)
- Nhật ký thay đổi: [.agents/docs/CHANGELOG.md](.agents/docs/CHANGELOG.md)
