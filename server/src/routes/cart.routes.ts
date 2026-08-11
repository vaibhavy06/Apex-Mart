import { Router } from 'express';
import { cartController } from '../controllers/cart.controller';
import { optionalAuth, authenticate } from '../middleware/auth.middleware';

export const cartRouter = Router();

/**
 * @openapi
 * /cart:
 *   get:
 *     summary: Retrieve shopping cart with calculated totals and applied coupon
 *     tags: [Cart]
 *     responses:
 *       200:
 *         description: Cart details
 */
cartRouter.get('/', optionalAuth, cartController.getCart.bind(cartController));

/**
 * @openapi
 * /cart/items:
 *   post:
 *     summary: Add product variant to cart
 *     tags: [Cart]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [productId]
 *             properties:
 *               productId:
 *                 type: string
 *               variantId:
 *                 type: string
 *               quantity:
 *                 type: number
 *                 default: 1
 *     responses:
 *       200:
 *         description: Item added
 */
cartRouter.post('/items', optionalAuth, cartController.addItem.bind(cartController));

/**
 * @openapi
 * /cart/items/{id}:
 *   put:
 *     summary: Update cart item quantity
 *     tags: [Cart]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Quantity updated
 */
cartRouter.put('/items/:id', optionalAuth, cartController.updateItem.bind(cartController));

/**
 * @openapi
 * /cart/items/{id}:
 *   delete:
 *     summary: Remove item from cart
 *     tags: [Cart]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Item removed
 */
cartRouter.delete('/items/:id', optionalAuth, cartController.removeItem.bind(cartController));

/**
 * @openapi
 * /cart/clear:
 *   delete:
 *     summary: Clear entire cart
 *     tags: [Cart]
 *     responses:
 *       200:
 *         description: Cart cleared
 */
cartRouter.delete('/clear', optionalAuth, cartController.clearCart.bind(cartController));

/**
 * @openapi
 * /cart/coupon:
 *   post:
 *     summary: Apply discount promo coupon
 *     tags: [Cart]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [code]
 *             properties:
 *               code:
 *                 type: string
 *                 example: APEXFIRST
 *     responses:
 *       200:
 *         description: Coupon applied
 */
cartRouter.post('/coupon', optionalAuth, cartController.applyCoupon.bind(cartController));

/**
 * @openapi
 * /cart/coupon:
 *   delete:
 *     summary: Remove applied coupon
 *     tags: [Cart]
 *     responses:
 *       200:
 *         description: Coupon removed
 */
cartRouter.delete('/coupon', optionalAuth, cartController.removeCoupon.bind(cartController));

/**
 * @openapi
 * /cart/sync:
 *   post:
 *     summary: Synchronize guest cart items upon login
 *     tags: [Cart]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Synchronized
 */
cartRouter.post('/sync', authenticate, cartController.syncCart.bind(cartController));
