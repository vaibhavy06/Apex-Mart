import { Response, NextFunction } from 'express';
import { checkoutService } from '../services/checkout.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { checkoutSummarySchema } from '../validations/address.validation';

export class CheckoutController {
  async getCheckoutSummary(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = checkoutSummarySchema.parse(req.body);
      const summary = await checkoutService.getCheckoutSummary(userId, validatedData);

      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const checkoutController = new CheckoutController();
