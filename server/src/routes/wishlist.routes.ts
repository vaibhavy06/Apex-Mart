import { Router } from 'express';
import { wishlistController } from '../controllers/wishlist.controller';
import { authenticate } from '../middleware/auth.middleware';

export const wishlistRouter = Router();

/**
 * @openapi
 * /wishlist:
 *   get:
 *     summary: Get user wishlist items
 *     tags: [Wishlist]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Wishlist items list
 */
wishlistRouter.get('/', authenticate, wishlistController.getWishlist.bind(wishlistController));

/**
 * @openapi
 * /wishlist/toggle/{productId}:
 *   post:
 *     summary: Add or remove product from wishlist
 *     tags: [Wishlist]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Toggle result
 */
wishlistRouter.post('/toggle/:productId', authenticate, wishlistController.toggleWishlist.bind(wishlistController));

/**
 * @openapi
 * /wishlist/move-to-cart/{productId}:
 *   post:
 *     summary: Move product from wishlist to shopping cart
 *     tags: [Wishlist]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Moved to cart
 */
wishlistRouter.post('/move-to-cart/:productId', authenticate, wishlistController.moveToCart.bind(wishlistController));
