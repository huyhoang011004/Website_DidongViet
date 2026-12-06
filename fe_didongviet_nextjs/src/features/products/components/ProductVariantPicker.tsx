'use client';

import { Layers } from 'lucide-react';
import type { ProductVariant } from '@/types/product';

interface ProductVariantPickerProps {
  variants: ProductVariant[];
  selectedVariantIdx: number;
  setSelectedVariantIdx: (idx: number) => void;
  setActiveImage: (url: string) => void;
}

const formatVND = (num: number) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export default function ProductVariantPicker({
  variants,
  selectedVariantIdx,
  setSelectedVariantIdx,
  setActiveImage,
}: ProductVariantPickerProps) {
  if (!variants || variants.length === 0) return null;

  const activeVariant = variants[selectedVariantIdx] ?? variants[0];
  const ramRoms = Array.from(
    new Set(
      variants
        .filter((v) => v.ram !== undefined && v.rom !== undefined)
        .map((v) => `${v.ram}/${v.rom}`),
    ),
  );
  const colors = Array.from(new Set(variants.map((v) => v.color)));
  const currentRamRom = `${activeVariant.ram}/${activeVariant.rom}`;
  const currentColor = activeVariant.color;

  const updateImageForVariant = (v: ProductVariant) => {
    if (!v.variantImage) return;
    const imgUrl = v.variantImage.startsWith('http') ? v.variantImage : `${API_BASE}${v.variantImage}`;
    setActiveImage(imgUrl);
  };

  const handleSelectRamRom = (rr: string) => {
    let matchIdx = variants.findIndex((v) => `${v.ram}/${v.rom}` === rr && v.color === currentColor);
    if (matchIdx === -1) {
      matchIdx = variants.findIndex((v) => `${v.ram}/${v.rom}` === rr);
    }
    if (matchIdx !== -1) {
      setSelectedVariantIdx(matchIdx);
      updateImageForVariant(variants[matchIdx]);
    }
  };

  const handleSelectColor = (col: string) => {
    let matchIdx = variants.findIndex((v) => v.color === col && `${v.ram}/${v.rom}` === currentRamRom);
    if (matchIdx === -1) {
      matchIdx = variants.findIndex((v) => v.color === col);
    }
    if (matchIdx !== -1) {
      setSelectedVariantIdx(matchIdx);
      updateImageForVariant(variants[matchIdx]);
    }
  };

  return (
    <div className='space-y-3.5'>
      {ramRoms.length > 0 && ramRoms[0] !== 'undefined/undefined' && (
        <div className='space-y-1.5'>
          <span className='text-[10px] font-black text-slate-800 uppercase block tracking-wider flex items-center gap-1.5'>
            <Layers size={12} className='text-didongviet-red' />
            <span>Chọn cấu hình / dung lượng</span>
          </span>
          <div className='flex flex-wrap gap-2'>
            {ramRoms.map((rr) => {
              const isSelected = rr === currentRamRom;
              const matching = variants.filter((v) => `${v.ram}/${v.rom}` === rr);
              const minValPrice = Math.min(...matching.map((v) => Number(v.salePrice ?? v.price ?? 0)));

              return (
                <button
                  key={rr}
                  onClick={() => handleSelectRamRom(rr)}
                  className={`px-3 py-2 rounded-lg border text-left cursor-pointer transition-all text-xs font-bold flex flex-col justify-between min-w-[100px] ${
                    isSelected
                      ? 'border-didongviet-red bg-red-50/20 text-didongviet-red shadow-2xs'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{rr}</span>
                  <span className='text-[9px] font-semibold text-slate-400 font-mono mt-0.5'>
                    Từ {formatVND(minValPrice)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className='space-y-1.5'>
        <span className='text-[10px] font-black text-slate-800 uppercase block tracking-wider flex items-center gap-1.5'>
          <div className='h-3 w-3 rounded-full bg-gradient-to-tr from-red-500 via-green-500 to-blue-500 shadow-3xs' />
          <span>Chọn màu sắc</span>
        </span>
        <div className='flex flex-wrap gap-2'>
          {colors.map((col) => {
            const isSelected = col === currentColor;
            const matching = variants.filter((v) => v.color === col);
            const minValPrice = Math.min(...matching.map((v) => Number(v.salePrice ?? v.price ?? 0)));

            return (
              <button
                key={col}
                onClick={() => handleSelectColor(col)}
                className={`px-3 py-2 rounded-lg border text-left cursor-pointer transition-all text-xs font-bold flex flex-col justify-between min-w-[100px] ${
                  isSelected
                    ? 'border-didongviet-red bg-red-50/20 text-didongviet-red shadow-2xs'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span>{col}</span>
                <span className='text-[9px] font-semibold text-slate-400 font-mono mt-0.5'>
                  {formatVND(minValPrice)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
