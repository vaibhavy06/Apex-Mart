import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { cartService } from './cart.service';
import { addressService } from './address.service';
import { CheckoutSummaryInput } from '../validations/address.validation';

export class CheckoutService {
  async getCheckoutSummary(userId: string, input: CheckoutSummaryInput) {
    const { addressId, shippingMethod = 'STANDARD', couponCode } = input;

    // 1. Verify Address
    const address = await addressService.getAddressById(userId, addressId);

    // 2. Fetch User Cart
    const cart = await cartService.getCart(userId);
    if (!cart.items || cart.items.length === 0) {
      throw new AppError('Your shopping cart is empty', 400);
    }

    // 3. Verify Stock for every item
    for (const item of cart.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId, isArchived: false },
        include: { variants: true },
      });

      if (!product) {
        throw new AppError(`Product "${item.product.title}" is no longer available`, 400);
      }

      if (item.variantId) {
        const variant = product.variants.find((v) => v.id === item.variantId);
        if (!variant || variant.stock < item.quantity) {
          throw new AppError(
            `Insufficient stock for "${item.product.title}" (${variant?.title || 'Variant'}). Only ${variant?.stock || 0} left.`,
            400
          );
        }
      }
    }

    // 4. Calculate Shipping Fees
    const baseShipping = cart.subtotal >= 499 ? 0 : 40;
    const expressSurcharge = shippingMethod === 'EXPRESS' ? 99 : 0;
    const shippingFee = baseShipping + expressSurcharge;

    // 5. Calculate Taxes & Final Total
    const subtotal = cart.subtotal;
    const discount = cart.discount;
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round(taxableAmount * 0.05); // 5% GST
    const total = taxableAmount + shippingFee + tax;

    // 6. Estimated Delivery Date
    const estimatedDays = shippingMethod === 'EXPRESS' ? 1 : 3;
    const estimatedDeliveryDate = new Date(Date.now() + estimatedDays * 24 * 60 * 60 * 1000);

    return {
      cartId: cart.id,
      address,
      items: cart.items,
      itemCount: cart.itemCount,
      shippingMethod,
      estimatedDeliveryDate,
      breakdown: {
        subtotal,
        discount,
        appliedCoupon: cart.appliedCoupon,
        baseShipping,
        expressSurcharge,
        shippingFee,
        tax,
        total,
      },
    };
  }
}

export const checkoutService = new CheckoutService();
