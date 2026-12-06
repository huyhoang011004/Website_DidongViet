import type { Category, Product } from '@/types/product';

function getCategoryMeta(product: Product): { name: string; slug: string } {
  if (typeof product.category === 'object' && product.category !== null) {
    const cat = product.category as Category;
    return {
      name: cat.name?.toLowerCase() ?? '',
      slug: cat.slug?.toLowerCase() ?? '',
    };
  }
  return { name: '', slug: '' };
}

export const filterIphoneProducts = (products: Product[]): Product[] => {
  return products.filter((p) => p.name.toLowerCase().includes('iphone'));
};

export const filterSamsungProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const isSamsung = p.brand?.toLowerCase() === 'samsung';
    const name = p.name?.toLowerCase() || '';
    const isWatch = name.includes('watch') || name.includes('đồng hồ');
    return isSamsung && !isWatch;
  });
};

export const filterOppoXiaomiProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const brand = p.brand?.toLowerCase() || '';
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    const name = p.name?.toLowerCase() || '';

    const isTargetBrand =
      brand === 'oppo' ||
      brand === 'xiaomi' ||
      brand === 'tecno' ||
      brand === 'realme' ||
      brand === 'honor';

    if (!isTargetBrand) return false;

    const isExcluded =
      name.includes('robot') ||
      name.includes('lọc không khí') ||
      name.includes('loc khong khi') ||
      name.includes('hút bụi') ||
      name.includes('hut bui') ||
      name.includes('watch') ||
      name.includes('đồng hồ') ||
      name.includes('dong ho') ||
      name.includes('tai nghe') ||
      name.includes('loa') ||
      name.includes('cáp') ||
      name.includes('sạc') ||
      name.includes('chuột') ||
      name.includes('bàn phím') ||
      name.includes('tivi') ||
      name.includes('quạt') ||
      catName.includes('gia dụng') ||
      catName.includes('phụ kiện') ||
      catName.includes('âm thanh') ||
      catName.includes('đồng hồ') ||
      catSlug.includes('gia-dung') ||
      catSlug.includes('phu-kien') ||
      catSlug.includes('am-thanh') ||
      catSlug.includes('smartwatch');

    return !isExcluded;
  });
};

export const filterIpadTabletProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    const name = p.name?.toLowerCase() || '';
    return (
      catName.includes('tablet') ||
      catName.includes('ipad') ||
      catSlug.includes('tablet') ||
      catSlug.includes('ipad') ||
      name.includes('ipad') ||
      name.includes('tablet')
    );
  });
};

export const filterMacbookLaptopProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    const name = p.name?.toLowerCase() || '';
    return (
      (catName.includes('laptop') ||
        catSlug.includes('laptop') ||
        name.includes('laptop') ||
        name.includes('macbook')) &&
      !catName.includes('tablet') &&
      !catName.includes('ipad') &&
      !name.includes('ipad') &&
      !name.includes('tablet')
    );
  });
};

export const filterUsedProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const cond = p.condition?.toLowerCase() || '';
    const name = p.name?.toLowerCase() || '';
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    return (
      Boolean(p.isUsed) ||
      cond === 'cũ' ||
      cond === 'likenew' ||
      name.includes('cũ') ||
      catName.includes('cũ') ||
      catSlug.includes('cũ')
    );
  });
};

export const filterSmartwatchProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    return (
      catName.includes('watch') ||
      catSlug.includes('smartwatch') ||
      catName.includes('đồng hồ') ||
      catName.includes('dong-ho') ||
      catSlug.includes('dong-ho-thong-minh')
    );
  });
};

export const filterAccessoryProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    return (
      catName.includes('phụ kiện') ||
      catSlug.includes('phu-kien') ||
      catSlug.includes('cap-sac') ||
      catSlug.includes('cu-sac') ||
      catSlug.includes('pin-sac-du-phong')
    );
  });
};

export const filterAudioProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    return (
      catName.includes('tai nghe') ||
      catName.includes('loa') ||
      catSlug.includes('am-thanh') ||
      catSlug.includes('audio') ||
      catSlug.includes('thiet-bi-am-thanh')
    );
  });
};

export const filterApplianceProducts = (products: Product[]): Product[] => {
  return products.filter((p) => {
    const { name: catName, slug: catSlug } = getCategoryMeta(p);
    return (
      catName.includes('gia dụng') ||
      catSlug.includes('gia-dung') ||
      catName.includes('nồi') ||
      catName.includes('ấm') ||
      catName.includes('lọc')
    );
  });
};
