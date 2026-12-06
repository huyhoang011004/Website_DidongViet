import { Suspense } from 'react';
import type { Metadata } from 'next';
import CategoriesSection from '@/features/home/components/CategoriesSection';
import FlashSaleSection from '@/features/home/components/FlashSaleSection';
import ProductSection from '@/features/home/components/ProductSection';
import CustomerGallery from '@/features/home/components/CustomerGallery';
import BlogSection from '@/features/home/components/BlogSection';
import TradeInSection from '@/features/home/components/TradeInSection';
import {
  HorizontalBanner,
  GridBanners,
  PartnerLogos,
} from '@/features/home/components/PromoBanners';
import {
  getHomeBlogs,
  getHomeCategories,
  getHomeFlashSale,
  getHomeProducts,
  getHomeTradeInProducts,
} from '@/features/home/services/home.service';
import {
  filterAccessoryProducts,
  filterApplianceProducts,
  filterAudioProducts,
  filterIpadTabletProducts,
  filterIphoneProducts,
  filterMacbookLaptopProducts,
  filterOppoXiaomiProducts,
  filterSamsungProducts,
  filterSmartwatchProducts,
  filterUsedProducts,
} from '@/features/products/utils/product-filters';
import type { Product } from '@/types/product';

export const metadata: Metadata = {
  title: 'Di Động Việt - Hệ thống bán lẻ điện thoại, iPad, MacBook chính hãng',
  description:
    'Mua điện thoại iPhone, Samsung, Xiaomi, iPad, MacBook chính hãng giá tốt, hỗ trợ thu cũ đổi mới trợ giá cao và trả góp 0% tại Di Động Việt.',
};

function SectionSkeleton() {
  return (
    <div className='flex overflow-x-auto gap-3 pb-3 animate-pulse no-scrollbar'>
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className='bg-white dark:bg-slate-900 h-[260px] w-[160px] sm:w-[210px] shrink-0 rounded-xl border border-slate-100 dark:border-slate-800'
        />
      ))}
    </div>
  );
}

async function FlashSaleServerBlock() {
  const flashSaleCampaign = await getHomeFlashSale();
  const flashSaleProducts = flashSaleCampaign?.products ?? [];
  return (
    <FlashSaleSection
      loading={false}
      flashSaleCampaign={flashSaleCampaign}
      flashSaleProducts={flashSaleProducts}
    />
  );
}

async function TradeInServerBlock({ fallbackProducts }: { fallbackProducts: Product[] }) {
  const tradeInRes = await getHomeTradeInProducts();
  const tradeInProducts =
    tradeInRes.length > 0
      ? tradeInRes
      : fallbackProducts.filter((p) => (p.tradeInBonus ?? 0) > 0);
  return <TradeInSection loading={false} tradeInProducts={tradeInProducts} />;
}

async function BlogServerBlock() {
  const blogs = await getHomeBlogs(3);
  return <BlogSection loading={false} blogs={blogs} />;
}

export default async function ShopHomepage() {
  const [categories, allProducts] = await Promise.all([
    getHomeCategories(),
    getHomeProducts(100),
  ]);

  const getFallbackList = (list: Product[]) =>
    list.length > 0 ? list : allProducts.slice(0, 5);

  const iphoneProducts = getFallbackList(filterIphoneProducts(allProducts));
  const samsungProducts = getFallbackList(filterSamsungProducts(allProducts));
  const oppoXiaomiProducts = filterOppoXiaomiProducts(allProducts);
  const ipadTabletProducts = getFallbackList(filterIpadTabletProducts(allProducts));
  const macbookLaptopProducts = getFallbackList(filterMacbookLaptopProducts(allProducts));
  const usedProducts = getFallbackList(filterUsedProducts(allProducts));
  const smartwatchProducts = getFallbackList(filterSmartwatchProducts(allProducts));
  const accessoryProducts = getFallbackList(filterAccessoryProducts(allProducts));
  const audioProducts = getFallbackList(filterAudioProducts(allProducts));
  const applianceProducts = getFallbackList(filterApplianceProducts(allProducts));

  return (
    <div className='min-h-screen bg-slate-50 font-sans pb-12 space-y-6'>
      <CategoriesSection categories={categories} allProducts={allProducts} />

      <div className='max-w-[1400px] mx-auto px-[30px] space-y-8 py-2'>
        <HorizontalBanner />

        <Suspense fallback={<SectionSkeleton />}>
          <FlashSaleServerBlock />
        </Suspense>

        <Suspense fallback={<SectionSkeleton />}>
          <TradeInServerBlock fallbackProducts={allProducts} />
        </Suspense>

        <ProductSection
          title='iPhone Chính Hãng'
          products={iphoneProducts}
          themeColor='red'
          viewAllLink='/dien-thoai'
          tabs={['Xem tất cả', 'iPhone 16 Pro Max', 'iPhone 16 Pro', 'iPhone 16 Plus', 'iPhone 16']}
        />

        <ProductSection
          title='Samsung Galaxy Chính Hãng'
          products={samsungProducts}
          themeColor='blue'
          viewAllLink='/dien-thoai'
          tabs={['Xem tất cả', 'Galaxy S Series', 'Galaxy Z Series', 'Galaxy A Series']}
        />

        <ProductSection
          title='OPPO | Xiaomi | TECNO | realme | HONOR Chính Hãng'
          products={oppoXiaomiProducts}
          themeColor='purple'
          viewAllLink='/dien-thoai'
          tabs={['Xem tất cả', 'OPPO', 'Xiaomi', 'TECNO', 'Realme', 'Honor']}
        />

        <ProductSection
          title='iPad & Tablet'
          products={ipadTabletProducts}
          themeColor='blue'
          viewAllLink='/ipad'
          tabs={['Xem tất cả', 'iPad', 'Samsung Tab', 'Xiaomi Pad']}
        />

        <ProductSection
          title='Macbook & Laptop'
          products={macbookLaptopProducts}
          themeColor='slate'
          viewAllLink='/laptop'
          tabs={['Xem tất cả', 'MacBook', 'Asus', 'HP', 'Dell', 'Lenovo']}
        />

        <GridBanners />
        <HorizontalBanner />

        <ProductSection
          title='Máy cũ giá rẻ'
          products={usedProducts}
          themeColor='red'
          viewAllLink='/dien-thoai-cu'
          tabs={['Xem tất cả', 'Điện thoại', 'iPad & Tablet', 'Macbook & Laptop']}
        />

        <CustomerGallery />

        <ProductSection
          title='Phụ kiện công nghệ chính hãng'
          products={accessoryProducts}
          themeColor='purple'
          viewAllLink='/phu-kien'
          tabs={['Xem tất cả', 'Cáp sạc', 'Củ sạc', 'Pin sạc dự phòng']}
        />

        <ProductSection
          title='Smartwatch - Đồng hồ thông minh'
          products={smartwatchProducts}
          themeColor='amber'
          viewAllLink='/smartwatch'
          tabs={['Xem tất cả', 'Apple Watch', 'Galaxy Watch', 'Huawei Watch']}
        />

        <ProductSection
          title='Âm thanh - Loa & Tai nghe'
          products={audioProducts}
          themeColor='blue'
          viewAllLink='/phu-kien'
          tabs={['Xem tất cả', 'AirPods', 'Tai nghe Bluetooth', 'Loa Bluetooth']}
        />

        <ProductSection
          title='Gia dụng thông minh & Đời sống'
          products={applianceProducts}
          themeColor='amber'
          viewAllLink='/gia-dung'
          tabs={['Xem tất cả', 'Philips', 'Xiaomi', 'Bear']}
        />

        <Suspense fallback={<SectionSkeleton />}>
          <BlogServerBlock />
        </Suspense>

        <PartnerLogos />
      </div>
    </div>
  );
}
