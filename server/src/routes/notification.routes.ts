import { Router } from 'express';
import { notificationController } from '../controllers/notification.controller';
import { authenticate } from '../middleware/auth.middleware';

export const notificationRouter = Router();

// Guard all notification routes to authenticated users
notificationRouter.use(authenticate);

/**
 * @openapi
 * /notifications:
 *   get:
 *     summary: Get user notifications with unread count
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Notifications list
 */
notificationRouter.get('/', notificationController.getUserNotifications.bind(notificationController));

/**
 * @openapi
 * /notifications/{id}/read:
 *   put:
 *     summary: Mark single notification as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Marked as read
 */
notificationRouter.put('/:id/read', notificationController.markAsRead.bind(notificationController));

/**
 * @openapi
 * /notifications/read-all:
 *   put:
 *     summary: Mark all notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All marked as read
 */
notificationRouter.put('/read-all', notificationController.markAllAsRead.bind(notificationController));
