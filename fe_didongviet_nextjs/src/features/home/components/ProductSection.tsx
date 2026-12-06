'use client';

import { useState, useRef } from 'react';
import Link from 'next/link';
import { ArrowRight, ShoppingBag, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Category, Product } from '@/types/product';
import ProductCard from './ProductCard';

interface ProductSectionProps {
  title: string;
  products: Product[];
  loading?: boolean;
  viewAllLink?: string;
  themeColor?: 'red' | 'blue' | 'purple' | 'amber' | 'slate';
  tabs?: string[];
}

const INDICATOR_COLORS = {
  red: 'bg-didongviet-red',
  blue: 'bg-blue-600',
  purple: 'bg-purple-600',
  amber: 'bg-amber-500',
  slate: 'bg-slate-700',
} as const;

const TEXT_COLORS = {
  red: 'hover:text-didongviet-red',
  blue: 'hover:text-blue-600',
  purple: 'hover:text-purple-600',
  amber: 'hover:text-amber-500',
  slate: 'hover:text-slate-700',
} as const;

function matchTab(product: Product, tabName: string): boolean {
  if (tabName === 'Xem tất cả' || !tabName) return true;

  const pName = product.name.toLowerCase();
  const pBrand = product.brand?.toLowerCase() || '';
  const tabLower = tabName.toLowerCase();
  const cat = typeof product.category === 'object' && product.category !== null ? (product.category as Category) : null;
  const catName = cat?.name?.toLowerCase() || '';
  const catSlug = cat?.slug?.toLowerCase() || '';

  if (tabLower === 'galaxy z series' || tabLower === 'galaxy z fold/flip' || tabLower === 'galaxy z') {
    return pName.includes('fold') || pName.includes('flip') || pName.includes('z fold') || pName.includes('z flip');
  }
  if (tabLower === 'galaxy s series' || tabLower === 'galaxy s') {
    return pName.includes('galaxy s') || (pBrand.includes('samsung') && pName.includes(' s2'));
  }
  if (tabLower === 'galaxy a series' || tabLower === 'galaxy a') {
    return pName.includes('galaxy a') || (pBrand.includes('samsung') && pName.includes(' a5')) || pName.includes(' a3') || pName.includes(' a1');
  }
  if (tabLower === 'macbook') return pName.includes('macbook');
  if (tabLower === 'ipad') return pName.includes('ipad');
  if (tabLower === 'điện thoại') return catName.includes('điện thoại') || catSlug.includes('dien-thoai');
  if (tabLower === 'ipad & tablet' || tabLower === 'tablet') {
    return pName.includes('ipad') || pName.includes('tablet') || catName.includes('ipad') || catName.includes('tablet');
  }
  if (tabLower === 'macbook & laptop' || tabLower === 'laptop') {
    return (pName.includes('macbook') || pName.includes('laptop') || catName.includes('laptop') || catName.includes('macbook')) && !pName.includes('ipad');
  }

  const keywords = tabLower
    .replace('series', '')
    .replace('chính hãng', '')
    .trim()
    .split(/\s+/)
    .filter((k) => k.length > 0);

  return keywords.every((kw) => pName.includes(kw) || pBrand.includes(kw));
}

export default function ProductSection({
  title,
  products,
  loading = false,
  viewAllLink = '/dien-thoai',
  themeColor = 'slate',
  tabs,
}: ProductSectionProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedTab, setSelectedTab] = useState(tabs && tabs.length > 0 ? tabs[0] : 'Xem tất cả');
  const activeTab = tabs && tabs.length > 0 ? (tabs.includes(selectedTab) ? selectedTab : tabs[0]) : 'Xem tất cả';

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const scrollAmount = clientWidth * 0.75;
      scrollRef.current.scrollTo({
        left: direction === 'left' ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  const displayProducts = products.filter((p) => matchTab(p, activeTab));

  return (
    <section className='space-y-4'>
      <div className='flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-3'>
        <div className='flex items-center gap-2 flex-shrink-0'>
          <div className={`h-1 w-3.5 rounded-full ${INDICATOR_COLORS[themeColor]}`} />
          <h2 className='text-sm sm:text-base font-black text-slate-800 dark:text-white uppercase tracking-tight'>
            {title}
          </h2>
        </div>

        {tabs && tabs.length > 0 ? (
          <div className='flex items-center gap-1.5 overflow-x-auto no-scrollbar max-w-full pb-1 sm:pb-0'>
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setSelectedTab(tab)}
                className={`px-3 py-1 text-[10px] font-bold rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                  activeTab === tab
                    ? 'border-didongviet-red bg-red-50 text-didongviet-red dark:bg-red-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        ) : (
          <Button
            asChild
            variant='ghost'
            size='sm'
            className='text-[10px] text-slate-500 dark:text-slate-400 font-bold hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer h-7'
          >
            <Link href={viewAllLink} className='flex items-center gap-1'>
              <span>Xem tất cả</span>
              <ArrowRight size={11} />
            </Link>
          </Button>
        )}
      </div>

      {loading ? (
        <div className='flex overflow-x-auto gap-3 pb-3 animate-pulse no-scrollbar'>
          {[...Array(5)].map((_, i) => (
            <div
              key={i}
              className='bg-white dark:bg-slate-900 h-[260px] w-[160px] sm:w-[210px] shrink-0 rounded-xl border border-slate-100 dark:border-slate-800'
            />
          ))}
        </div>
      ) : displayProducts.length === 0 ? (
        <div className='text-center py-10 text-gray-400 border border-dashed border-gray-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 w-full'>
          <ShoppingBag size={30} className='mx-auto text-gray-300 mb-2' />
          <p className='text-[11px] font-semibold'>Không tìm thấy sản phẩm phù hợp ở mục này.</p>
        </div>
      ) : (
        <div className='relative group/slider'>
          <button
            onClick={() => scroll('left')}
            className='absolute left-[-14px] top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-white dark:bg-slate-800 shadow-md border border-slate-100 dark:border-slate-750 flex items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-all opacity-0 group-hover/slider:opacity-100 hover:scale-110 shadow-slate-200 dark:shadow-none'
          >
            <ChevronLeft size={16} className='text-slate-600 dark:text-slate-300' />
          </button>

          <div
            ref={scrollRef}
            className='flex overflow-x-auto gap-3 pb-3 scrollbar-thin scroll-smooth snap-x snap-mandatory pr-2'
          >
            {displayProducts.map((p) => (
              <ProductCard key={p._id} product={p} hoverColorClass={TEXT_COLORS[themeColor]} />
            ))}
          </div>

          <button
            onClick={() => scroll('right')}
            className='absolute right-[-14px] top-1/2 -translate-y-1/2 z-20 h-8 w-8 rounded-full bg-white dark:bg-slate-800 shadow-md border border-slate-100 dark:border-slate-750 flex items-center justify-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700 transition-all opacity-0 group-hover/slider:opacity-100 hover:scale-110 shadow-slate-200 dark:shadow-none'
          >
            <ChevronRight size={16} className='text-slate-600 dark:text-slate-300' />
          </button>
        </div>
      )}
    </section>
  );
}
