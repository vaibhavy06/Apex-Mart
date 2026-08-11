import { Router } from 'express';
import { checkoutController } from '../controllers/checkout.controller';
import { authenticate } from '../middleware/auth.middleware';

export const checkoutRouter = Router();

/**
 * @openapi
 * /checkout/summary:
 *   post:
 *     summary: Generate validated checkout summary with address, shipping options, and pricing breakdown
 *     tags: [Checkout]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [addressId]
 *             properties:
 *               addressId:
 *                 type: string
 *               shippingMethod:
 *                 type: string
 *                 enum: [STANDARD, EXPRESS]
 *                 default: STANDARD
 *               couponCode:
 *                 type: string
 *     responses:
 *       200:
 *         description: Validated checkout summary
 */
checkoutRouter.post('/summary', authenticate, checkoutController.getCheckoutSummary.bind(checkoutController));
