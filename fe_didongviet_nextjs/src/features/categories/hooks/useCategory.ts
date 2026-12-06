import { useState, useEffect, useRef } from 'react';
import {
  fetchCategoryInfo,
  fetchCategoryProducts,
  fetchAllProductsForBrands,
} from '@/features/categories/actions/category-actions';
import { categorySeoData } from '@/features/categories/data/category-seo';
import type { Category, Product } from '@/types/product';

export interface CategoryInitialData {
  category?: Category | null;
  products?: Product[];
  totalProducts?: number;
  totalPages?: number;
  availableBrands?: string[];
}

export function useCategory(slug: string, initialData?: CategoryInitialData) {
  const [category, setCategory] = useState<Category | null>(initialData?.category ?? null);
  const [products, setProducts] = useState<Product[]>(initialData?.products ?? []);
  const [loading, setLoading] = useState(!initialData?.products);
  const [loadingMore, setLoadingMore] = useState(false);

  const [brandFilter, setBrandFilter] = useState('all');
  const [priceSort, setPriceSort] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(initialData?.totalPages ?? 1);
  const [totalProducts, setTotalProducts] = useState(initialData?.totalProducts ?? 0);
  const [availableBrands, setAvailableBrands] = useState<string[]>(initialData?.availableBrands ?? []);
  const hasInitialProducts = useRef((initialData?.products?.length ?? 0) > 0);

  const [showFullSeo, setShowFullSeo] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);
  const limitPerPage = 10;

  useEffect(() => {
    if (!slug || initialData?.category) return;

    async function fetchCategoryInfoData() {
      const catRes = await fetchCategoryInfo(slug);
      if (catRes?.success) {
        setCategory(catRes.data);
      } else {
        const catName = slug
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' ');
        setCategory({
          _id: slug,
          name: catName,
          slug,
          description: `Khám phá các dòng sản phẩm ${catName} chính hãng chất lượng cao.`,
        });
      }

      const allProdsRes = await fetchAllProductsForBrands(slug);
      if (allProdsRes?.success) {
        const prods: Product[] = allProdsRes.products || allProdsRes.data || [];
        const distinctBrands = Array.from(new Set(prods.map((p) => p.brand).filter(Boolean)));
        setAvailableBrands(distinctBrands);
      }
    }

    fetchCategoryInfoData();
  }, [slug, initialData?.category]);

  useEffect(() => {
    if (!slug) return;
    if (hasInitialProducts.current && brandFilter === 'all' && priceSort === 'newest' && currentPage === 1) {
      hasInitialProducts.current = false;
      return;
    }

    async function loadProductsData() {
      if (currentPage === 1) setLoading(true);
      else setLoadingMore(true);

      const res = await fetchCategoryProducts(slug, currentPage, limitPerPage, brandFilter, priceSort);

      if (res?.success) {
        const newProducts = res.products || res.data || [];
        setProducts((prev) => (currentPage === 1 ? newProducts : [...prev, ...newProducts]));
        setTotalPages(res.totalPages || 1);
        setTotalProducts(res.totalProducts || 0);
      } else if (currentPage === 1) {
        setProducts([]);
      }
      setLoading(false);
      setLoadingMore(false);
    }

    loadProductsData();
  }, [slug, brandFilter, priceSort, currentPage]);

  const handleBrandChange = (brand: string) => {
    setBrandFilter(brand);
    setCurrentPage(1);
  };

  const handleSortChange = (sort: string) => {
    setPriceSort(sort);
    setCurrentPage(1);
  };

  const loadMoreProducts = () => {
    if (currentPage < totalPages) setCurrentPage((prev) => prev + 1);
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const currentSeo = categorySeoData[slug] || {
    seoTitle: `${category?.name || 'Ngành Hàng'} Chính Hãng, Rẻ Hơn Các Loại Rẻ`,
    toc: [
      `Thông tin chung về ${category?.name || 'sản phẩm'}`,
      `Tại sao nên mua ${category?.name || 'sản phẩm'} chính hãng tại Di Động Việt?`,
    ],
    content: `
      <h3>Thông tin chung về ${category?.name || 'sản phẩm'}</h3>
      <p>Các dòng sản phẩm thuộc danh mục ${category?.name || 'sản phẩm'} chính hãng luôn mang lại độ tin cậy tuyệt đối và công nghệ tiên tiến nhất đến cho người dùng.</p>
      <h3>Tại sao nên mua ${category?.name || 'sản phẩm'} chính hãng tại Di Động Việt?</h3>
      <p>Di Động Việt mang đến cho khách hàng trải nghiệm mua sắm vượt trội với mức giá "Rẻ hơn các loại rẻ", hỗ trợ bảo hành chính hãng đầy đủ, trả góp 0% và Thu cũ đổi mới trợ giá cao.</p>
    `,
    faqs: [
      {
        q: `Mua ${category?.name || 'sản phẩm'} tại Di Động Việt có được bảo hành chính hãng không?`,
        a: `Tất cả các sản phẩm thuộc danh mục ${category?.name || 'ngành hàng'} bán ra tại Di Động Việt đều là hàng chính hãng 100%, có hóa đơn đầy đủ và được bảo hành chính hãng theo đúng quy định của nhà sản xuất.`,
      },
      {
        q: 'Di Động Việt có hỗ trợ giao hàng tận nơi không?',
        a: 'Di Động Việt hỗ trợ giao hàng nhanh toàn quốc, miễn phí giao hàng cho thành viên D.Member hoặc đơn hàng đạt giá trị tối thiểu theo quy định.',
      },
    ],
  };

  return {
    category,
    products,
    loading,
    loadingMore,
    brandFilter,
    priceSort,
    currentPage,
    totalPages,
    totalProducts,
    availableBrands,
    showFullSeo,
    setShowFullSeo,
    openFaqIndex,
    setOpenFaqIndex,
    limitPerPage,
    handleBrandChange,
    handleSortChange,
    loadMoreProducts,
    toggleFaq,
    currentSeo,
  };
}
