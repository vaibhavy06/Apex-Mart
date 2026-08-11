import { Response, NextFunction } from 'express';
import { cartService } from '../services/cart.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import {
  addToCartSchema,
  updateCartItemSchema,
  applyCouponSchema,
  syncCartSchema,
} from '../validations/cart.validation';

export class CartController {
  private getIdentifiers(req: AuthenticatedRequest) {
    const userId = req.user?.id;
    const sessionId = (req.headers['x-session-id'] as string) || req.cookies.sessionId || undefined;
    return { userId, sessionId };
  }

  async getCart(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, sessionId } = this.getIdentifiers(req);
      const cart = await cartService.getCart(userId, sessionId);

      res.status(200).json({
        success: true,
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  async addItem(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, sessionId } = this.getIdentifiers(req);
      const validatedData = addToCartSchema.parse(req.body);
      const cart = await cartService.addItem(userId, sessionId, validatedData);

      res.status(200).json({
        success: true,
        message: 'Item added to cart',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateItem(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, sessionId } = this.getIdentifiers(req);
      const { id } = req.params;
      const validatedData = updateCartItemSchema.parse(req.body);
      const cart = await cartService.updateItem(userId, sessionId, id, validatedData.quantity);

      res.status(200).json({
        success: true,
        message: 'Cart updated',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeItem(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, sessionId } = this.getIdentifiers(req);
      const { id } = req.params;
      const cart = await cartService.removeItem(userId, sessionId, id);

      res.status(200).json({
        success: true,
        message: 'Item removed from cart',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  async clearCart(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, sessionId } = this.getIdentifiers(req);
      const cart = await cartService.clearCart(userId, sessionId);

      res.status(200).json({
        success: true,
        message: 'Cart cleared',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  async applyCoupon(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, sessionId } = this.getIdentifiers(req);
      const validatedData = applyCouponSchema.parse(req.body);
      const cart = await cartService.applyCoupon(userId, sessionId, validatedData.code);

      res.status(200).json({
        success: true,
        message: `Coupon "${validatedData.code}" applied successfully!`,
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  async removeCoupon(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userId, sessionId } = this.getIdentifiers(req);
      const cart = await cartService.removeCoupon(userId, sessionId);

      res.status(200).json({
        success: true,
        message: 'Coupon removed',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }

  async syncCart(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = syncCartSchema.parse(req.body);
      const cart = await cartService.syncCart(userId, validatedData);

      res.status(200).json({
        success: true,
        message: 'Cart synchronized with account',
        data: cart,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const cartController = new CartController();
