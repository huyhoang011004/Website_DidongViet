import { z } from 'zod';

export const createAccountSchema = z.object({
  name: z.string().trim().min(2, 'Họ và tên tối thiểu 2 ký tự'),
  phone: z
    .string()
    .trim()
    .min(9, 'Số điện thoại không hợp lệ')
    .max(15, 'Số điện thoại tối đa 15 ký tự'),
  role: z.enum(['user', 'staff', 'admin']),
  email: z.string().trim().email('Địa chỉ email không hợp lệ'),
  password: z.string().min(6, 'Mật khẩu tối thiểu 6 ký tự'),
});

export type CreateAccountFormValues = z.infer<typeof createAccountSchema>;

export const editAccountSchema = z.object({
  name: z.string().trim().min(2, 'Họ và tên tối thiểu 2 ký tự'),
  phone: z
    .string()
    .trim()
    .min(9, 'Số điện thoại không hợp lệ')
    .max(15, 'Số điện thoại tối đa 15 ký tự'),
  role: z.enum(['user', 'staff', 'admin']),
  email: z.string().trim().email('Địa chỉ email không hợp lệ'),
  address: z.string().optional(),
  isDeleted: z.boolean(),
});

export type EditAccountFormValues = z.infer<typeof editAccountSchema>;
