export interface ChatbotFilters {
  brand: string | null;
  price_min: number | null;
  price_max: number | null;
  feature: string | null;
}

export interface ChatbotResponseData {
  intent: string;
  faq_type: string | null;
  reply: string;
  filters: ChatbotFilters;
  suggested_buttons: string[];
  products?: string[];
}

const FAQS: Record<'warranty' | 'address' | 'shipping', string> = {
  warranty:
    '📜 **Chính sách bảo hành tại Di Động Việt:**\n\n' +
    '• Thời gian bảo hành: **12 tháng** cho máy mới, **6 tháng** cho máy cũ.\n' +
    '• **Lỗi 1 đổi 1** trong 30 ngày đầu nếu lỗi từ nhà sản xuất.\n' +
    '• Bảo hành tại tất cả chi nhánh Di Động Việt trên toàn quốc.\n' +
    '• Miễn phí bảo hành, miễn phí vận chuyển khi bảo hành.\n\n' +
    '👉 Bạn cần hỗ trợ thêm gì không ạ?',
  address:
    '📍 **Hệ thống cửa hàng Di Động Việt:**\n\n' +
    '🏪 **Chi nhánh 1:** 123 Nguyễn Huệ, Quận 1, TP.HCM\n' +
    '🏪 **Chi nhánh 2:** 456 Lê Lợi, Quận Bình Thạnh, TP.HCM\n' +
    '🏪 **Chi nhánh 3:** 789 Nguyễn Văn Linh, Quận 7, TP.HCM\n\n' +
    '⏰ Giờ mở cửa: 8:00 - 21:30 (T2 - CN)\n\n' +
    '👉 Bạn muốn đến chi nhánh nào gần nhất ạ?',
  shipping:
    '🚚 **Chính sách vận chuyển:**\n\n' +
    '• **Giao hàng COD** toàn quốc (Nhận hàng - Kiểm tra - Thanh toán).\n' +
    '• **Miễn phí ship** cho đơn hàng trên 5 triệu (nội thành).\n' +
    '• Thời gian giao hàng:\n' +
    '   - Nội thành TP.HCM: **1-2 giờ** (giao hỏa tốc).\n' +
    '   - Nội tỉnh: **1-2 ngày** làm việc.\n' +
    '   - Ngoại tỉnh: **2-4 ngày** làm việc.\n\n' +
    '👉 Bạn muốn đặt hàng ngay không ạ?',
};

const EMPTY_FILTERS: ChatbotFilters = {
  brand: null,
  price_min: null,
  price_max: null,
  feature: null,
};

export function checkFAQ(message: string): ChatbotResponseData | null {
  const msg = message.toLowerCase();
  if (/bảo hành|đổi trả|1 đổi 1|bao hành|lỗi|hỏng|sửa chữa|bảo trì/i.test(msg)) {
    return {
      intent: 'FAQ',
      faq_type: 'warranty',
      reply: FAQS.warranty,
      filters: EMPTY_FILTERS,
      suggested_buttons: ['Mua điện thoại', 'Địa chỉ cửa hàng', 'Vận chuyển', 'Gặp nhân viên'],
    };
  }
  if (/địa chỉ|cửa hàng|chi nhánh|ở đâu|đến.*mua|đường.*tới|map|bản đồ/i.test(msg)) {
    return {
      intent: 'FAQ',
      faq_type: 'address',
      reply: FAQS.address,
      filters: EMPTY_FILTERS,
      suggested_buttons: ['Mua điện thoại', 'Bảo hành', 'Vận chuyển', 'Gặp nhân viên'],
    };
  }
  if (/vận chuyển|ship|giao hàng|cod|vận chuyễn|phí ship|bao lâu.*nhận|khi nào.*đến/i.test(msg)) {
    return {
      intent: 'FAQ',
      faq_type: 'shipping',
      reply: FAQS.shipping,
      filters: EMPTY_FILTERS,
      suggested_buttons: ['Mua điện thoại', 'Địa chỉ cửa hàng', 'Bảo hành', 'Gặp nhân viên'],
    };
  }
  return null;
}
