import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateReviewInput, UpdateReviewInput } from '../validations/review.validation';
import { Role } from '../types/enums';

export class ReviewService {
  private async recalculateProductRating(productId: string) {
    const aggregate = await prisma.review.aggregate({
      where: { productId, status: 'APPROVED' },
      _avg: { rating: true },
      _count: { id: true },
    });

    const averageRating = aggregate._avg.rating ? Math.round(aggregate._avg.rating * 10) / 10 : 0.0;
    const numReviews = aggregate._count.id;

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: averageRating,
        numReviews,
      },
    });

    return { averageRating, numReviews };
  }

  async getProductReviews(productId: string, page = 1, limit = 10) {
    const skip = (page - 1) * limit;

    const [total, reviews] = await Promise.all([
      prisma.review.count({ where: { productId, status: 'APPROVED' } }),
      prisma.review.findMany({
        where: { productId, status: 'APPROVED' },
        skip,
        take: limit,
        orderBy: [{ isVerifiedPurchase: 'desc' }, { helpfulCount: 'desc' }, { createdAt: 'desc' }],
        include: {
          user: {
            select: { id: true, name: true, avatarUrl: true },
          },
          images: true,
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      reviews,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async createReview(userId: string, input: CreateReviewInput) {
    const product = await prisma.product.findUnique({
      where: { id: input.productId, isArchived: false },
    });

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    // Check if user already reviewed this product
    const existing = await prisma.review.findFirst({
      where: { productId: input.productId, userId },
    });

    if (existing) {
      throw new AppError('You have already submitted a review for this product', 400);
    }

    // Check if user is a verified buyer of this product
    const verifiedOrder = await prisma.order.findFirst({
      where: {
        userId,
        items: {
          some: { productId: input.productId },
        },
        status: { in: ['CONFIRMED', 'SHIPPED', 'DELIVERED'] },
      },
    });

    const isVerifiedPurchase = !!verifiedOrder;

    const review = await prisma.review.create({
      data: {
        userId,
        productId: input.productId,
        rating: input.rating,
        title: input.title,
        comment: input.comment,
        isVerifiedPurchase,
        status: 'APPROVED', // Auto-approved for verified user flow
        images: input.images && input.images.length > 0
          ? {
              create: input.images.map((url) => ({ url })),
            }
          : undefined,
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        images: true,
      },
    });

    // Recalculate product rating and total reviews
    await this.recalculateProductRating(input.productId);

    return review;
  }

  async updateReview(userId: string, reviewId: string, input: UpdateReviewInput) {
    const existing = await prisma.review.findFirst({
      where: { id: reviewId, userId },
    });

    if (!existing) {
      throw new AppError('Review not found or unauthorized', 404);
    }

    const updated = await prisma.review.update({
      where: { id: reviewId },
      data: {
        rating: input.rating,
        title: input.title,
        comment: input.comment,
      },
      include: {
        user: { select: { id: true, name: true, avatarUrl: true } },
        images: true,
      },
    });

    await this.recalculateProductRating(existing.productId);

    return updated;
  }

  async deleteReview(userId: string, reviewId: string, userRole?: Role) {
    const where: any = { id: reviewId };
    if (userRole !== Role.ADMIN) {
      where.userId = userId;
    }

    const existing = await prisma.review.findFirst({ where });
    if (!existing) {
      throw new AppError('Review not found or unauthorized', 404);
    }

    await prisma.review.delete({ where: { id: reviewId } });
    await this.recalculateProductRating(existing.productId);

    return { message: 'Review deleted successfully' };
  }

  async markHelpful(reviewId: string) {
    const existing = await prisma.review.findUnique({
      where: { id: reviewId },
    });

    if (!existing) {
      throw new AppError('Review not found', 404);
    }

    return prisma.review.update({
      where: { id: reviewId },
      data: {
        helpfulCount: { increment: 1 },
      },
    });
  }
}

export const reviewService = new ReviewService();
