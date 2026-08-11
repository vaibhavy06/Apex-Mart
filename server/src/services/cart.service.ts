import { prisma } from '../config/prisma';
import { redis } from '../config/redis';
import { AppError } from '../middleware/errorHandler';
import { AddToCartInput, SyncCartInput } from '../validations/cart.validation';

export class CartService {
  private async getOrCreateCart(userId?: string, sessionId?: string) {
    if (!userId && !sessionId) {
      throw new AppError('Either user authentication or session ID is required', 400);
    }

    let cart = await prisma.cart.findFirst({
      where: userId ? { userId } : { sessionId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { where: { isPrimary: true }, take: 1 },
                category: { select: { id: true, name: true, slug: true } },
              },
            },
            variant: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          ...(userId ? { userId } : { sessionId }),
        },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: { where: { isPrimary: true }, take: 1 },
                  category: { select: { id: true, name: true, slug: true } },
                },
              },
              variant: true,
            },
          },
        },
      });
    }

    return cart;
  }

  private async calculateTotals(cart: any, couponCode?: string | null) {
    let subtotal = 0;
    const items = cart.items.map((item: any) => {
      const price =
        item.variant?.discountPrice ||
        item.variant?.price ||
        item.product.discountPrice ||
        item.product.price;
      const total = price * item.quantity;
      subtotal += total;

      return {
        id: item.id,
        productId: item.productId,
        variantId: item.variantId,
        quantity: item.quantity,
        price,
        total,
        product: {
          id: item.product.id,
          title: item.product.title,
          slug: item.product.slug,
          brand: item.product.brand,
          imageUrl: item.product.images?.[0]?.url || '',
          category: item.product.category,
        },
        variant: item.variant
          ? {
              id: item.variant.id,
              sku: item.variant.sku,
              title: item.variant.title,
              attributes: item.variant.attributes,
              stock: item.variant.stock,
            }
          : null,
      };
    });

    let discount = 0;
    let appliedCoupon: any = null;

    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase() },
      });

      if (coupon && coupon.isActive && new Date() <= coupon.validUntil) {
        if (!coupon.minOrderValue || subtotal >= coupon.minOrderValue) {
          if (coupon.discountType === 'PERCENTAGE') {
            discount = (subtotal * coupon.discountValue) / 100;
            if (coupon.maxDiscount && discount > coupon.maxDiscount) {
              discount = coupon.maxDiscount;
            }
          } else {
            discount = coupon.discountValue;
          }
          discount = Math.min(discount, subtotal);
          appliedCoupon = {
            code: coupon.code,
            description: coupon.description,
            discountType: coupon.discountType,
            discountValue: coupon.discountValue,
            savedAmount: discount,
          };
        }
      }
    }

    const shippingFee = subtotal === 0 || subtotal >= 499 ? 0 : 40; // Free delivery over ₹499
    const taxableAmount = Math.max(0, subtotal - discount);
    const tax = Math.round(taxableAmount * 0.05); // 5% GST
    const total = taxableAmount + shippingFee + tax;

    return {
      id: cart.id,
      items,
      itemCount: items.reduce((sum: number, it: any) => sum + it.quantity, 0),
      subtotal,
      discount,
      shippingFee,
      tax,
      total,
      appliedCoupon,
    };
  }

  async getCart(userId?: string, sessionId?: string) {
    const cart = await this.getOrCreateCart(userId, sessionId);
    const couponKey = `cart:coupon:${userId || sessionId}`;
    const couponCode = await redis.get(couponKey);

    return this.calculateTotals(cart, couponCode);
  }

  async addItem(userId?: string, sessionId?: string, data?: AddToCartInput) {
    if (!data) throw new AppError('Item data required', 400);
    const { productId, variantId, quantity = 1 } = data;

    // Check Product & Stock availability
    const product = await prisma.product.findUnique({
      where: { id: productId, isArchived: false },
      include: { variants: true },
    });

    if (!product) {
      throw new AppError('Product not found or unavailable', 404);
    }

    let availableStock = product.variants.length > 0
      ? product.variants.reduce((sum, v) => sum + v.stock, 0)
      : 50;
    let unitPrice = product.discountPrice || product.price;

    if (variantId) {
      const variant = product.variants.find((v) => v.id === variantId);
      if (!variant) throw new AppError('Product variant not found', 404);
      availableStock = variant.stock;
      unitPrice = variant.discountPrice || variant.price;
    }

    const cart = await this.getOrCreateCart(userId, sessionId);

    // Check if item already exists in cart
    const existingItem = await prisma.cartItem.findFirst({
      where: {
        cartId: cart.id,
        productId,
        variantId: variantId || null,
      },
    });

    const newQuantity = existingItem ? existingItem.quantity + quantity : quantity;
    if (newQuantity > availableStock) {
      throw new AppError(
        `Only ${availableStock} units available in stock. You currently requested ${newQuantity}.`,
        400
      );
    }

    if (existingItem) {
      await prisma.cartItem.update({
        where: { id: existingItem.id },
        data: {
          quantity: newQuantity,
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId,
          variantId: variantId || null,
          quantity,
        },
      });
    }

    return this.getCart(userId, sessionId);
  }

  async updateItem(userId?: string, sessionId?: string, cartItemId?: string, quantity?: number) {
    if (!cartItemId || quantity === undefined) {
      throw new AppError('Cart item ID and quantity are required', 400);
    }

    const cart = await this.getOrCreateCart(userId, sessionId);

    const item = await prisma.cartItem.findFirst({
      where: { id: cartItemId, cartId: cart.id },
      include: { variant: true, product: true },
    });

    if (!item) {
      throw new AppError('Cart item not found', 404);
    }

    if (quantity <= 0) {
      await prisma.cartItem.delete({ where: { id: item.id } });
      return this.getCart(userId, sessionId);
    }

    const availableStock = item.variant ? item.variant.stock : 50;
    if (quantity > availableStock) {
      throw new AppError(`Only ${availableStock} units available in stock`, 400);
    }

    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity },
    });

    return this.getCart(userId, sessionId);
  }

  async removeItem(userId?: string, sessionId?: string, cartItemId?: string) {
    if (!cartItemId) throw new AppError('Cart item ID required', 400);

    const cart = await this.getOrCreateCart(userId, sessionId);

    await prisma.cartItem.deleteMany({
      where: { id: cartItemId, cartId: cart.id },
    });

    return this.getCart(userId, sessionId);
  }

  async clearCart(userId?: string, sessionId?: string) {
    const cart = await this.getOrCreateCart(userId, sessionId);
    await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });

    const couponKey = `cart:coupon:${userId || sessionId}`;
    await redis.del(couponKey);

    return this.getCart(userId, sessionId);
  }

  async applyCoupon(userId?: string, sessionId?: string, code?: string) {
    if (!code) throw new AppError('Coupon code is required', 400);

    const coupon = await prisma.coupon.findUnique({
      where: { code: code.toUpperCase() },
    });

    if (!coupon || !coupon.isActive) {
      throw new AppError('Invalid or inactive coupon code', 400);
    }

    if (new Date() > coupon.validUntil) {
      throw new AppError('This coupon code has expired', 400);
    }

    if (coupon.usageLimit && coupon.usageCount >= coupon.usageLimit) {
      throw new AppError('This coupon code has reached its maximum usage limit', 400);
    }

    const couponKey = `cart:coupon:${userId || sessionId}`;
    await redis.set(couponKey, coupon.code, 'EX', 24 * 60 * 60);

    const cart = await this.getCart(userId, sessionId);
    if (!cart.appliedCoupon) {
      throw new AppError(
        `Coupon requires a minimum order value of ₹${coupon.minOrderValue || 0}`,
        400
      );
    }

    return cart;
  }

  async removeCoupon(userId?: string, sessionId?: string) {
    const couponKey = `cart:coupon:${userId || sessionId}`;
    await redis.del(couponKey);
    return this.getCart(userId, sessionId);
  }

  async syncCart(userId: string, input: SyncCartInput) {
    const userCart = await this.getOrCreateCart(userId);

    for (const item of input.items) {
      const product = await prisma.product.findUnique({
        where: { id: item.productId, isArchived: false },
        include: { variants: true },
      });

      if (!product) continue;

      const variant = item.variantId
        ? product.variants.find((v) => v.id === item.variantId)
        : null;

      const unitPrice = variant?.discountPrice || variant?.price || product.discountPrice || product.price;

      const existing = await prisma.cartItem.findFirst({
        where: {
          cartId: userCart.id,
          productId: item.productId,
          variantId: item.variantId || null,
        },
      });

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: {
            quantity: existing.quantity + item.quantity,
          },
        });
      } else {
        await prisma.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: item.productId,
            variantId: item.variantId || null,
            quantity: item.quantity,
          },
        });
      }
    }

    return this.getCart(userId);
  }
}

export const cartService = new CartService();
