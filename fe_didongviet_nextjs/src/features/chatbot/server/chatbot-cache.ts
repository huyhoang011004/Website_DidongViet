import type { Blog } from '@/types/blog';
import type { Product } from '@/types/product';

const BACKEND_URL = (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000') + '/api/v1';
const CACHE_TTL = 5 * 60 * 1000;

let productsCache: Product[] = [];
let blogsCache: Blog[] = [];
let lastFetchProducts = 0;
let lastFetchBlogs = 0;

export async function getProductsFromDB(): Promise<Product[]> {
  const now = Date.now();
  if (productsCache.length > 0 && now - lastFetchProducts < CACHE_TTL) {
    return productsCache;
  }
  try {
    const res = await fetch(`${BACKEND_URL}/products?limit=200&isActive=true`, {
      signal: AbortSignal.timeout(5000),
    });
    const data = await res.json();
    const list = data.products || data.data || [];
    if (Array.isArray(list) && list.length > 0) {
      productsCache = list as Product[];
      lastFetchProducts = now;
    }
    return productsCache;
  } catch (e) {
    console.error('Fetch products error:', e);
    return productsCache;
  }
}

export async function getBlogsFromDB(): Promise<Blog[]> {
  const now = Date.now();
  if (blogsCache.length > 0 && now - lastFetchBlogs < CACHE_TTL) {
    return blogsCache;
  }
  try {
    const res = await fetch(`${BACKEND_URL}/blogs?limit=10`, {
      signal: AbortSignal.timeout(5000),
    });
    const data = await res.json();
    const list = data.blogs || data.data || [];
    if (Array.isArray(list) && list.length > 0) {
      blogsCache = list as Blog[];
      lastFetchBlogs = now;
    }
    return blogsCache;
  } catch (e) {
    console.error('Fetch blogs error:', e);
    return blogsCache;
  }
}
