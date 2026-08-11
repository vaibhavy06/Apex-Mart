import { z } from 'zod';

export const createRazorpayOrderSchema = z.object({
  addressId: z.string().uuid('Valid address ID required'),
  shippingMethod: z.enum(['STANDARD', 'EXPRESS']).default('STANDARD'),
  couponCode: z.string().optional().nullable(),
});

export const verifyRazorpayPaymentSchema = z.object({
  razorpayOrderId: z.string().min(1, 'Razorpay Order ID is required'),
  razorpayPaymentId: z.string().min(1, 'Razorpay Payment ID is required'),
  razorpaySignature: z.string().min(1, 'Razorpay Signature is required'),
  addressId: z.string().uuid(),
  shippingMethod: z.enum(['STANDARD', 'EXPRESS']).default('STANDARD'),
  couponCode: z.string().optional().nullable(),
});

export const createStripeIntentSchema = z.object({
  addressId: z.string().uuid('Valid address ID required'),
  shippingMethod: z.enum(['STANDARD', 'EXPRESS']).default('STANDARD'),
  couponCode: z.string().optional().nullable(),
});

export const confirmCodOrderSchema = z.object({
  addressId: z.string().uuid('Valid address ID required'),
  shippingMethod: z.enum(['STANDARD', 'EXPRESS']).default('STANDARD'),
  couponCode: z.string().optional().nullable(),
});

export type CreateRazorpayOrderInput = z.infer<typeof createRazorpayOrderSchema>;
export type VerifyRazorpayPaymentInput = z.infer<typeof verifyRazorpayPaymentSchema>;
export type CreateStripeIntentInput = z.infer<typeof createStripeIntentSchema>;
export type ConfirmCodOrderInput = z.infer<typeof confirmCodOrderSchema>;
