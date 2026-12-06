import type { Product } from '@/types/product';

export function getProductPrice(p: Product): number {
  const firstVariant = p.variants?.[0];
  return Number(p.priceRange?.min || firstVariant?.salePrice || firstVariant?.price || 0);
}

export function formatProductPrice(p: Product): string {
  const price = getProductPrice(p);
  return price ? `${new Intl.NumberFormat('vi-VN').format(price)}đ` : 'Liên hệ';
}

export function filterByBrand(products: Product[], brand: string): Product[] {
  const b = brand.toLowerCase();
  return products.filter((p) => {
    const name = (p.name || '').toLowerCase();
    const pBrand = (p.brand || '').toLowerCase();
    return name.includes(b) || pBrand.includes(b);
  });
}

export function filterByPrice(
  products: Product[],
  min: number | null,
  max: number | null,
): Product[] {
  return products.filter((p) => {
    const pVal = getProductPrice(p);
    if (!pVal) return false;
    if (min && pVal < min) return false;
    if (max && pVal > max) return false;
    return true;
  });
}

export function filterByFeature(products: Product[], feature: string): Product[] {
  const cameraBrands = ['iphone', 'samsung', 'google'];
  const gamingBrands = ['asus', 'rog', 'redmi', 'poco', 'black shark'];
  const batteryKeywords = ['m', 'a', 'battery', 'pin'];
  const cheapThreshold = 5_000_000;

  switch (feature) {
    case 'camera':
      return products.filter((p) => {
        const name = (p.name || '').toLowerCase();
        const brand = (p.brand || '').toLowerCase();
        return cameraBrands.some((b) => brand.includes(b)) || name.includes('pro') || name.includes('ultra');
      });
    case 'gaming':
      return products.filter((p) => {
        const brand = (p.brand || '').toLowerCase();
        const name = (p.name || '').toLowerCase();
        return (
          gamingBrands.some((b) => name.includes(b) || brand.includes(b)) ||
          name.includes('gaming') ||
          brand.includes('snapdragon')
        );
      });
    case 'battery':
      return products.filter((p) => {
        const name = (p.name || '').toLowerCase();
        return batteryKeywords.some((k) => name.includes(k));
      });
    case 'student':
    case 'cheap':
      return products.filter((p) => getProductPrice(p) <= cheapThreshold);
    default:
      return products;
  }
}

export function formatProductList(products: Product[]): string {
  if (products.length === 0) return '';
  return products
    .slice(0, 3)
    .map((p) => `• ${p.name || ''} - ${formatProductPrice(p)}`)
    .join('\n');
}
