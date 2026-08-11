import { z } from 'zod';
import { Role, DiscountType } from '../types/enums';

export const updateUserRoleSchema = z.object({
  role: z.nativeEnum(Role),
});

export const createCouponSchema = z.object({
  code: z.string().min(3, 'Coupon code must be at least 3 characters').toUpperCase(),
  description: z.string().min(5, 'Description required'),
  discountType: z.nativeEnum(DiscountType),
  discountValue: z.number().positive('Discount value must be positive'),
  minOrderValue: z.number().nonnegative().optional(),
  maxDiscount: z.number().positive().optional(),
  validUntil: z.string().transform((val) => new Date(val)),
  usageLimit: z.number().int().positive().optional(),
});

export type UpdateUserRoleInput = z.infer<typeof updateUserRoleSchema>;
export type CreateCouponInput = z.infer<typeof createCouponSchema>;
