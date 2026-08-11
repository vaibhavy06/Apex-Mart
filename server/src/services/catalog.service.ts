import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { ProductQueryInput, CreateProductInput, UpdateProductInput } from '../validations/catalog.validation';
import { Prisma } from '@prisma/client';

export class CatalogService {
  async getProducts(params: ProductQueryInput) {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      minRating,
      inStock,
      sortBy = 'featured',
    } = params;

    const skip = (page - 1) * limit;
    const where: Prisma.ProductWhereInput = {
      isArchived: false,
    };

    // Category filter (supports category slug or id, including child categories)
    if (category) {
      const categoryRecord = await prisma.category.findFirst({
        where: {
          OR: [{ slug: category }, { id: category }],
        },
        include: { children: true },
      });

      if (categoryRecord) {
        const categoryIds = [categoryRecord.id, ...categoryRecord.children.map((c) => c.id)];
        where.categoryId = { in: categoryIds };
      }
    }

    // Brand filter (supports comma-separated list)
    if (brand) {
      const brands = brand.split(',').map((b) => b.trim());
      where.brand = { in: brands };
    }

    // Price range filter
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    // Rating filter
    if (minRating !== undefined) {
      where.rating = { gte: minRating };
    }

    // Full-Text / Fuzzy Search
    if (search && search.trim()) {
      const searchTerm = search.trim();
      where.OR = [
        { title: { contains: searchTerm } },
        { description: { contains: searchTerm } },
        { brand: { contains: searchTerm } },
        { tags: { contains: searchTerm } },
      ];
    }

    // In Stock filter
    if (inStock) {
      where.variants = {
        some: { stock: { gt: 0 } },
      };
    }

    // Sorting Order
    let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
    if (sortBy === 'price-asc') {
      orderBy = { price: 'asc' };
    } else if (sortBy === 'price-desc') {
      orderBy = { price: 'desc' };
    } else if (sortBy === 'rating') {
      orderBy = { rating: 'desc' };
    } else if (sortBy === 'newest') {
      orderBy = { createdAt: 'desc' };
    } else if (sortBy === 'featured') {
      orderBy = { isFeatured: 'desc' };
    }

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
          seller: {
            select: { id: true, storeName: true, rating: true },
          },
          images: {
            orderBy: { order: 'asc' },
          },
          variants: {
            select: {
              id: true,
              sku: true,
              title: true,
              price: true,
              discountPrice: true,
              stock: true,
              attributes: true,
            },
          },
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async getProductBySlug(slug: string) {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug }, { id: slug }],
        isArchived: false,
      },
      include: {
        category: {
          include: {
            parent: true,
          },
        },
        seller: {
          select: {
            id: true,
            storeName: true,
            storeDescription: true,
            storeLogo: true,
            rating: true,
            isVerified: true,
          },
        },
        images: {
          orderBy: { order: 'asc' },
        },
        variants: {
          orderBy: { price: 'asc' },
        },
        reviews: {
          where: { status: 'APPROVED' },
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
            images: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Fetch related products in the same category
    const relatedProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isArchived: false,
      },
      take: 4,
      include: {
        images: { where: { isPrimary: true }, take: 1 },
        category: { select: { id: true, name: true, slug: true } },
      },
    });

    return {
      ...product,
      relatedProducts,
    };
  }

  async getFeaturedProducts(limit = 8) {
    return prisma.product.findMany({
      where: { isFeatured: true, isArchived: false },
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { order: 'asc' } },
        variants: true,
      },
      orderBy: { rating: 'desc' },
    });
  }

  async getTrendingProducts(limit = 8) {
    return prisma.product.findMany({
      where: { isTrending: true, isArchived: false },
      take: limit,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        images: { orderBy: { order: 'asc' } },
        variants: true,
      },
      orderBy: { numReviews: 'desc' },
    });
  }

  async getCategories() {
    return prisma.category.findMany({
      where: { parentId: null },
      include: {
        children: {
          include: {
            _count: { select: { products: true } },
          },
        },
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    });
  }

  async getCategoryBySlug(slug: string) {
    const category = await prisma.category.findFirst({
      where: { OR: [{ slug }, { id: slug }] },
      include: {
        parent: true,
        children: {
          include: {
            _count: { select: { products: true } },
          },
        },
        _count: { select: { products: true } },
      },
    });

    if (!category) {
      throw new AppError('Category not found', 404);
    }

    return category;
  }

  async getFilterOptions(categorySlug?: string) {
    let where: Prisma.ProductWhereInput = { isArchived: false };

    if (categorySlug) {
      const categoryRecord = await prisma.category.findFirst({
        where: { OR: [{ slug: categorySlug }, { id: categorySlug }] },
        include: { children: true },
      });
      if (categoryRecord) {
        where.categoryId = {
          in: [categoryRecord.id, ...categoryRecord.children.map((c) => c.id)],
        };
      }
    }

    const [brands, priceAggregate] = await Promise.all([
      prisma.product.findMany({
        where,
        select: { brand: true },
        distinct: ['brand'],
      }),
      prisma.product.aggregate({
        where,
        _min: { price: true },
        _max: { price: true },
      }),
    ]);

    return {
      brands: brands.map((b) => b.brand).sort(),
      minPrice: priceAggregate._min.price || 0,
      maxPrice: priceAggregate._max.price || 200000,
    };
  }
}

export const catalogService = new CatalogService();
