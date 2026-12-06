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
title = doc.add_heading('PHẦN 1: HƯỚNG DẪN CÀI ĐẶT HỆ THỐNG', level=0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

doc.add_paragraph(
    'Tài liệu này hướng dẫn chi tiết quy trình thiết lập môi trường phát triển, '
    'cài đặt các thư viện phụ thuộc và khởi chạy hệ thống quản lý và bán hàng trực tuyến '
    'cho chuỗi cửa hàng Di Động Việt.'
)

# ========== 1. YÊU CẦU HỆ THỐNG ==========
doc.add_heading('1. Yêu cầu hệ thống và Môi trường tiên quyết (Prerequisites)', level=1)

p = doc.add_paragraph('Trước khi bắt đầu cài đặt, hãy đảm bảo máy tính của bạn đã được cài đặt sẵn các công cụ và môi trường sau:')

doc.add_paragraph('Node.js: Phiên bản LTS mới nhất (Khuyến nghị v18.x hoặc v20.x trở lên).', style='List Bullet')
doc.add_paragraph('MongoDB: Cài đặt MongoDB Community Server cục bộ hoặc sử dụng tài khoản MongoDB Atlas Cloud.', style='List Bullet')
doc.add_paragraph('Git: Công cụ quản lý mã nguồn để clone dự án.', style='List Bullet')
doc.add_paragraph('Trình quản lý gói: npm (đi kèm Node.js) hoặc yarn.', style='List Bullet')
doc.add_paragraph('Trình chỉnh sửa mã nguồn: Visual Studio Code (VS Code) hoặc bất kỳ IDE nào tương tự.', style='List Bullet')

p = doc.add_paragraph()
p.add_run('Ghi chú: ').bold = True
p.add_run('Có thể sử dụng MongoDB Atlas (cloud) thay vì cài MongoDB local. Đăng ký miễn phí tại https://www.mongodb.com/atlas.')

p = doc.add_paragraph()
p.add_run('Kiểm tra phiên bản đã cài đặt:').bold = True

doc.add_paragraph('node --version    # Ví dụ: v20.18.0', style='List Bullet')
doc.add_paragraph('npm --version     # Ví dụ: 10.8.0', style='List Bullet')
doc.add_paragraph('git --version     # Ví dụ: 2.45.0', style='List Bullet')
doc.add_paragraph('mongod --version  # Ví dụ: 7.0.0 (nếu cài MongoDB local)', style='List Bullet')

# ========== 2. CẤU TRÚC DỰ ÁN ==========
doc.add_heading('2. Cấu trúc mã nguồn dự án', level=1)

doc.add_paragraph(
    'Dự án được tổ chức theo mô hình Client-Server (Decoupled Architecture) gồm hai thư mục chính độc lập:'
)
doc.add_paragraph('Be_Didongviet/: Mã nguồn phía máy chủ (Backend), xây dựng bằng Node.js, Express.js và kết nối CSDL MongoDB.', style='List Bullet')
doc.add_paragraph('fe_didongviet_nextjs/: Giao diện người dùng Web App (Frontend), xây dựng bằng Next.js 16 / React 19 với TypeScript.', style='List Bullet')

doc.add_paragraph('Sơ đồ cấu trúc thư mục của 2 repository:')
code_block = doc.add_paragraph()
code_block.paragraph_format.left_indent = Cm(1)
code_run = code_block.add_run(
    'be_didongviet_expressjs/\n'
    '├── server.js                     # Entry point\n'
    '├── src/\n'
    '│   ├── app.js                    # Cấu hình Express app\n'
    '│   ├── config/                   # Cấu hình (database)\n'
    '│   ├── middlewares/              # Auth, Error, Upload middleware\n'
    '│   ├── modules/                  # 16 domain modules\n'
    '│   │   ├── Account/             # Quản lý người dùng\n'
    '│   │   ├── Analytics/           # Thống kê báo cáo\n'
    '│   │   ├── Auth/                # Đăng nhập, đăng ký, OTP\n'
    '│   │   ├── Blog/                # Tin tức\n'
    '│   │   ├── Branch/              # Chi nhánh cửa hàng\n'
    '│   │   ├── Cart/                # Giỏ hàng\n'
    '│   │   ├── Category/            # Danh mục sản phẩm\n'
    '│   │   ├── Contact/             # Liên hệ hỗ trợ\n'
    '│   │   ├── FlashSale/           # Flash sale\n'
    '│   │   ├── GHN/                 # Giao Hàng Nhanh\n'
    '│   │   ├── Inventory/           # Tồn kho\n'
    '│   │   ├── Order/               # Đơn hàng\n'
    '│   │   ├── Payment/             # Thanh toán (MOMO, VNPAY)\n'
    '│   │   ├── Product/             # Sản phẩm\n'
    '│   │   ├── Review/              # Đánh giá\n'
    '│   │   ├── StudentProfile/      # Hồ sơ sinh viên\n'
    '│   │   └── Voucher/             # Mã giảm giá\n'
    '│   ├── routes/                  # Route Registry\n'
    '│   └── utils/                   # Tiện ích\n'
    '├── scripts/                     # Scripts (seed data...)\n'
    '└── .env.example                 # Mẫu biến môi trường'
)
code_run.font.name = 'Courier New'
code_run.font.size = Pt(10)

doc.add_paragraph('Sơ đồ cấu trúc thư mục Frontend:')
code_block2 = doc.add_paragraph()
code_block2.paragraph_format.left_indent = Cm(1)
code_run2 = code_block2.add_run(
    'fe_didongviet_nextjs/\n'
    '├── src/\n'
    '│   ├── app/\n'
    '│   │   ├── (auth)/              # Trang đăng nhập, đăng ký, OTP...\n'
    '│   │   ├── (shop)/              # Trang mua sắm chính\n'
    '│   │   ├── admin/               # Trang quản trị\n'
    '│   │   └── api/                 # BFF API routes\n'
    '│   ├── middleware.ts            # Route protection\n'
    '│   ├── shared/                  # Components, hooks, stores...\n'
    '│   ├── styles/                  # Global CSS\n'
    '│   └── types/                   # TypeScript definitions\n'
    '├── .env.example                 # Mẫu biến môi trường\n'
    '└── package.json'
)
code_run2.font.name = 'Courier New'
code_run2.font.size = Pt(10)

# ========== 3. CÀI ĐẶT ==========
doc.add_heading('3. Các bước cài đặt chi tiết', level=1)

doc.add_heading('Bước 3.1: Tải mã nguồn về máy cục bộ', level=2)
doc.add_paragraph('Dự án được chia làm 2 repository riêng biệt. Bạn cần clone cả 2 về cùng một thư mục cha:')

p = doc.add_paragraph()
p_run = p.add_run(
    '# Clone Backend\n'
    'git clone https://github.com/huyhoang011004/Be_Didongviet.git\n'
    'cd Be_Didongviet\n'
    '\n'
    '# Quay ra thư mục cha và clone Frontend\n'
    'cd ..\n'
    'git clone https://github.com/huyhoang011004/fe_didongviet_nextjs.git'
)
p_run.font.name = 'Courier New'
p_run.font.size = Pt(11)
p_run.bold = True

doc.add_paragraph('Sau khi clone, cấu trúc thư mục sẽ như sau:')
p2 = doc.add_paragraph()
p2_run = p2.add_run(
    'thu_muc_cha/\n'
    '├── be_didongviet_expressjs/     # Backend (repository riêng)\n'
    '└── fe_didongviet_nextjs/        # Frontend (repository riêng)'
)
p2_run.font.name = 'Courier New'
p2_run.font.size = Pt(11)

doc.add_heading('Bước 3.2: Cấu hình và Cài đặt thư viện phía Backend', level=2)
doc.add_paragraph('Di chuyển vào thư mục backend, tạo file .env cấu hình môi trường dựa trên file mẫu .env.example và thực hiện cài đặt các package phụ thuộc:')

p = doc.add_paragraph()
p_run = p.add_run(
    'cd be_didongviet_expressjs\n'
    'npm install\n'
    'copy .env.example .env     # Trên Windows\n'
    '# hoặc: cp .env.example .env   # Trên Linux/Mac'
)
p_run.font.name = 'Courier New'
p_run.font.size = Pt(11)
p_run.bold = True

doc.add_heading('Bước 3.3: Cấu hình và Cài đặt thư viện phía Frontend', level=2)
doc.add_paragraph('Mở một Terminal riêng (giữ nguyên Terminal Backend đang chạy) và thực hiện:')

p = doc.add_paragraph()
p_run = p.add_run(
    'cd fe_didongviet_nextjs\n'
    'npm install\n'
    'copy .env.example .env.local     # Trên Windows\n'
    '# hoặc: cp .env.example .env.local   # Trên Linux/Mac'
)
p_run.font.name = 'Courier New'
p_run.font.size = Pt(11)
p_run.bold = True

# ========== 4. BIẾN MÔI TRƯỜNG ==========
doc.add_heading('4. Cấu hình biến môi trường (.env)', level=1)

doc.add_heading('4.1. Backend (be_didongviet_expressjs/.env)', level=2)
doc.add_paragraph('Tạo file .env tại thư mục gốc của be_didongviet_expressjs/ và cấu hình các khóa chính sau đây:')

table = doc.add_table(rows=16, cols=4)
table.style = 'Light Grid Accent 1'
table.alignment = WD_TABLE_ALIGNMENT.CENTER

headers = ['Biến', 'Bắt buộc', 'Mô tả', 'Giá trị mẫu']
for i, header in enumerate(headers):
    cell = table.rows[0].cells[i]
    cell.text = header
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = True

data = [
    ['NODE_ENV', '✅', 'Môi trường chạy', 'development'],
    ['PORT', '❌', 'Cổng server', '5000'],
    ['MONGODB_CONNECTION_STRING', '✅', 'Chuỗi kết nối MongoDB', 'mongodb://localhost:27017/didongviet'],
    ['BASE_URL', '❌', 'Base URL cho ảnh', 'http://localhost:5000'],
    ['ACCESS_TOKEN_SECRET', '✅', 'Khóa bí mật JWT', '(tự tạo chuỗi ngẫu nhiên)'],
    ['ACCESS_TOKEN_TTL', '❌', 'Thời gian sống access token', '7d'],
    ['REFRESH_TOKEN_TTL', '❌', 'Thời gian sống refresh token', '30d'],
    ['GMAIL_ADMIN', '✅', 'Email gửi OTP', 'your-email@gmail.com'],
    ['GMAIL_APP_PASSWORD', '✅', 'Mật khẩu ứng dụng Gmail (16 ký tự)', '(tạo từ Google)'],
    ['MOMO_PARTNER_CODE', '❌', 'Mã đối tác MOMO', 'MOMO'],
    ['MOMO_ACCESS_KEY', '❌', 'Access Key MOMO', 'F8BBA842ECF85'],
    ['MOMO_SECRET_KEY', '❌', 'Secret Key MOMO', 'K951B6PE1waDMi640xX08PD3vg6EkVlz'],
    ['VNPAY_TMN_CODE', '❌', 'Mã website VNPAY', 'NT4A2R45'],
    ['VNPAY_HASH_SECRET', '❌', 'Hash Secret VNPAY', '1FTT1PVGT7CMJW6W01NMYPOV7T22TT2O'],
    ['GHN_API_URL', '❌', 'URL API Giao Hàng Nhanh', 'https://dev-online-gateway.ghn.vn/shiip/public-api'],
]

for row_idx, row_data in enumerate(data, 1):
    for col_idx, cell_text in enumerate(row_data):
        table.rows[row_idx].cells[col_idx].text = cell_text

doc.add_paragraph()

p = doc.add_paragraph()
p.add_run('Tạo ACCESS_TOKEN_SECRET: ').bold = True
p.add_run('Dùng lệnh sau để tạo chuỗi ngẫu nhiên:')
p2 = doc.add_paragraph()
p2_run = p2.add_run('node -e "console.log(require(\'crypto\').randomBytes(32).toString(\'hex\'))"')
p2_run.font.name = 'Courier New'
p2_run.font.size = Pt(11)

p = doc.add_paragraph()
p.add_run('Tạo mật khẩu ứng dụng Gmail:').bold = True
doc.add_paragraph('Vào https://myaccount.google.com/apppasswords', style='List Bullet')
doc.add_paragraph('Chọn "Ứng dụng khác" → Đặt tên → Lấy mật khẩu 16 ký tự', style='List Bullet')

doc.add_heading('4.2. Frontend (fe_didongviet_nextjs/.env.local)', level=2)

table2 = doc.add_table(rows=3, cols=4)
table2.style = 'Light Grid Accent 1'
table2.alignment = WD_TABLE_ALIGNMENT.CENTER

headers2 = ['Biến', 'Bắt buộc', 'Mô tả', 'Giá trị mẫu']
for i, header in enumerate(headers2):
    cell = table2.rows[0].cells[i]
    cell.text = header
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = True

data2 = [
    ['NEXT_PUBLIC_API_URL', '❌', 'URL Backend API (bao gồm /api/v1)', 'http://localhost:5000/api/v1'],
    ['NEXT_PUBLIC_API_BASE_URL', '❌', 'Base URL Backend', 'http://localhost:5000'],
]

for row_idx, row_data in enumerate(data2, 1):
    for col_idx, cell_text in enumerate(row_data):
        table2.rows[row_idx].cells[col_idx].text = cell_text

# ========== 5. CHẠY ỨNG DỤNG ==========
doc.add_heading('5. Khởi chạy ứng dụng', level=1)

doc.add_heading('Môi trường Development', level=2)

p = doc.add_paragraph()
p.add_run('Khởi chạy Backend (Terminal 1):').bold = True
p2 = doc.add_paragraph()
p2_run = p2.add_run('cd be_didongviet_expressjs\nnpm run dev')
p2_run.font.name = 'Courier New'
p2_run.font.size = Pt(11)
p2_run.bold = True
doc.add_paragraph('Server sẽ chạy tại: http://localhost:5000 (tự động reload khi có thay đổi code — Nodemon).')

p = doc.add_paragraph()
p.add_run('Khởi chạy Frontend (Terminal 2):').bold = True
p2 = doc.add_paragraph()
p2_run = p2.add_run('cd fe_didongviet_nextjs\nnpm run dev')
p2_run.font.name = 'Courier New'
p2_run.font.size = Pt(11)
p2_run.bold = True
doc.add_paragraph('Server sẽ chạy tại: http://localhost:3000')

doc.add_paragraph('Mở trình duyệt: Truy cập http://localhost:3000 để xem giao diện người dùng.', style='List Bullet')
doc.add_paragraph('Trang quản trị: http://localhost:3000/admin (đăng nhập với tài khoản admin).', style='List Bullet')

doc.add_heading('Môi trường Production', level=2)

p = doc.add_paragraph()
p.add_run('Bước 1: Build Frontend').bold = True
p2 = doc.add_paragraph()
p2_run = p2.add_run('cd fe_didongviet_nextjs\nnpm run build\nnpm run start')
p2_run.font.name = 'Courier New'
p2_run.font.size = Pt(11)
p2_run.bold = True

p = doc.add_paragraph()
p.add_run('Bước 2: Chạy Backend').bold = True
p2 = doc.add_paragraph()
p2_run = p2.add_run('cd be_didongviet_expressjs\nNODE_ENV=production npm run start')
p2_run.font.name = 'Courier New'
p2_run.font.size = Pt(11)
p2_run.bold = True

p = doc.add_paragraph()
p.add_run('Lưu ý Production: ').bold = True
p.add_run('Đảm bảo đã cấu hình đúng các biến môi trường cho production (MongoDB Atlas, domain thật, HTTPS...).')

# ========== 6. SEED DATA ==========
doc.add_heading('6. Khởi tạo dữ liệu mẫu (Seed Data)', level=1)

doc.add_paragraph(
    'Để hệ thống có đầy đủ tính năng trực quan khi chấm đồ án, bạn tiến hành import dữ liệu mẫu '
    'bằng cách chạy script đã viết sẵn trong backend. Lệnh này sẽ tự động nạp danh mục sản phẩm '
    '(iPhone, Samsung, Xiaomi...), danh sách các chi nhánh cửa hàng Di Động Việt và một số tài khoản kiểm thử mặc định.'
)

p = doc.add_paragraph()
p_run = p.add_run(
    'cd be_didongviet_expressjs\n'
    'npm run seed'
)
p_run.font.name = 'Courier New'
p_run.font.size = Pt(11)
p_run.bold = True

doc.add_paragraph(
    'Script seed sẽ thực hiện các công việc sau:\n'
    '• Xóa toàn bộ dữ liệu cũ trong các collection (Account, Category, Product, Branch, Voucher, Blog)\n'
    '• Tạo 3 tài khoản: 1 Admin + 2 User\n'
    '• Tạo 6 danh mục sản phẩm\n'
    '• Tạo 10 sản phẩm với 33 biến thể (variants)\n'
    '• Tạo 6 chi nhánh cửa hàng trên toàn quốc\n'
    '• Tạo 4 mã giảm giá (Voucher)\n'
    '• Tạo 3 bài viết Blog'
)

p = doc.add_paragraph()
p.add_run('Danh sách tài khoản đăng nhập:').bold = True

table3 = doc.add_table(rows=4, cols=3)
table3.style = 'Light Grid Accent 1'
table3.alignment = WD_TABLE_ALIGNMENT.CENTER

headers3 = ['Vai trò', 'Email', 'Mật khẩu']
for i, header in enumerate(headers3):
    cell = table3.rows[0].cells[i]
    cell.text = header
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = True

accounts_info = [
    ['Admin', 'admin@didongviet.vn', 'Admin@123'],
    ['Người dùng 1', 'nguyenvana@email.com', 'User@123'],
    ['Người dùng 2', 'tranthib@email.com', 'User@123'],
]

for row_idx, row_data in enumerate(accounts_info, 1):
    for col_idx, cell_text in enumerate(row_data):
        table3.rows[row_idx].cells[col_idx].text = cell_text

doc.add_paragraph()

p = doc.add_paragraph()
p.add_run('Lưu ý: ').bold = True
p.add_run('Script seed sẽ xóa toàn bộ dữ liệu cũ trước khi thêm dữ liệu mới. Chỉ chạy khi lần đầu cài đặt hoặc muốn reset dữ liệu.')

# ========== SAVE ==========
output_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), 'Phan_1_Huong_Dan_Cai_Dat.docx')
doc.save(output_path)
print(f'✅ Đã tạo file: {output_path}')