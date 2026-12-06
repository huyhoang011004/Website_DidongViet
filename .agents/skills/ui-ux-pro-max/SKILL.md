---
name: ui-ux-pro-max
description: >
  UI/UX design intelligence và Design System Generator cho dự án mới: sinh bảng màu, typography, layout theo ngành hàng qua script Python + quy chuẩn thẩm mỹ hiện đại, tiếng Việt, Mobile-First và chống AI-slop.
---

# UI/UX Pro Max - Design Intelligence & Generator

Skill này giúp chọn hệ thống thiết kế (Design System) phù hợp nhất ngay từ đầu dự án mới và đảm bảo chất lượng giao diện đạt chuẩn hiện đại, sắc nét, không bị "AI-slop".

---

## 1. Sinh Design System Tự Động Khi Khởi Tạo UI (Khuyên dùng cho dự án mới)

Thư mục `scripts/` + `data/` đi kèm công cụ tìm kiếm BM25 ngoại tuyến (chạy thuần Python 3 chuẩn, không tốn token đọc CSV). Khi khởi tạo dự án mới hoặc thiết kế module/landing page mới, chạy lệnh:

```bash
python .agents/skills/ui-ux-pro-max/scripts/search.py "<loại sản phẩm / phong cách>" --design-system -p "<Tên Dự Án>"
```

Tìm theo domain hoặc stack cụ thể nếu cần đào sâu:
- `--domain <style|color|typography|landing|product|ux|chart|prompt>`
- `--stack <html-tailwind|react|nextjs|shadcn|vue|nuxtjs|svelte|flutter|react-native|swiftui>`
- Ví dụ:
  - `python .agents/skills/ui-ux-pro-max/scripts/search.py "SaaS analytics dashboard clean" --design-system -p "MyApp"`
  - `python .agents/skills/ui-ux-pro-max/scripts/search.py "form validation accessible" --stack shadcn -n 3`

> Sau khi chốt bảng màu & font cho dự án, ghi tóm tắt vào `.agents/rules/project-context.md` để các lượt sau tái sử dụng nhất quán mà không phải chạy lại.

---

## 2. Quy Chuẩn Typography Tiếng Việt & Tương Phản

1. **Font hỗ trợ tiếng Việt đầy đủ:** Ưu tiên `Be Vietnam Pro`, `Plus Jakarta Sans`, `Montserrat`, `Lexend`, hoặc `Playfair Display` (editorial). Tránh dùng mặc định thô nếu chưa cấu hình fallback tiếng Việt chuẩn.
2. **Thang phân cấp rõ ràng:**
   - `H1`: `text-3xl md:text-5xl font-extrabold tracking-tight`
   - `H2`: `text-2xl md:text-3xl font-bold tracking-tight`
   - `H3`: `text-lg md:text-xl font-semibold`
   - `Body`: `text-sm md:text-base leading-relaxed`
   - Số liệu/bảng/giá tiền: luôn bật `tabular-nums`.
3. **Contrast & Dark/Light Mode:** Tối thiểu `4.5:1` cho chữ thường, `3:1` cho chữ lớn. Tránh dùng nền đen tuyệt đối `#000000` (ưu tiên `slate-950`/`zinc-950`) và tránh xám quá nhạt trên nền trắng.

---

## 3. Chống AI-Slop & Thẩm Mỹ Hiện Đại

- **Tránh bố cục sáo rỗng:** Không lạm dụng grid 3 card đều tăm tắp, bỏ gradient tím/xanh sặc sỡ vô nghĩa và `box-shadow` dày cộm; ưu tiên nền sạch, hairline border `1px`, khoảng trắng thoáng và điểm nhấn thị giác có chủ đích.
- **Micro-interactions tinh tế:** Chuyển trạng thái hover/focus mượt `150–200ms`; nút bấm submit hiển thị trạng thái disabled + spinner khi gọi API.
- **3 trạng thái bắt buộc:** Luôn có `Loading` (Skeleton đúng kích thước tránh CLS), `Empty` (EmptyState + hướng dẫn/CTA), `Error` (thông báo tiếng Việt rõ + Retry).

---

## 4. Responsive, Mobile-First & Accessibility

- **Touch target (đặc biệt app mobile/PWA):** Nút, checkbox, icon action đạt tối thiểu `44x44px` (`min-h-11 min-w-11`), khoảng cách giữa các nút $\ge 8\text{px}$.
- **Chống tràn ngang & Auto-zoom iOS:** Container chính kiểm soát `overflow-x-hidden`; input trên mobile đặt tối thiểu `16px` (`text-base md:text-sm`); thanh điều hướng đáy hỗ trợ `env(safe-area-inset-bottom)`.
- **A11y & Icon:** Dùng duy nhất `lucide-react` (không dùng emoji thay icon chức năng); đủ `label`, `aria-label` cho icon button và `focus-visible` rõ nét.

---

## 5. Checklist Nghiệm Thu Trước Khi Bàn Giao

- [ ] Responsive sạch ở cả mobile hẹp (`360px–414px`) lẫn desktop (`1280px+`), không scrollbar ngang.
- [ ] Dùng CSS variables/Tailwind semantic tokens (`bg-background`, `text-primary`, `border-border`), hỗ trợ tốt Light & Dark mode.
- [ ] Toàn bộ UI copy bằng tiếng Việt tự nhiên, đúng ngữ cảnh nghiệp vụ.
- [ ] Đủ 3 trạng thái Loading / Empty / Error và kiểm tra contrast chữ đọc rõ.
