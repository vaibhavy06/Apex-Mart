import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { cartService } from './cart.service';

export class WishlistService {
  private async getOrCreateWishlist(userId: string) {
    let wishlist = await prisma.wishlist.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                images: { orderBy: { order: 'asc' } },
                category: { select: { id: true, name: true, slug: true } },
                variants: true,
              },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!wishlist) {
      wishlist = await prisma.wishlist.create({
        data: { userId },
        include: {
          items: {
            include: {
              product: {
                include: {
                  images: { orderBy: { order: 'asc' } },
                  category: { select: { id: true, name: true, slug: true } },
                  variants: true,
                },
              },
            },
          },
        },
      });
    }

    return wishlist;
  }

  async getWishlist(userId: string) {
    const wishlist = await this.getOrCreateWishlist(userId);
    return wishlist.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      product: item.product,
      createdAt: item.createdAt,
    }));
  }

  async toggleWishlist(userId: string, productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId, isArchived: false },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const wishlist = await this.getOrCreateWishlist(userId);

    const existing = await prisma.wishlistItem.findFirst({
      where: {
        wishlistId: wishlist.id,
        productId,
      },
    });

    if (existing) {
      await prisma.wishlistItem.delete({ where: { id: existing.id } });
      return { inWishlist: false, message: 'Removed from wishlist' };
    } else {
      await prisma.wishlistItem.create({
        data: {
          wishlistId: wishlist.id,
          productId,
        },
      });
      return { inWishlist: true, message: 'Added to wishlist' };
    }
  }

  async moveToCart(userId: string, productId: string) {
    const product = await prisma.product.findUnique({
      where: { id: productId, isArchived: false },
      include: { variants: true },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Add to cart
    await cartService.addItem(userId, undefined, {
      productId: product.id,
      variantId: product.variants?.[0]?.id || null,
      quantity: 1,
    });

    // Remove from wishlist
    const wishlist = await this.getOrCreateWishlist(userId);
    await prisma.wishlistItem.deleteMany({
      where: { wishlistId: wishlist.id, productId },
    });

    return { message: 'Item moved to cart successfully' };
  }
}

export const wishlistService = new WishlistService();
