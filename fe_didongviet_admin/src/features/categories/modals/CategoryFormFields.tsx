import { useMemo } from 'react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Category } from '@/types';
import type { CategoryFormValues } from '../categories.schema';
import { getCategoryParentId } from '../categories.types';
import { CategorySelectDropdown } from '../components/CategorySelectDropdown';

interface CategoryFormFieldsProps {
  categoriesData: Category[];
  selectedCategory?: Category | null;
  register: UseFormRegister<CategoryFormValues>;
  errors: FieldErrors<CategoryFormValues>;
  parentCategory: string | null;
  onParentChange: (id: string | null) => void;
  isActive: boolean;
  onActiveChange: (active: boolean) => void;
}

export function CategoryFormFields({
  categoriesData,
  selectedCategory,
  register,
  errors,
  parentCategory,
  onParentChange,
  isActive,
  onActiveChange,
}: CategoryFormFieldsProps) {
  const validCategoriesData = useMemo(() => {
    if (!selectedCategory) return categoriesData;

    const forbiddenIds = new Set<string>([selectedCategory._id]);
    const findChildren = (parentId: string) => {
      categoriesData
        .filter((c) => String(getCategoryParentId(c)) === String(parentId))
        .forEach((child) => {
          forbiddenIds.add(child._id);
          findChildren(child._id);
        });
    };
    findChildren(selectedCategory._id);

    return categoriesData.filter((cat) => !forbiddenIds.has(cat._id));
  }, [categoriesData, selectedCategory]);

  return (
    <div className="space-y-4 flex-1 overflow-y-auto text-sm">
      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
          Tên Danh Mục
        </Label>
        <Input
          placeholder="Ví dụ: iPhone 17 Series"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('name')}
        />
        {errors.name && <p className="text-xs text-red-500">{errors.name.message}</p>}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
          Mô tả ngành hàng
        </Label>
        <Input
          placeholder="Thiết bị di động đỉnh cao từ nhà Táo..."
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('description')}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
          Đường dẫn Ảnh danh mục (URL)
        </Label>
        <Input
          placeholder="Ví dụ: https://example.com/image.png"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('image')}
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
          Danh mục cha
        </Label>
        <CategorySelectDropdown
          categoriesData={validCategoriesData}
          value={parentCategory || 'root'}
          onChange={(id) => onParentChange(id === 'root' ? null : id)}
          showSpecialOptions={false}
          showNoneOption
        />
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
          Thương hiệu (Ngăn cách bằng dấu phẩy)
        </Label>
        <Input
          placeholder="Ví dụ: Apple, Samsung, Xiaomi"
          className="py-5 rounded-xl border-slate-200 text-sm"
          {...register('brandsText')}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            Thứ tự hiển thị
          </Label>
          <Input
            type="number"
            className="py-5 rounded-xl border-slate-200 text-sm"
            {...register('displayOrder', { valueAsNumber: true })}
          />
          {errors.displayOrder && (
            <p className="text-xs text-red-500">{errors.displayOrder.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-500 uppercase tracking-wide">
            Kích hoạt ngay
          </Label>
          <select
            value={isActive ? 'true' : 'false'}
            onChange={(e) => onActiveChange(e.target.value === 'true')}
            className="w-full h-10 px-3 border border-slate-200 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-xs md:text-sm outline-none font-bold text-slate-600 dark:text-slate-300"
          >
            <option value="true">Hiển thị trên Menu</option>
            <option value="false">Ẩn tạm thời</option>
          </select>
        </div>
      </div>
    </div>
  );
}
