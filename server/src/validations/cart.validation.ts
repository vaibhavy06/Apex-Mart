import { z } from 'zod';

export const addToCartSchema = z.object({
  productId: z.string().uuid('Valid product ID required'),
  variantId: z.string().uuid('Valid variant ID required').optional().nullable(),
  quantity: z.number().int().min(1, 'Quantity must be at least 1').default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0, 'Quantity cannot be negative'),
});

export const applyCouponSchema = z.object({
  code: z.string().min(2, 'Coupon code is required').toUpperCase(),
});

export const syncCartSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      variantId: z.string().uuid().optional().nullable(),
      quantity: z.number().int().positive(),
    })
  ),
});

export type AddToCartInput = z.infer<typeof addToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof updateCartItemSchema>;
export type ApplyCouponInput = z.infer<typeof applyCouponSchema>;
export type SyncCartInput = z.infer<typeof syncCartSchema>;
