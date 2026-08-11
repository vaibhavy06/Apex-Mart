import { prisma } from '../config/prisma';
import { AppError } from '../middleware/errorHandler';
import { OrderQueryInput, CancelOrderInput, UpdateOrderStatusInput } from '../validations/order.validation';
import { OrderStatus, Role } from '../types/enums';
import { getSocketIO } from '../config/socket';

export class OrderService {
  async getUserOrders(userId: string, params: OrderQueryInput) {
    const { page = 1, limit = 10, status } = params;
    const skip = (page - 1) * limit;

    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          items: {
            include: {
              product: {
                select: {
                  id: true,
                  title: true,
                  slug: true,
                  images: { where: { isPrimary: true }, take: 1 },
                },
              },
            },
          },
          shippingAddress: true,
          payments: { take: 1, orderBy: { createdAt: 'desc' } },
        },
      }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages,
      },
    };
  }

  async getOrderByNumber(userId: string, orderNumber: string, userRole?: Role) {
    const where: any = {
      OR: [{ orderNumber }, { id: orderNumber }],
    };

    // If customer, only view own order. Sellers/Admins can view matching orders
    if (userRole === Role.CUSTOMER) {
      where.userId = userId;
    }

    const order = await prisma.order.findFirst({
      where,
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                title: true,
                slug: true,
                images: { where: { isPrimary: true }, take: 1 },
              },
            },
          },
        },
        shippingAddress: true,
        payments: true,
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
        seller: {
          select: { id: true, storeName: true, rating: true },
        },
      },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    return order;
  }

  async cancelOrder(userId: string, orderId: string, input: CancelOrderInput) {
    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: true },
    });

    if (!order) {
      throw new AppError('Order not found', 404);
    }

    // Cancellation is allowed if not already shipped or delivered
    if (order.status === OrderStatus.SHIPPED || order.status === OrderStatus.DELIVERED) {
      throw new AppError(`Order cannot be cancelled because it is already ${order.status.toLowerCase()}`, 400);
    }

    if (order.status === OrderStatus.CANCELLED) {
      throw new AppError('Order is already cancelled', 400);
    }

    const updatedOrder = await prisma.$transaction(async (tx) => {
      // 1. Update Order status
      const ord = await tx.order.update({
        where: { id: order.id },
        data: {
          status: OrderStatus.CANCELLED,
          cancelReason: input.reason,
          statusHistory: {
            create: {
              status: OrderStatus.CANCELLED,
              comment: `Order cancelled by customer: "${input.reason}"`,
            },
          },
        },
        include: {
          items: true,
          statusHistory: true,
          shippingAddress: true,
          payments: true,
        },
      });

      // 2. Replenish inventory
      for (const item of order.items) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }

      return ord;
    });

    // Broadcast live Socket.io event
    const io = getSocketIO();
    if (io) {
      io.to(`order:${order.id}`).emit('order:status_updated', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: OrderStatus.CANCELLED,
        comment: input.reason,
        timestamp: new Date(),
      });
    }

    return updatedOrder;
  }

  async generateInvoice(userId: string, orderNumber: string, userRole?: Role) {
    const order = await this.getOrderByNumber(userId, orderNumber, userRole);

    const invoiceDate = new Date(order.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const taxBreakdown = {
      cgst: Math.round(order.tax / 2),
      sgst: Math.round(order.tax / 2),
      igst: 0,
      taxRate: '5% GST',
    };

    return {
      invoiceNumber: `INV-${order.orderNumber.replace('ORD-', '')}`,
      invoiceDate,
      company: {
        name: 'ApexMart Technologies Pvt. Ltd.',
        gstin: '29ABCDE1234F1Z5',
        cin: 'U72200KA2026PTC099881',
        address: 'Apex Tech Tower, Outer Ring Road, Bengaluru, Karnataka - 560103',
        supportEmail: 'support@apexmart.com',
      },
      order,
      taxBreakdown,
    };
  }

  async updateOrderStatus(orderId: string, input: UpdateOrderStatusInput) {
    const existing = await prisma.order.findUnique({
      where: { id: orderId },
    });

    if (!existing) {
      throw new AppError('Order not found', 404);
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        status: input.status,
        carrier: input.carrier || existing.carrier,
        trackingNumber: input.trackingNumber || existing.trackingNumber,
        statusHistory: {
          create: {
            status: input.status,
            comment: input.comment || `Status changed to ${input.status}`,
          },
        },
      },
      include: {
        items: true,
        statusHistory: true,
        shippingAddress: true,
      },
    });

    // Broadcast live Socket.io event
    const io = getSocketIO();
    if (io) {
      io.to(`order:${orderId}`).emit('order:status_updated', {
        orderId,
        orderNumber: updated.orderNumber,
        status: input.status,
        carrier: updated.carrier,
        trackingNumber: updated.trackingNumber,
        comment: input.comment,
        timestamp: new Date(),
      });
    }

    return updated;
  }
}

export const orderService = new OrderService();
