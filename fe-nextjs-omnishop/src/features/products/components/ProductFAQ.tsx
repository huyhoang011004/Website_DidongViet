'use client';

import { ChevronDown } from 'lucide-react';
import { useState } from 'react';
import Link from 'next/link';
import type { Product } from '@/types/product';

interface ProductFAQProps {
    product: Product;
    enableTradeIn?: boolean;
}

export default function ProductFAQ({ product, enableTradeIn = false }: ProductFAQProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(null);

    // FAQ data mặc định cho các sản phẩm
    const defaultFAQs = [
        {
            q: `${product?.name} có bảo hành chính hãng không?`,
            a: `Có! Sản phẩm ${product?.name} bán tại OmniShop đều là hàng chính hãng 100% với bảo hành chính thức từ nhà sản xuất trong ${product?.warrantyPeriod || '12 tháng'}. Bạn có thể mang máy bảo hành tại bất kỳ trung tâm bảo hành ủy quyền nào.`,
        },
        {
            q: 'Tôi có thể thanh toán qua những phương thức nào?',
            a: 'Cửa hàng hỗ trợ thanh toán linh hoạt qua tiền mặt khi nhận hàng (COD), chuyển khoản ngân hàng hoặc các cổng thanh toán trực tuyến.',
        },
        ...(enableTradeIn
            ? [{
                q: 'Chương trình Thu cũ đổi mới (Trade-in) có áp dụng cho sản phẩm này không?',
                a: 'Có! Bạn có thể mang sản phẩm cũ đến cửa hàng để được định giá và hỗ trợ trợ giá khi nâng cấp sản phẩm mới.',
            }]
            : []),
        {
            q: 'Sản phẩm này có cam kết chính hãng 100% không?',
            a: `Tuyệt đối! Tất cả sản phẩm bán ra tại OmniShop đều là hàng chính hãng 100%, có hóa đơn đầy đủ và được bảo hành theo đúng quy định của nhà sản xuất. Nếu phát hiện hàng giả, OmniShop cam kết hoàn tiền 100% hoặc đổi sản phẩm mới.`,
        },
        {
            q: 'OmniShop có hỗ trợ giao hàng tận nơi không?',
            a: 'OmniShop hỗ trợ giao hàng nhanh toàn quốc, miễn phí giao hàng cho thành viên D.Member hoặc đơn hàng đạt giá trị tối thiểu theo quy định. Vui lòng liên hệ hotline 1800.6018 để được hỗ trợ cụ thể.',
        },
        {
            q: 'Làm sao để tham gia chương trình D.Member của OmniShop?',
            a: 'Chương trình D.Member hoàn toàn miễn phí. Bạn chỉ cần có tài khoản tại OmniShop và mua lần đầu tiên là sẽ được tự động kích hoạt. Thành viên D.Member sẽ được giảm thêm 1% trên mọi đơn hàng và nhiều ưu đãi khác.',
        },
    ];

    return (
        <div className='bg-white rounded-2xl p-5 md:p-6 border border-slate-100 shadow-xs space-y-3'>
            <div className='flex items-center gap-2 border-b border-slate-100 pb-3'>
                <div className='h-1 w-3.5 bg-purple-500 rounded-full' />
                <h3 className='text-xs font-black text-slate-800 uppercase tracking-tight'>
                    Câu hỏi thường gặp
                </h3>
            </div>

            <div className='space-y-2'>
                {defaultFAQs.map((faq, idx) => (
                    <div
                        key={idx}
                        className='border border-slate-100 rounded-lg overflow-hidden hover:border-slate-200 transition-colors'
                    >
                        <button
                            onClick={() => setOpenIndex(openIndex === idx ? null : idx)}
                            className='w-full px-4 py-3 flex items-start gap-3 hover:bg-slate-50 transition-colors text-left group'
                        >
                            <ChevronDown
                                size={16}
                                className={`mt-0.5 text-slate-400 shrink-0 transition-transform duration-300 ${openIndex === idx ? 'rotate-180' : ''
                                    }`}
                            />
                            <span className='text-xs font-bold text-slate-800 group-hover:text-primary transition-colors'>
                                {faq.q}
                            </span>
                        </button>

                        {openIndex === idx && (
                            <div className='px-4 py-3 bg-slate-50/50 border-t border-slate-100'>
                                <p className='text-xs text-slate-600 leading-relaxed font-medium whitespace-pre-line'>
                                    {faq.a}
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            <div className='pt-2 text-center'>
                <p className='text-[10px] text-slate-500'>
                    Bạn có câu hỏi khác?{' '}
                    <Link href='/contact' className='text-primary font-bold hover:underline'>
                        Liên hệ hỗ trợ
                    </Link>
                </p>
            </div>
        </div>
    );
}
