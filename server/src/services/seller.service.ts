import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateProductInput, UpdateProductInput } from '../validations/catalog.validation';

export class SellerService {
  private async getSellerProfile(userId: string) {
    const profile = await prisma.sellerProfile.findUnique({
      where: { userId },
    });

    if (!profile) {
      throw new AppError('Seller profile not found. Please register as a seller.', 403);
    }

    return profile;
  }

  async getSellerDashboard(userId: string) {
    const profile = await this.getSellerProfile(userId);

    const [productsCount, ordersCount, totalEarningsResult] = await Promise.all([
      prisma.product.count({
        where: { sellerId: profile.id, isArchived: false },
      }),
      prisma.order.count({
        where: {
          items: {
            some: { product: { sellerId: profile.id } },
          },
          status: { not: 'CANCELLED' },
        },
      }),
      prisma.orderItem.aggregate({
        where: {
          product: { sellerId: profile.id },
          order: { status: { not: 'CANCELLED' } },
        },
        _sum: { total: true },
      }),
    ]);

    const totalSales = totalEarningsResult._sum.total || 0;

    return {
      profile,
      metrics: {
        totalSales,
        totalOrders: ordersCount,
        activeProducts: productsCount,
        storeRating: profile.rating,
      },
    };
  }

  async getSellerProducts(userId: string) {
    const profile = await this.getSellerProfile(userId);

    return prisma.product.findMany({
      where: { sellerId: profile.id, isArchived: false },
      orderBy: { createdAt: 'desc' },
      include: {
        category: { select: { id: true, name: true } },
        images: { orderBy: { order: 'asc' } },
        variants: true,
      },
    });
  }

  async createSellerProduct(userId: string, data: CreateProductInput) {
    const profile = await this.getSellerProfile(userId);

    const slug = `${data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const discountPercentage =
      data.discountPrice && data.price > data.discountPrice
        ? ((data.price - data.discountPrice) / data.price) * 100
        : null;

    return prisma.product.create({
      data: {
        sellerId: profile.id,
        categoryId: data.categoryId,
        title: data.title,
        slug,
        description: data.description,
        shortDescription: data.shortDescription || null,
        brand: data.brand,
        price: data.price,
        discountPrice: data.discountPrice || null,
        discountPercentage,
        tags: JSON.stringify(data.tags || []),
        specs: data.specs ? JSON.stringify(data.specs) : null,
        images: {
          create: data.images.map((img, idx) => ({
            url: img.url,
            altText: img.altText || data.title,
            isPrimary: img.isPrimary || idx === 0,
            order: idx,
          })),
        },
        variants: data.variants && data.variants.length > 0
          ? {
              create: data.variants.map((v) => ({
                sku: v.sku,
                title: v.title,
                price: v.price,
                discountPrice: v.discountPrice || null,
                stock: v.stock,
                attributes: v.attributes ? JSON.stringify(v.attributes) : null,
                imageUrl: v.imageUrl || null,
              })),
            }
          : undefined,
      },
      include: {
        category: true,
        images: true,
        variants: true,
      },
    });
  }

  async updateSellerProduct(userId: string, productId: string, data: UpdateProductInput) {
    const profile = await this.getSellerProfile(userId);

    const product = await prisma.product.findFirst({
      where: { id: productId, sellerId: profile.id },
    });

    if (!product) {
      throw new AppError('Product not found or unauthorized', 404);
    }

    const price = data.price !== undefined ? data.price : product.price;
    const discountPrice = data.discountPrice !== undefined ? data.discountPrice : product.discountPrice;
    const discountPercentage =
      discountPrice && price > discountPrice
        ? ((price - discountPrice) / price) * 100
        : null;

    return prisma.product.update({
      where: { id: productId },
      data: {
        title: data.title,
        description: data.description,
        shortDescription: data.shortDescription,
        brand: data.brand,
        price: data.price,
        discountPrice: data.discountPrice,
        discountPercentage,
        categoryId: data.categoryId,
        tags: data.tags ? JSON.stringify(data.tags) : undefined,
        specs: data.specs ? JSON.stringify(data.specs) : undefined,
      },
      include: {
        category: true,
        images: true,
        variants: true,
      },
    });
  }

  async deleteSellerProduct(userId: string, productId: string) {
    const profile = await this.getSellerProfile(userId);

    const product = await prisma.product.findFirst({
      where: { id: productId, sellerId: profile.id },
    });

    if (!product) {
      throw new AppError('Product not found or unauthorized', 404);
    }

    // Soft-archive product
    await prisma.product.update({
      where: { id: productId },
      data: { isArchived: true },
    });

    return { message: 'Product archived successfully' };
  }

  async getSellerOrders(userId: string) {
    const profile = await this.getSellerProfile(userId);

    return prisma.order.findMany({
      where: {
        items: {
          some: { product: { sellerId: profile.id } },
        },
      },
      orderBy: { createdAt: 'desc' },
      include: {
        shippingAddress: true,
        items: {
          where: { product: { sellerId: profile.id } },
          include: {
            product: { select: { id: true, title: true, images: { take: 1 } } },
          },
        },
        payments: true,
      },
    });
  }
}

export const sellerService = new SellerService();
