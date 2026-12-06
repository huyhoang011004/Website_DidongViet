import { Suspense } from 'react';
import type { Metadata } from 'next';
import TradeInClient from '@/features/home/components/trade-in/TradeInClient';
import { getHomeProducts, getHomeTradeInProducts } from '@/features/home/services/home.service';

export const metadata: Metadata = {
  title: 'Thu cũ đổi mới - Trợ giá đến 5 triệu | Di Động Việt',
  description:
    'Chương trình Thu cũ đổi mới tại Di Động Việt: định giá nhanh 10 phút, trợ giá lên đời iPhone, Samsung, MacBook cao nhất thị trường.',
};

async function TradeInServerContent() {
  const tradeInProducts = await getHomeTradeInProducts();
  const initialProducts =
    tradeInProducts.length > 0
      ? tradeInProducts
      : (await getHomeProducts(100)).filter((p) => (p.tradeInBonus ?? 0) > 0);

  return <TradeInClient initialProducts={initialProducts} />;
}

export default function TradeInPage() {
  return (
    <Suspense
      fallback={
        <div className='min-h-screen bg-slate-50 flex flex-col items-center justify-center p-8'>
          <div className='h-12 w-12 animate-spin rounded-full border-3 border-didongviet-red border-t-transparent' />
          <p className='mt-3 text-xs font-medium text-slate-500'>Đang tải sản phẩm Thu cũ đổi mới...</p>
        </div>
      }
    >
      <TradeInServerContent />
    </Suspense>
  );
}
