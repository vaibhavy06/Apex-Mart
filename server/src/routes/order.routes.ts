import { Router } from 'express';
import { orderController } from '../controllers/order.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';
import { Role } from '../types/enums';

export const orderRouter = Router();

/**
 * @openapi
 * /orders:
 *   get:
 *     summary: List customer orders with pagination
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders list
 */
orderRouter.get('/', authenticate, orderController.getUserOrders.bind(orderController));

/**
 * @openapi
 * /orders/{orderNumber}:
 *   get:
 *     summary: Get order details and tracking timeline by order number
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order details
 */
orderRouter.get('/:orderNumber', authenticate, orderController.getOrderByNumber.bind(orderController));

/**
 * @openapi
 * /orders/{id}/cancel:
 *   put:
 *     summary: Cancel unfulfilled order
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Order cancelled
 */
orderRouter.put('/:id/cancel', authenticate, orderController.cancelOrder.bind(orderController));

/**
 * @openapi
 * /orders/{orderNumber}/invoice:
 *   get:
 *     summary: Generate GST tax invoice metadata
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderNumber
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Tax invoice
 */
orderRouter.get('/:orderNumber/invoice', authenticate, orderController.getInvoice.bind(orderController));

/**
 * @openapi
 * /orders/{id}/status:
 *   put:
 *     summary: Update order status (Seller/Admin only)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Status updated
 */
orderRouter.put(
  '/:id/status',
  authenticate,
  requireRoles(Role.SELLER, Role.ADMIN),
  orderController.updateOrderStatus.bind(orderController)
);
