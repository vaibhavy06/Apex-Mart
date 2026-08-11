import { z } from 'zod';
import { AddressType } from '../types/enums';

export const createAddressSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  phone: z.string().min(10, 'Valid 10-digit phone number required'),
  streetAddress: z.string().min(5, 'Street address is required'),
  apartment: z.string().optional().nullable(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().regex(/^\d{6}$/, 'Postal code must be a 6-digit PIN code'),
  country: z.string().default('India'),
  addressType: z.nativeEnum(AddressType).default(AddressType.HOME),
  isDefault: z.boolean().default(false),
});

export const updateAddressSchema = createAddressSchema.partial();

export const checkoutSummarySchema = z.object({
  addressId: z.string().uuid('Valid address ID required'),
  shippingMethod: z.enum(['STANDARD', 'EXPRESS']).default('STANDARD'),
  couponCode: z.string().optional().nullable(),
});

export type CreateAddressInput = z.infer<typeof createAddressSchema>;
export type UpdateAddressInput = z.infer<typeof updateAddressSchema>;
export type CheckoutSummaryInput = z.infer<typeof checkoutSummarySchema>;
