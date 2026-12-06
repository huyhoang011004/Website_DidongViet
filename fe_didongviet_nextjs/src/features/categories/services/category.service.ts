import { serverFetchJson } from '@/lib/server-fetch';
import type { ApiResponse, PaginatedResponse } from '@/types/common';
import type { Category, Product } from '@/types/product';

export interface CategoryProductsResult {
  products: Product[];
  total: number;
  totalPages: number;
  page: number;
}

export async function getCategoryBySlug(slug: string): Promise<Category | null> {
  const res = await serverFetchJson<ApiResponse<Category>>(
    `/categories/slug/${encodeURIComponent(slug)}`,
    { revalidate: 300, tags: ['categories', `category-${slug}`] },
  );
  return res?.data ?? null;
}

export async function getCategoryProducts(params: {
  slug: string;
  page?: number;
  limit?: number;
  brand?: string;
  sort?: string;
}): Promise<CategoryProductsResult> {
  const { slug, page = 1, limit = 20, brand = '', sort = 'newest' } = params;
  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    brand,
    sort,
  });

  const res = await serverFetchJson<PaginatedResponse<Product>>(
    `/products/category/${encodeURIComponent(slug)}?${query.toString()}`,
    { revalidate: 300, tags: ['products', `category-${slug}`] },
  );

  const products = Array.isArray(res?.products)
    ? res.products
    : Array.isArray(res?.data)
      ? res.data
      : [];
  const total = res?.totalProducts ?? res?.total ?? res?.pagination?.total ?? products.length;
  const totalPages = res?.totalPages ?? res?.pagination?.totalPages ?? Math.max(1, Math.ceil(total / limit));

  return { products, total, totalPages, page };
}

export async function getCategoryBrands(slug: string): Promise<string[]> {
  const res = await serverFetchJson<PaginatedResponse<Product>>(
    `/products/category/${encodeURIComponent(slug)}?limit=100`,
    { revalidate: 300, tags: ['products', `category-${slug}`] },
  );
  const products = Array.isArray(res?.products)
    ? res.products
    : Array.isArray(res?.data)
      ? res.data
      : [];
  const brands = new Set<string>();
  for (const item of products) {
    if (item.brand) brands.add(item.brand);
  }
  return Array.from(brands);
}
