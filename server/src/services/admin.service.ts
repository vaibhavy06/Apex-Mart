import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { CreateCouponInput } from '../validations/admin.validation';
import { Role } from '../types/enums';

export class AdminService {
  async getAdminMetrics() {
    const [
      totalRevenueResult,
      totalOrders,
      totalCustomers,
      totalProducts,
      lowStockVariants,
    ] = await Promise.all([
      prisma.order.aggregate({
        where: { status: { not: 'CANCELLED' } },
        _sum: { totalAmount: true },
      }),
      prisma.order.count(),
      prisma.user.count({ where: { role: Role.CUSTOMER } }),
      prisma.product.count({ where: { isArchived: false } }),
      prisma.productVariant.count({
        where: { stock: { lte: 10 } },
      }),
    ]);

    const totalRevenue = totalRevenueResult._sum.totalAmount || 0;

    return {
      totalRevenue,
      totalOrders,
      totalCustomers,
      totalProducts,
      lowStockCount: lowStockVariants,
    };
  }

  async getSalesAnalytics(days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: startDate },
        status: { not: 'CANCELLED' },
      },
      select: {
        totalAmount: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });

    // Group by Day
    const dayMap: Record<string, { date: string; revenue: number; orders: number }> = {};

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dayMap[key] = { date: key, revenue: 0, orders: 0 };
    }

    orders.forEach((ord) => {
      const key = new Date(ord.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dayMap[key]) {
        dayMap[key].revenue += ord.totalAmount;
        dayMap[key].orders += 1;
      }
    });

    return Object.values(dayMap);
  }

  async getAllUsers() {
    return prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatarUrl: true,
        createdAt: true,
        _count: {
          select: {
            orders: true,
            reviews: true,
          },
        },
        sellerProfile: {
          select: {
            id: true,
            storeName: true,
            rating: true,
          },
        },
      },
    });
  }

  async updateUserRole(targetUserId: string, newRole: Role) {
    const user = await prisma.user.findUnique({
      where: { id: targetUserId },
      include: { sellerProfile: true },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // If promoting to SELLER and no sellerProfile exists, auto-create one
    if (newRole === Role.SELLER && !user.sellerProfile) {
      await prisma.sellerProfile.create({
        data: {
          userId: user.id,
          storeName: `${user.name}'s Enterprise Store`,
          storeDescription: 'Official verified merchant on ApexMart',
        },
      });
    }

    return prisma.user.update({
      where: { id: targetUserId },
      data: { role: newRole },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
    });
  }

  async getAllCoupons() {
    return prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async createCoupon(data: CreateCouponInput) {
    const existing = await prisma.coupon.findUnique({
      where: { code: data.code.toUpperCase() },
    });

    if (existing) {
      throw new AppError(`Coupon code "${data.code}" already exists`, 400);
    }

    return prisma.coupon.create({
      data: {
        code: data.code.toUpperCase(),
        description: data.description,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minOrderValue: data.minOrderValue || null,
        maxDiscount: data.maxDiscount || null,
        validUntil: data.validUntil,
        usageLimit: data.usageLimit || null,
      },
    });
  }
}

export const adminService = new AdminService();
