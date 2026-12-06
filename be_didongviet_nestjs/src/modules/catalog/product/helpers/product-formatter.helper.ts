import { calculateDiscountedPrice } from '../../../../common/utils/discount.helper';
import { Product } from '../schemas/product.schema';

export interface InventoryItemShape {
  branch: string;
  stock: number;
}

export interface VariantWithInventory {
  _id?: unknown;
  variantImage?: string | null;
  color: string;
  ram?: string;
  rom?: string;
  price: number;
  salePrice?: number;
  importPrice?: number;
  sku: string;
  inventory: InventoryItemShape[];
}

export interface FormattedProduct extends Omit<Product, 'variants'> {
  variants: VariantWithInventory[];
  finalPrice?: number;
  supportTrial?: boolean;
  totalStock?: number;
  priceRange?: { min: number; max: number } | null;
  imageUrl?: string | null;
}

export function formatProductWithInventories(product: Product): FormattedProduct {
  const inventories = product.inventories ?? [];
  const variants: VariantWithInventory[] = (product.variants ?? []).map((variant) => {
    const matched = inventories.filter((inv) => inv.sku === variant.sku);
    return {
      ...variant,
      inventory: matched.map((inv) => {
        const branchRef =
          typeof inv.branch === 'object' && inv.branch !== null && '_id' in inv.branch
            ? inv.branch._id
            : inv.branch;
        return {
          branch: String(branchRef),
          stock: inv.stock ?? 0,
        };
      }),
    };
  });

  return {
    ...product,
    variants,
  };
}

export function resolveProductImageUrl(
  images: Product['images'] | undefined,
  baseUrl: string,
): string | null {
  if (!images || images.length === 0) {
    return null;
  }
  const thumbImg = images.find((img) => img.isThumbnail);
  const target = thumbImg ?? images[0];
  const rawUrl = target?.url;
  if (!rawUrl) {
    return null;
  }
  return rawUrl.startsWith('http') ? rawUrl : `${baseUrl}${rawUrl}`;
}

export function computePriceRange(
  variants: VariantWithInventory[],
): { min: number; max: number } | null {
  const prices = variants.map((v) => v.salePrice ?? v.price ?? 0).filter((p) => p > 0);
  if (prices.length === 0) {
    return null;
  }
  return {
    min: Math.min(...prices),
    max: Math.max(...prices),
  };
}

export function formatProductResponse(
  product: Product,
  userInfo: { isDMember?: boolean } | null = null,
): FormattedProduct {
  const formatted = formatProductWithInventories(product);
  const prices = formatted.variants.map((v) => v.salePrice ?? v.price ?? 0).filter((p) => p > 0);
  const basePrice = prices.length > 0 ? Math.min(...prices) : 0;

  const finalPrice = userInfo
    ? calculateDiscountedPrice(basePrice, {
        isDMember: Boolean(userInfo.isDMember),
        dMemberDiscountRate: formatted.discountDMember ?? 1,
        tradeInBonus: formatted.tradeInBonus ?? 0,
      })
    : basePrice;

  return {
    ...formatted,
    finalPrice,
    supportTrial: Boolean(formatted.isUsed),
  };
}

export function formatProductListResponse(
  products: Product[],
  branchId?: string,
  baseUrl = 'http://localhost:5000',
): FormattedProduct[] {
  return products.map((product) => {
    const withInv = formatProductWithInventories(product);
    const variants = withInv.variants;

    const totalStock = branchId
      ? variants.reduce((total, variant) => {
          const branchInv = variant.inventory.find((inv) => inv.branch === branchId);
          return total + (branchInv ? branchInv.stock : 0);
        }, 0)
      : variants.reduce(
          (total, variant) =>
            total + variant.inventory.reduce((sum, inv) => sum + (inv.stock ?? 0), 0),
          0,
        );

    return {
      ...withInv,
      totalStock,
      priceRange: computePriceRange(variants),
      imageUrl: resolveProductImageUrl(product.images, baseUrl),
    };
  });
}
