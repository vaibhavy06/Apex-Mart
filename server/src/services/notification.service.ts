import { prisma } from '../config/prisma';
import { getSocketIO } from '../config/socket';
import { NotificationType } from '../types/enums';

export class NotificationService {
  async getUserNotifications(userId: string, limit = 15) {
    const [unreadCount, notifications] = await Promise.all([
      prisma.notification.count({
        where: { userId, isRead: false },
      }),
      prisma.notification.findMany({
        where: { userId },
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      unreadCount,
      notifications,
    };
  }

  async markAsRead(userId: string, notificationId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  async createNotification(data: {
    userId: string;
    title: string;
    message: string;
    type?: NotificationType;
    linkUrl?: string;
  }) {
    const notification = await prisma.notification.create({
      data: {
        userId: data.userId,
        title: data.title,
        message: data.message,
        type: data.type || NotificationType.ORDER,
        data: data.linkUrl ? JSON.stringify({ linkUrl: data.linkUrl }) : null,
      },
    });

    // Broadcast live Socket.io event to user room
    const io = getSocketIO();
    if (io) {
      io.to(`user:${data.userId}`).emit('notification:new', notification);
    }

    return notification;
  }
}

export const notificationService = new NotificationService();
