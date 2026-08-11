import { Response, NextFunction } from 'express';
import { wishlistService } from '../services/wishlist.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export class WishlistController {
  async getWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const wishlist = await wishlistService.getWishlist(userId);

      res.status(200).json({
        success: true,
        data: wishlist,
      });
    } catch (error) {
      next(error);
    }
  }

  async toggleWishlist(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { productId } = req.params;
      const result = await wishlistService.toggleWishlist(userId, productId);

      res.status(200).json({
        success: true,
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }

  async moveToCart(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { productId } = req.params;
      const result = await wishlistService.moveToCart(userId, productId);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const wishlistController = new WishlistController();
