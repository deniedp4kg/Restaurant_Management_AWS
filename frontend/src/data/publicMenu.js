// Đồng bộ Thực đơn Trang khách hàng (#/, #/menu) với Backend Database (mockData.js & apiClient.js).
// Khi ADMIN thêm/sửa/xóa món hoặc KITCHEN báo hết nguyên liệu (INGREDIENT_OUT),
// thực đơn trên trang khách tự động cập nhật trạng thái AVAILABLE / UNAVAILABLE và giá bán tức thì.

import { loadLocalDb, computeMenuAvailability } from '../services/apiClient.js';

const IMAGE_BASE = (typeof window !== 'undefined' && window.__IMAGE_BASE__) || './images/';

export function imageUrl(fileName) {
  if (!fileName) return IMAGE_BASE + 'pho-bo.jpg';
  if (/^(https?:|\.\/|\/)/i.test(fileName)) return fileName;
  return IMAGE_BASE + fileName;
}

export const MENU_CATEGORIES = ['CAT_APPETIZER', 'CAT_MAIN', 'CAT_DRINK', 'CAT_DESSERT'];

export const CATEGORY_SHOWCASE = [
  {
    id: 'CAT_APPETIZER',
    image: 'goi-cuon.jpg',
    title: { vi: 'Khai vị', en: 'Appetizers' },
    desc: {
      vi: 'Các món cuốn và gỏi thanh mát, từ nhẹ nhàng đến đậm đà, giúp đánh thức vị giác đầu bữa ăn.',
      en: 'Fresh spring rolls and crunchy salads, lightly seasoned to awaken your palate.',
    },
  },
  {
    id: 'CAT_MAIN',
    image: 'pho-bo.jpg',
    title: { vi: 'Món chính', en: 'Main Dishes' },
    desc: {
      vi: 'Phở bò hầm xương 12 tiếng, bún bò Huế, bò lúc lắc và cá kho tộ giữ trọn vị ngọt tự nhiên.',
      en: '12-hour simmered beef pho, spicy Hue noodles, wok-seared shaking beef and clay-pot braised fish.',
    },
  },
  {
    id: 'CAT_DRINK',
    image: 'ca-phe-sua-da.jpg',
    title: { vi: 'Thức uống', en: 'Drinks' },
    desc: {
      vi: 'Cà phê phin rang mộc, trà sen Tây Hồ ấm nóng và nước chanh tươi bạc hà mát lạnh.',
      en: 'Slow-dripped Vietnamese phin coffee, hot lotus-scented tea and fresh mint limeade.',
    },
  },
  {
    id: 'CAT_DESSERT',
    image: 'banh-flan.jpg',
    title: { vi: 'Tráng miệng', en: 'Desserts' },
    desc: {
      vi: 'Bánh flan caramel mềm mịn, chè ba màu nước cốt dừa và sữa chua nếp cẩm nhà làm.',
      en: 'Silky caramel flan custard, three-color coconut dessert and house-fermented purple rice yogurt.',
    },
  },
];

// Đọc danh sách món đồng bộ trực tiếp từ DB của Backend
export function getSyncedPublicMenu() {
  const db = loadLocalDb();
  const computed = computeMenuAvailability(db, '', { includeRecipe: true, includeMissing: true });
  const ingMap = Object.fromEntries((db.ingredients || []).map((i) => [i.ingredient_id, i]));

  return computed.map((item) => ({
    id: item.item_id,
    item_id: item.item_id,
    category: item.category_id,
    price: item.price,
    image: item.image || 'pho-bo.jpg',
    tags: item.tags || [],
    availability: item.availability,
    max_portions: item.max_portions,
    name: {
      vi: item.name,
      en: item.name_en || item.name,
    },
    desc: {
      vi: item.description || 'Món ngon truyền thống được chuẩn bị tỉ mỉ tại Bếp Việt Chú Ba.',
      en: item.description_en || item.description || 'Carefully prepared Vietnamese dish at Bep Viet Chu Ba.',
    },
    ingredientsText: {
      vi: (item.recipe || []).map((r) => `${ingMap[r.ingredient_id]?.name || r.ingredient_id} (${r.qty}${ingMap[r.ingredient_id]?.base_unit || ''})`).join(' • '),
      en: (item.recipe || []).map((r) => `${r.ingredient_id} (${r.qty}${ingMap[r.ingredient_id]?.base_unit || ''})`).join(' • '),
    },
  }));
}
