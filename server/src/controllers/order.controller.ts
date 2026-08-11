import { Response, NextFunction } from 'express';
import { orderService } from '../services/order.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import {
  orderQuerySchema,
  cancelOrderSchema,
  updateOrderStatusSchema,
} from '../validations/order.validation';

export class OrderController {
  async getUserOrders(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedQuery = orderQuerySchema.parse(req.query);
      const result = await orderService.getUserOrders(userId, validatedQuery);

      res.status(200).json({
        success: true,
        data: result.orders,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOrderByNumber(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { orderNumber } = req.params;
      const order = await orderService.getOrderByNumber(userId, orderNumber, req.user!.role);

      res.status(200).json({
        success: true,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async cancelOrder(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const validatedData = cancelOrderSchema.parse(req.body);
      const order = await orderService.cancelOrder(userId, id, validatedData);

      res.status(200).json({
        success: true,
        message: 'Order cancelled successfully',
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async getInvoice(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { orderNumber } = req.params;
      const invoice = await orderService.generateInvoice(userId, orderNumber, req.user!.role);

      res.status(200).json({
        success: true,
        data: invoice,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateOrderStatus(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const validatedData = updateOrderStatusSchema.parse(req.body);
      const order = await orderService.updateOrderStatus(id, validatedData);

      res.status(200).json({
        success: true,
        message: `Order status updated to ${validatedData.status}`,
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const orderController = new OrderController();
