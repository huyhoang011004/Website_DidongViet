from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_LINE_SPACING
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.oxml.ns import qn
import os

doc = Document()

# ========== STYLES ==========
style = doc.styles['Normal']
font = style.font
font.name = 'Times New Roman'
font.size = Pt(13)
style.paragraph_format.line_spacing = 1.5
rFonts = style.element.rPr.rFonts if style.element.rPr is not None else None
if rFonts is None:
    rPr = style.element.get_or_add_rPr()
    rFonts = rPr.get_or_add_rFonts()
rFonts.set(qn('w:eastAsia'), 'Times New Roman')

# Set font cho Heading styles
for i in range(1, 4):
    hs = doc.styles[f'Heading {i}']
    hs.font.name = 'Times New Roman'
    hs.font.color.rgb = RGBColor(0, 0, 0)
    hrPr = hs.element.get_or_add_rPr()
    hrFonts = hrPr.get_or_add_rFonts()
    hrFonts.set(qn('w:eastAsia'), 'Times New Roman')

def set_cell_font(cell, text, bold=False, size=Pt(11)):
    """Helper function to set cell text with Times New Roman font"""
    cell.text = ''
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(2)
    p.paragraph_format.space_after = Pt(2)
    run = p.add_run(text)
    run.font.name = 'Times New Roman'
    run.font.size = size
    run.bold = bold
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.get_or_add_rFonts()
    rFonts.set(qn('w:eastAsia'), 'Times New Roman')

def set_paragraph_font(paragraph, text, bold=False, size=Pt(13), font_name='Times New Roman', italic=False):
    """Helper to add run with proper font"""
    paragraph.text = ''
    run = paragraph.add_run(text)
    run.font.name = font_name
    run.font.size = size
    run.bold = bold
    run.italic = italic
    rPr = run._element.get_or_add_rPr()
    rFonts = rPr.get_or_add_rFonts()
    rFonts.set(qn('w:eastAsia'), font_name)
    return run

# ========== HEADER ==========
title = doc.add_heading('PHẦN 2: KẾ HOẠCH VÀ KỊCH BẢN CHẠY THỰC NGHIỆM', level=0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

doc.add_paragraph(
    'Tài liệu tập hợp các kịch bản thực nghiệm hệ thống (Test Cases) nhằm chứng minh tính ổn định, '
    'đúng đắn của logic nghiệp vụ chuỗi cửa hàng bán lẻ Di Động Việt cả về phía khách hàng và quản trị viên.'
)

# ========== 1. KHÁCH HÀNG ==========
doc.add_heading('1. Kịch bản Thực nghiệm phía Khách hàng (E-commerce Web App)', level=1)

doc.add_paragraph(
    'Các kịch bản dưới đây kiểm tra toàn bộ quy trình mua hàng của khách hàng: từ tìm kiếm sản phẩm, '
    'lọc theo danh mục/cấu hình, xem chi tiết, thêm vào giỏ hàng, áp dụng voucher, đến đặt hàng giao tận nơi '
    'hoặc nhận tại chi nhánh.'
)

# Table 1: Khách hàng
table1 = doc.add_table(rows=7, cols=5)
table1.style = 'Light Grid Accent 1'
table1.alignment = WD_TABLE_ALIGNMENT.CENTER

headers1 = ['STT', 'Chức năng', 'Các bước thực hiện', 'Dữ liệu đầu vào', 'Kết quả mong đợi']
for i, header in enumerate(headers1):
    cell = table1.rows[0].cells[i]
    cell.text = header
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = True
            run.font.size = Pt(11)

customer_data = [
    [
        '1',
        'Tìm kiếm & Lọc sản phẩm',
        '1. Truy cập trang chủ http://localhost:3000\n'
        '2. Gõ "iPhone 16 Pro Max" tại ô tìm kiếm\n'
        '3. Chọn bộ lọc thương hiệu Apple, sắp xếp giá tăng dần',
        'Từ khóa: "iPhone 16 Pro Max"\n'
        'Bộ lọc: brand=Apple, sort=price_asc',
        'Hệ thống hiển thị chính xác danh sách sản phẩm iPhone 16 Pro Max và iPhone 16 Pro '
        'của thương hiệu Apple, sắp xếp theo giá tăng dần. Có phân trang (currentPage, totalPages).'
    ],
    [
        '2',
        'Xem chi tiết sản phẩm & biến thể',
        '1. Nhấp vào sản phẩm "iPhone 16 Pro Max"\n'
        '2. Chọn màu "Titan Xám", dung lượng "256GB"\n'
        '3. Xem thông tin giá khuyến mãi, thông số kỹ thuật',
        'Slug: iphone-16-pro-max\n'
        'Variant: Titan Xám, 8GB/256GB',
        'Hiển thị chi tiết sản phẩm: hình ảnh, variants (5 màu/dung lượng), '
        'giá gốc 34.990.000₫, giá KM 32.990.000₫, thông tin bảo hành 12 tháng, '
        'trợ giá thu cũ 2.000.000₫, giảm D.Member 2%.'
    ],
    [
        '3',
        'Thêm vào giỏ hàng & Áp dụng voucher',
        '1. Nhấn "Thêm vào giỏ hàng"\n'
        '2. Vào giỏ hàng, nhập mã giảm giá "WELCOME10"\n'
        '3. Kiểm tra số tiền giảm và tổng tiền',
        'Variant: Titan Xám 256GB (32.990.000₫)\n'
        'Mã giảm giá: WELCOME10 (giảm 10%, tối đa 200K)',
        'Thêm vào giỏ thành công. Áp dụng mã WELCOME10: giảm 200.000₫ (10% nhưng tối đa 200K). '
        'Tổng tiền = 32.990.000 - 200.000 = 32.790.000₫.'
    ],
    [
        '4',
        'Luồng Đặt hàng hoàn chỉnh (COD)',
        '1. Vào giỏ hàng → Nhấn "Thanh toán"\n'
        '2. Điền thông tin giao hàng (Tên, SĐT, Địa chỉ)\n'
        '3. Chọn chi nhánh "Di Động Việt — Quận 1"\n'
        '4. Chọn phương thức thanh toán COD\n'
        '5. Nhấn "Đặt hàng"',
        'Thông tin KH: Nguyễn Văn A, 0912345678\n'
        'Địa chỉ: 123 Lê Văn Sỹ, Quận 3, HCM\n'
        'Chi nhánh: Di Động Việt — Quận 1\n'
        'Thanh toán: COD',
        'Tạo đơn hàng thành công (status 201). Kiểm tra:\n'
        '• Tồn kho Inventory giảm đúng số lượng tại chi nhánh Quận 1\n'
        '• Giỏ hàng xóa các item đã mua\n'
        '• Voucher WELCOME10 tăng usedCount lên 1\n'
        '• Tổng tiền = itemsPrice + shippingPrice - discount'
    ],
    [
        '5',
        'Quản lý lịch sử đơn hàng',
        '1. Đăng nhập tài khoản khách hàng\n'
        '2. Truy cập mục "Đơn hàng của tôi"\n'
        '3. Kiểm tra trạng thái đơn hàng vừa đặt',
        'Tài khoản: nguyenvana@email.com / User@123\n'
        'Đã đặt hàng thành công ở bước 4',
        'Hiển thị danh sách đơn hàng đã mua kèm trạng thái "Chờ xác nhận". '
        'Có thể xem chi tiết đơn hàng, thông tin sản phẩm, địa chỉ giao hàng.'
    ],
    [
        '6',
        'Hủy đơn hàng (khi đang Chờ xác nhận)',
        '1. Vào chi tiết đơn hàng đang "Chờ xác nhận"\n'
        '2. Nhấn "Hủy đơn hàng"\n'
        '3. Xác nhận hủy',
        'Đơn hàng đang ở trạng thái "Chờ xác nhận"',
        'Hủy thành công. Trạng thái chuyển thành "Đã hủy".\n'
        '• Tồn kho Inventory được hoàn lại đúng số lượng\n'
        '• usedCount voucher giảm 1 (nếu có áp dụng)'
    ],
]

for row_idx, row_data in enumerate(customer_data, 1):
    for col_idx, cell_text in enumerate(row_data):
        cell = table1.rows[row_idx].cells[col_idx]
        cell.text = cell_text
        for paragraph in cell.paragraphs:
            for run in paragraph.runs:
                run.font.size = Pt(11)

# ========== 2. ADMIN ==========
doc.add_heading('2. Kịch bản Thực nghiệm phía Quản lý (Admin / Staff Dashboard)', level=1)

doc.add_paragraph(
    'Các kịch bản dưới đây kiểm tra chức năng quản trị: xử lý đơn hàng theo state machine 4 bước, '
    'cập nhật tồn kho theo chi nhánh, xem dashboard thống kê và biểu đồ doanh thu.'
)

table2 = doc.add_table(rows=5, cols=5)
table2.style = 'Light Grid Accent 1'
table2.alignment = WD_TABLE_ALIGNMENT.CENTER

for i, header in enumerate(headers1):
    cell = table2.rows[0].cells[i]
    cell.text = header
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = True
            run.font.size = Pt(11)

admin_data = [
    [
        '1',
        'Admin đăng nhập & Xem danh sách đơn hàng',
        '1. Đăng nhập tài khoản Admin\n'
        '2. Vào mục "Quản lý đơn hàng"\n'
        '3. Xem danh sách tất cả đơn hàng',
        'Email: admin@didongviet.vn\n'
        'Mật khẩu: Admin@123',
        'Đăng nhập thành công. Hiển thị danh sách đơn hàng kèm thông tin:\n'
        '• Người đặt (tên, email)\n'
        '• Chi nhánh nhận hàng\n'
        '• Sản phẩm đã đặt\n'
        '• Trạng thái hiện tại\n'
        'Sắp xếp mới nhất trước.'
    ],
    [
        '2',
        'Xử lý đơn hàng theo State Machine (4 bước)',
        '1. Chọn đơn hàng đang "Chờ xác nhận"\n'
        '2. Nhấn "Xác nhận" → chuyển "Chờ lấy hàng"\n'
        '3. Nhấn "Giao hàng" → chuyển "Đang giao"\n'
        '   (Hệ thống tự động tạo vận đơn GHN)\n'
        '4. Nhấn "Đã giao" → chuyển "Đã giao"\n'
        '   (Nếu COD → tự động cập nhật đã thanh toán)',
        'Mã đơn hàng khách vừa đặt ở phần trước',
        'Trạng thái đơn hàng chuyển qua 4 bước:\n'
        '"Chờ xác nhận" → "Chờ lấy hàng" → "Đang giao" → "Đã giao"\n'
        '• Khi chuyển "Đang giao": lưu ghnOrderCode, ghnOrderId\n'
        '• Khi chuyển "Đã giao": isDelivered=true, isPaid=true (COD)\n'
        '• Nếu chuyển sai luồng → báo lỗi "Không thể chuyển trạng thái"'
    ],
    [
        '3',
        'Quản lý kho theo chi nhánh',
        '1. Vào mục "Quản lý kho hàng"\n'
        '2. Chọn sản phẩm "iPhone 16 Pro Max"\n'
        '3. Chọn chi nhánh "Di Động Việt — Quận 1"\n'
        '4. Điều chỉnh số lượng tồn kho variant Titan Xám 256GB',
        'Sản phẩm: iPhone 16 Pro Max\n'
        'Chi nhánh: Quận 1\n'
        'SKU: APL-IP16PM-TIT-08-256\n'
        'Số lượng mới: 50 máy',
        'Số lượng tồn kho cập nhật lập tức tại đúng chi nhánh Quận 1, '
        'các chi nhánh khác giữ nguyên. Khi khách hàng xem sản phẩm, '
        'số lượng tồn kho hiển thị chính xác theo từng chi nhánh.'
    ],
    [
        '4',
        'Xem Dashboard & Biểu đồ doanh thu',
        '1. Vào trang Dashboard tổng quan\n'
        '2. Xem các chỉ số: tổng doanh thu, tổng đơn hàng, tổng SP, tổng user\n'
        '3. Xem biểu đồ doanh thu theo tháng\n'
        '4. Xem danh sách sản phẩm tồn kho thấp',
        'Period: month\n'
        'Threshold tồn kho thấp: ≤ 5',
        'Dashboard hiển thị:\n'
        '• Tổng doanh thu, tổng đơn hàng, tổng sản phẩm, tổng người dùng\n'
        '• Biểu đồ doanh thu theo tháng (có startDate, endDate)\n'
        '• Danh sách sản phẩm tồn kho thấp (≤ 5) kèm tên, SKU, stock\n'
        '• Doanh thu tăng trưởng chính xác theo giá trị đơn hàng đã xử lý'
    ],
]

for row_idx, row_data in enumerate(admin_data, 1):
    for col_idx, cell_text in enumerate(row_data):
        cell = table2.rows[row_idx].cells[col_idx]
        cell.text = cell_text
        for paragraph in cell.paragraphs:
            for run in paragraph.runs:
                run.font.size = Pt(11)

# ========== 3. BẢO MẬT & RÀNG BUỘC ==========
doc.add_heading('3. Kịch bản Thực nghiệm Nâng cao (Bảo mật & Ràng buộc logic)', level=1)

doc.add_paragraph(
    'Các kịch bản dưới đây kiểm tra phân quyền giữa admin/staff/user, xác thực token, '
    'các ràng buộc nghiệp vụ (hết hàng, thiếu thông tin, quá hạn trả hàng, transaction rollback).'
)

table3 = doc.add_table(rows=7, cols=5)
table3.style = 'Light Grid Accent 1'
table3.alignment = WD_TABLE_ALIGNMENT.CENTER

for i, header in enumerate(headers1):
    cell = table3.rows[0].cells[i]
    cell.text = header
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = True
            run.font.size = Pt(11)

security_data = [
    [
        '1',
        'Kiểm tra Phân quyền (RBAC) — Staff không truy cập được route Admin',
        '1. Đăng nhập bằng tài khoản Staff (role="staff")\n'
        '2. Gửi POST /api/v1/products (tạo sản phẩm)\n'
        '3. Quan sát phản hồi',
        'Token staff (role="staff")\n'
        'Route: POST /api/v1/products (dùng adminRole)',
        'Hệ thống chặn truy cập, trả về status 403:\n'
        '{"success": false, "message": "Quyền truy cập bị từ chối: Chỉ dành cho Admin"}\n'
        'Staff chỉ được dùng route có staffRole, không được dùng route adminRole.'
    ],
    [
        '2',
        'Kiểm tra Xác thực — Gọi API không có token',
        '1. Gửi GET /api/v1/cart (không gửi header Authorization)\n'
        '2. Quan sát phản hồi',
        'Không có token\n'
        'Route: GET /api/v1/cart (yêu cầu protect)',
        'Trả về status 401:\n'
        '{"success": false, "message": "Không có token, quyền truy cập bị từ chối"}'
    ],
    [
        '3',
        'Kiểm tra Ràng buộc tồn kho — Chặn đặt hàng khi hết hàng (Transaction rollback)',
        '1. Admin chỉnh tồn kho variant iPhone 16 Pro Max Titan Xám 256GB về 0\n'
        '2. Dùng tài khoản khách hàng đặt mua variant này với số lượng 1\n'
        '3. Kiểm tra kết quả',
        'Stock = 0\n'
        'qty = 1\n'
        'Chi nhánh: Quận 1',
        'Hệ thống chặn đặt hàng, trả về status 400:\n'
        '{"message": "Sản phẩm "iPhone 16 Pro Max" có phiên bản hoặc số lượng không đủ trong kho tại chi nhánh đã chọn, vui lòng kiểm tra lại!"}\n'
        'Transaction rollback: không trừ kho, không tạo đơn hàng.'
    ],
    [
        '4',
        'Kiểm tra Ràng buộc thông tin — Đặt hàng thiếu SĐT',
        '1. Gửi POST /api/v1/orders thiếu shippingAddress.phone\n'
        '2. Quan sát phản hồi',
        'shippingAddress = { fullName, province, district, ward, streetAddress }\n'
        'Thiếu phone',
        'Trả về status 400:\n'
        '{"message": "Vui lòng cung cấp đầy đủ thông tin nhận hàng (Tên, Số điện thoại, Tỉnh/thành, Quận/huyện, Phường/xã, Địa chỉ)"}'
    ],
    [
        '5',
        'Kiểm tra Ràng buộc chi nhánh — Đặt hàng không chọn chi nhánh',
        '1. Gửi POST /api/v1/orders không gửi branchId\n'
        '2. Quan sát phản hồi',
        'Body không có branchId',
        'Trả về status 400:\n'
        '{"message": "Vui lòng chọn chi nhánh nhận hàng!"}'
    ],
    [
        '6',
        'Kiểm tra Ràng buộc thời gian — Trả hàng sau 7 ngày',
        '1. Tạo đơn hàng đã giao với deliveredAt = 10 ngày trước\n'
        '2. Gửi POST /api/v1/orders/:id/return với lý do "Lỗi sản phẩm"\n'
        '3. Quan sát phản hồi',
        'deliveredAt = 10 ngày trước\n'
        'reason = "Lỗi sản phẩm"',
        'Trả về status 400:\n'
        '{"message": "Đã quá thời hạn 7 ngày kể từ khi nhận hàng để yêu cầu trả hàng"}'
    ],
]

for row_idx, row_data in enumerate(security_data, 1):
    for col_idx, cell_text in enumerate(row_data):
        cell = table3.rows[row_idx].cells[col_idx]
        cell.text = cell_text
        for paragraph in cell.paragraphs:
            for run in paragraph.runs:
                run.font.size = Pt(11)

# ========== TỔNG KẾT ==========
doc.add_heading('4. Tổng kết', level=1)

table_summary = doc.add_table(rows=4, cols=4)
table_summary.style = 'Light Grid Accent 1'
table_summary.alignment = WD_TABLE_ALIGNMENT.CENTER

summary_headers = ['Nhóm', 'Số lượng', 'Mã TC', 'Mục tiêu']
for i, header in enumerate(summary_headers):
    cell = table_summary.rows[0].cells[i]
    cell.text = header
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = True

summary_data = [
    ['1. Khách hàng mua điện thoại', '6 TC', 'KH01 → KH06', 'Tìm kiếm, lọc, giỏ hàng, voucher, đặt hàng, hủy đơn'],
    ['2. Admin/Nhân viên quản lý', '4 TC', 'AD01 → AD04', 'Xử lý đơn hàng (state machine), tồn kho, dashboard, biểu đồ'],
    ['3. Bảo mật & Ràng buộc logic', '6 TC', 'BM01 → BM06', 'Phân quyền, xác thực, hết hàng, transaction rollback, ràng buộc'],
]

for row_idx, row_data in enumerate(summary_data, 1):
    for col_idx, cell_text in enumerate(row_data):
        table_summary.rows[row_idx].cells[col_idx].text = cell_text

doc.add_paragraph()

p = doc.add_paragraph()
p.add_run('Tổng cộng: 16 Test Cases').bold = True
p.add_run(' — bao phủ đầy đủ các luồng nghiệp vụ chính của hệ thống.')

doc.add_paragraph()
p = doc.add_paragraph()
p.add_run('Các kịch bản đặc biệt đã bao phủ:').bold = True

doc.add_paragraph('Transaction rollback — Khi đặt hàng lỗi, toàn bộ giao dịch rollback, không mất kho, không tạo đơn', style='List Bullet')
doc.add_paragraph('Hoàn tồn kho khi hủy đơn — Hủy đơn thành công → Inventory được cộng lại số lượng', style='List Bullet')
doc.add_paragraph('State machine đơn hàng — Chỉ cho phép chuyển đúng luồng 4 bước', style='List Bullet')
doc.add_paragraph('Phân quyền 3 cấp — user / staff / admin, mỗi cấp chỉ truy cập được API tương ứng', style='List Bullet')
doc.add_paragraph('Ràng buộc thời gian trả hàng — Chỉ được trả hàng trong vòng 7 ngày kể từ khi nhận', style='List Bullet')
doc.add_paragraph('Kiểm tra tồn kho trước đặt hàng — Cả khi thêm giỏ và khi đặt hàng đều kiểm tra tồn kho', style='List Bullet')
doc.add_paragraph('Tích hợp GHN — Khi chuyển "Chờ lấy hàng" → "Đang giao", tự động tạo vận đơn GHN', style='List Bullet')
doc.add_paragraph('Bắt buộc chọn chi nhánh — Không cho phép đặt hàng nếu không chọn chi nhánh', style='List Bullet')

# ========== SAVE ==========
output_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'Phan_2_Chay_Thuc_Nghiem.docx')
doc.save(output_path)
print(f'✅ Đã tạo file: {output_path}')