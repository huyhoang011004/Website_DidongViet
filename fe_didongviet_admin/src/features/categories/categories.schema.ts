import { z } from 'zod';

export const categoryFormSchema = z.object({
  name: z.string().trim().min(1, 'Tên danh mục không được để trống'),
  description: z.string().optional(),
  image: z.string().optional(),
  parentCategory: z.string().nullable(),
  brandsText: z.string().optional(),
  displayOrder: z.number().int().min(0, 'Thứ tự phải >= 0'),
  isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof categoryFormSchema>;
