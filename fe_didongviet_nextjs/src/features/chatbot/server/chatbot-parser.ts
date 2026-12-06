import { getBlogsFromDB, getProductsFromDB } from './chatbot-cache';
import type { ChatbotResponseData } from './chatbot-faq';
import {
  filterByBrand,
  filterByFeature,
  filterByPrice,
  formatProductList,
} from './chatbot-matcher';
import type { Product } from '@/types/product';

const BRANDS = [
  'iphone', 'apple', 'samsung', 'oppo', 'xiaomi', 'realme', 'nokia',
  'huawei', 'honor', 'sony', 'asus', 'dell', 'hp', 'lenovo', 'macbook',
  'google', 'oneplus', 'nothing', 'poco',
];

const FEATURES: Record<string, string> = {
  'chụp ảnh': 'camera', camera: 'camera', 'chụp hình': 'camera', 'nhiếp ảnh': 'camera', selfie: 'camera',
  'pin trâu': 'battery', 'pin khủng': 'battery', 'pin lâu': 'battery', 'sạc nhanh': 'battery', trâu: 'battery',
  game: 'gaming', 'chơi game': 'gaming', 'cấu hình': 'gaming', mượt: 'gaming', chip: 'gaming', snapdragon: 'gaming',
  gập: 'foldable', fold: 'foldable', 'màn hình gập': 'foldable',
  'học sinh': 'student', 'sinh viên': 'student', rẻ: 'cheap', 'giá rẻ': 'cheap', 'tiết kiệm': 'cheap',
};

function extractPrice(message: string): { min: number | null; max: number | null } {
  const patterns: Array<{
    regex: RegExp;
    offset: (a: number, b: number) => { min: number | null; max: number | null };
  }> = [
    { regex: /(\d+)\s*(?:-|đến)\s*(\d+)\s*(?:triệu|tr)/i, offset: (a, b) => ({ min: a * 1_000_000, max: b * 1_000_000 }) },
    { regex: /(?:tầm|khoảng|tầm giá|giá tầm|chừng|giá)\s*(\d+(?:\.\d+)?)\s*(?:triệu|tr)/i, offset: (v) => ({ min: (v - 2) * 1_000_000, max: (v + 2) * 1_000_000 }) },
    { regex: /(?:dưới|dươi|trong tầm|không quá)\s*(\d+(?:\.\d+)?)\s*(?:triệu|tr)/i, offset: (v) => ({ min: null, max: v * 1_000_000 }) },
    { regex: /(?:trên|hơn|nhiều hơn)\s*(\d+(?:\.\d+)?)\s*(?:triệu|tr)/i, offset: (v) => ({ min: v * 1_000_000, max: null }) },
    { regex: /(\d+(?:\.\d+)?)\s*(?:triệu|tr)\b/i, offset: (v) => ({ min: (v - 2) * 1_000_000, max: (v + 2) * 1_000_000 }) },
  ];

  for (const p of patterns) {
    const match = message.match(p.regex);
    if (match) {
      if (/rẻ|học sinh|sinh viên/i.test(message)) return { min: null, max: 5_000_000 };
      return p.offset(Number(match[1]), match[2] ? Number(match[2]) : 0);
    }
  }
  return { min: null, max: null };
}

export async function processMessage(message: string): Promise<ChatbotResponseData> {
  const msg = message.toLowerCase().trim();

  if (/gặp nhân viên|tư vấn trực tiếp|gọi điện|hotline|số điện thoại|liên hệ/i.test(msg)) {
    return {
      intent: 'HANDOVER',
      reply: 'Dạ, để hỗ trợ bạn chi tiết hơn, bạn muốn kết nối qua kênh nào ạ?',
      filters: { brand: null, price_min: null, price_max: null, feature: null },
      faq_type: null,
      suggested_buttons: ['💬 Chat Messenger', '💬 Chat Zalo'],
      products: [],
    };
  }

  if (/^(chào|hello|hi|hey|alo|ê|chao|helo)/i.test(msg)) {
    return {
      intent: 'GREETING',
      reply:
        'Chào bạn! Chào mừng bạn đến với **Di Động Việt** ạ! 🌟\n\nEm có thể giúp gì cho bạn hôm nay?\n• 📱 Điện thoại\n• 💻 Laptop\n• ⌚ Smartwatch\n• 🎧 Phụ kiện\n\nHãy cho em biết nhu cầu của bạn nhé!',
      filters: { brand: null, price_min: null, price_max: null, feature: null },
      faq_type: null,
      suggested_buttons: ['Mua điện thoại', 'Mua laptop', 'Phụ kiện', 'Chính sách bảo hành', 'Tin công nghệ'],
      products: [],
    };
  }

  if (/tin tức|bài viết|công nghệ|blog|tin công nghệ|đánh giá|review|khuyến mãi/i.test(msg)) {
    const blogs = await getBlogsFromDB();
    if (blogs.length > 0) {
      const blogList = blogs
        .slice(0, 5)
        .map((b) => `📰 **${b.title}** (${b.category || 'Tin tức'})`)
        .join('\n');
      return {
        intent: 'SEARCH_PRODUCT',
        reply: `Dạ, đây là các tin tức công nghệ mới nhất tại Di Động Việt:\n\n${blogList}\n\n👉 Bạn muốn đọc bài nào ạ?`,
        filters: { brand: null, price_min: null, price_max: null, feature: null },
        faq_type: null,
        suggested_buttons: ['Xem thêm tin tức', 'Mua điện thoại', 'Gặp nhân viên'],
        products: [],
      };
    }
  }

  const price = extractPrice(msg);
  const hasPrice = price.min !== null || price.max !== null;
  const hasCheap = /rẻ|học sinh|sinh viên/i.test(msg);

  let brand: string | null = null;
  for (const b of BRANDS) {
    if (msg.includes(b)) {
      brand = b === 'apple' ? 'iPhone' : b.charAt(0).toUpperCase() + b.slice(1);
      break;
    }
  }

  let feature: string | null = null;
  if (hasCheap) {
    feature = 'cheap';
  } else {
    for (const [keyword, feat] of Object.entries(FEATURES)) {
      if (msg.includes(keyword)) {
        feature = feat;
        break;
      }
    }
  }

  const allProducts = await getProductsFromDB();
  let matchedProducts: Product[] = [...allProducts];

  if (brand) matchedProducts = filterByBrand(matchedProducts, brand);

  if (brand && !hasPrice && !feature) {
    const brandProducts = filterByBrand(allProducts, brand);
    return {
      intent: 'SEARCH_PRODUCT',
      reply: `Dạ, **${brand}** hiện có **${brandProducts.length} sản phẩm** tại cửa hàng ạ! Bạn đang tìm dòng máy thiên về tính năng nào ạ?`,
      filters: { brand, price_min: null, price_max: null, feature: null },
      faq_type: null,
      suggested_buttons: ['Chụp ảnh đẹp', 'Pin trâu / Cấu hình mạnh', 'Giá rẻ học sinh', 'Xem tất cả'],
      products: brandProducts.slice(0, 3).map((p) => p.slug || p._id),
    };
  }

  if (hasPrice) matchedProducts = filterByPrice(matchedProducts, price.min, price.max);
  if (feature) {
    const featureProducts = filterByFeature(matchedProducts, feature);
    if (featureProducts.length > 0) matchedProducts = featureProducts;
  }

  if (matchedProducts.length === 0) {
    return {
      intent: 'SEARCH_PRODUCT',
      reply:
        'Dạ, hiện tại cửa hàng chưa có sản phẩm phù hợp với nhu cầu của bạn. Bạn vui lòng để lại thông tin, nhân viên sẽ tư vấn trực tiếp cho bạn ạ!',
      filters: { brand, price_min: price.min, price_max: price.max, feature },
      faq_type: null,
      suggested_buttons: ['Gặp nhân viên', 'Xem tất cả sản phẩm'],
      products: [],
    };
  }

  const topProducts = matchedProducts.slice(0, 3);
  const productList = formatProductList(topProducts);
  const productSlugs = topProducts.map((p) => p.slug || p._id);

  let reply = `Dạ, các sản phẩm phù hợp với nhu cầu của bạn:\n\n${productList}\n\nBạn muốn xem sản phẩm nào trước ạ?`;
  if (feature === 'camera') reply = `Dạ, các sản phẩm chụp ảnh đẹp tại cửa hàng:\n\n${productList}\n\nBạn muốn xem chi tiết sản phẩm nào ạ?`;
  else if (feature === 'gaming') reply = `Dạ, các sản phẩm cấu hình mạnh chơi game tốt:\n\n${productList}\n\nBạn muốn xem sản phẩm nào trước ạ?`;
  else if (feature === 'battery') reply = `Dạ, các sản phẩm pin trâu tại cửa hàng:\n\n${productList}\n\nBạn muốn xem sản phẩm nào ạ?`;
  else if (feature === 'cheap' || feature === 'student') reply = `Dạ, các sản phẩm giá tốt dành cho bạn:\n\n${productList}\n\nBạn muốn xem sản phẩm nào trước ạ?`;
  else if (brand) reply = `Dạ, **${brand}** có các sản phẩm sau phù hợp với nhu cầu của bạn:\n\n${productList}\n\nBạn muốn tìm hiểu thêm về sản phẩm nào ạ?`;

  return {
    intent: 'SEARCH_PRODUCT',
    reply,
    filters: { brand, price_min: price.min, price_max: price.max, feature },
    faq_type: null,
    suggested_buttons: ['Xem chi tiết', 'So sánh', 'Gặp nhân viên'],
    products: productSlugs,
  };
}
