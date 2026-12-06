import { useFieldArray, useFormContext } from 'react-hook-form';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { VoucherFormInput } from '../voucher.schema';

interface VoucherFormFieldsComponentProps {
  showStatusSelect?: boolean;
}

export function VoucherFormFieldsComponent({
  showStatusSelect = false,
}: VoucherFormFieldsComponentProps) {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<VoucherFormInput>();

  const discountType = watch('discountType');
  const isHSSVOnly = watch('isHSSVOnly');
  const isActive = watch('isActive');

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'hssvTiers',
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Mã Voucher (In Hoa)
        </Label>
        <Input
          placeholder="VÍ DỤ: DDV500K"
          className="py-5 rounded-xl border-slate-200 text-sm font-mono uppercase"
          {...register('code')}
        />
        {errors.code && (
          <p className="text-xs text-red-500">{errors.code.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Loại ưu đãi
        </Label>
        <select
          className="w-full py-2.5 px-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:border-didongviet-red"
          {...register('discountType')}
        >
          <option value="fixed">Giảm giá tiền cố định</option>
          <option value="percentage">Phần trăm hóa đơn</option>
          <option value="hssv_tiered">Dành riêng cho Học sinh SV</option>
        </select>
      </div>

      <div className="space-y-1.5 md:col-span-2">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Mô tả nội dung
        </Label>
        <Input
          placeholder="Giảm ngay 500K cho toàn bộ iPhone..."
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('description')}
        />
        {errors.description && (
          <p className="text-xs text-red-500">{errors.description.message}</p>
        )}
      </div>

      {discountType !== 'hssv_tiered' ? (
        <>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-500 uppercase">
              Mức giảm {discountType === 'percentage' ? '(%)' : '(VNĐ)'}
            </Label>
            <Input
              type="number"
              placeholder={discountType === 'percentage' ? '10' : '200000'}
              className="py-5 rounded-xl border-slate-200 text-sm"
              {...register('discountValue')}
            />
            {errors.discountValue && (
              <p className="text-xs text-red-500">
                {errors.discountValue.message}
              </p>
            )}
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs font-bold text-slate-500 uppercase">
              Giảm tối đa (Nếu là %)
            </Label>
            <Input
              type="number"
              placeholder="500000"
              className="py-5 rounded-xl border-slate-200 text-sm"
              {...register('maxDiscount')}
            />
            {errors.maxDiscount && (
              <p className="text-xs text-red-500">{errors.maxDiscount.message}</p>
            )}
          </div>
        </>
      ) : (
        <div className="md:col-span-2 space-y-3 bg-purple-50/50 dark:bg-purple-950/20 p-3 rounded-xl border border-purple-100 dark:border-purple-900/50">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-purple-700 dark:text-purple-400">
              Cấu hình tầng giảm HSSV
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-xs text-purple-600 font-bold hover:bg-purple-100 cursor-pointer gap-1"
              onClick={() => append({ minOrderValue: 0, discountAmount: 0 })}
            >
              <Plus size={14} /> Thêm tầng
            </Button>
          </div>

          {fields.map((field, idx) => (
            <div
              key={field.id}
              className="grid grid-cols-1 md:grid-cols-2 gap-3 items-start"
            >
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">
                  Đơn tối thiểu (VNĐ)
                </span>
                <Input
                  type="number"
                  className="py-2 h-9 rounded-lg border-slate-200 text-xs"
                  {...register(`hssvTiers.${idx}.minOrderValue`)}
                />
              </div>
              <div className="space-y-1 relative">
                <span className="text-[10px] font-bold text-slate-400 block uppercase">
                  Số tiền giảm (VNĐ)
                </span>
                <Input
                  type="number"
                  className="py-2 h-9 rounded-lg border-slate-200 text-xs pr-8"
                  {...register(`hssvTiers.${idx}.discountAmount`)}
                />
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(idx)}
                    className="absolute right-2 bottom-2 text-red-500 cursor-pointer"
                    aria-label="Xóa tầng"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            </div>
          ))}
          {errors.hssvTiers && (
            <p className="text-xs text-red-500">{errors.hssvTiers.message}</p>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Giá trị đơn tối thiểu (VNĐ)
        </Label>
        <Input
          type="number"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('minOrderAmount')}
        />
        {errors.minOrderAmount && (
          <p className="text-xs text-red-500">{errors.minOrderAmount.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Chỉ riêng HSSV áp dụng?
        </Label>
        <select
          value={isHSSVOnly ? 'true' : 'false'}
          onChange={(e) => setValue('isHSSVOnly', e.target.value === 'true')}
          className="w-full py-2.5 px-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:border-didongviet-red"
        >
          <option value="false">Tất cả khách hàng</option>
          <option value="true">Chỉ HSSV đã duyệt thẻ</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Tổng lượt phát hành
        </Label>
        <Input
          type="number"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('usageLimit')}
        />
        {errors.usageLimit && (
          <p className="text-xs text-red-500">{errors.usageLimit.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Lượt dùng / Khách hàng
        </Label>
        <Input
          type="number"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('maxUsagePerUser')}
        />
        {errors.maxUsagePerUser && (
          <p className="text-xs text-red-500">
            {errors.maxUsagePerUser.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Ngày bắt đầu
        </Label>
        <Input
          type="date"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('startDate')}
        />
        {errors.startDate && (
          <p className="text-xs text-red-500">{errors.startDate.message}</p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase">
          Ngày hết hạn
        </Label>
        <Input
          type="date"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('expiryDate')}
        />
        {errors.expiryDate && (
          <p className="text-xs text-red-500">{errors.expiryDate.message}</p>
        )}
      </div>

      {showStatusSelect && (
        <div className="space-y-1.5 md:col-span-2">
          <Label className="text-xs font-bold text-slate-500 uppercase">
            Trạng thái hoạt động
          </Label>
          <select
            value={isActive !== false ? 'true' : 'false'}
            onChange={(e) => setValue('isActive', e.target.value === 'true')}
            className="w-full py-2.5 px-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-sm outline-none focus:border-didongviet-red"
          >
            <option value="true">Đang kích hoạt</option>
            <option value="false">Tạm khóa</option>
          </select>
        </div>
      )}
    </div>
  );
}
