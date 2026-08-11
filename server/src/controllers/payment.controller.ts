import { Request, Response, NextFunction } from 'express';
import { paymentService } from '../services/payment.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import {
  createRazorpayOrderSchema,
  verifyRazorpayPaymentSchema,
  createStripeIntentSchema,
  confirmCodOrderSchema,
} from '../validations/payment.validation';

export class PaymentController {
  async createRazorpayOrder(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = createRazorpayOrderSchema.parse(req.body);
      const result = await paymentService.createRazorpayOrder(userId, validatedData);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async verifyRazorpayPayment(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = verifyRazorpayPaymentSchema.parse(req.body);
      const order = await paymentService.verifyRazorpayPayment(userId, validatedData);

      res.status(200).json({
        success: true,
        message: 'Payment verified and order confirmed successfully!',
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }

  async createStripeIntent(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = createStripeIntentSchema.parse(req.body);
      const result = await paymentService.createStripeIntent(userId, validatedData);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async confirmCodOrder(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = confirmCodOrderSchema.parse(req.body);
      const order = await paymentService.confirmCodOrder(userId, validatedData);

      res.status(201).json({
        success: true,
        message: 'Cash on delivery order confirmed successfully!',
        data: order,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const paymentController = new PaymentController();
