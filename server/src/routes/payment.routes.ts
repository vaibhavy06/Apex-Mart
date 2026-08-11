import { Router } from 'express';
import { paymentController } from '../controllers/payment.controller';
import { authenticate } from '../middleware/auth.middleware';

export const paymentRouter = Router();

/**
 * @openapi
 * /payments/razorpay/create-order:
 *   post:
 *     summary: Create Razorpay checkout order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Razorpay order details
 */
paymentRouter.post('/razorpay/create-order', authenticate, paymentController.createRazorpayOrder.bind(paymentController));

/**
 * @openapi
 * /payments/razorpay/verify:
 *   post:
 *     summary: Verify Razorpay signature and confirm order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Order confirmed
 */
paymentRouter.post('/razorpay/verify', authenticate, paymentController.verifyRazorpayPayment.bind(paymentController));

/**
 * @openapi
 * /payments/stripe/create-intent:
 *   post:
 *     summary: Create Stripe PaymentIntent
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Stripe client secret
 */
paymentRouter.post('/stripe/create-intent', authenticate, paymentController.createStripeIntent.bind(paymentController));

/**
 * @openapi
 * /payments/cod/confirm:
 *   post:
 *     summary: Confirm Cash on Delivery order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: COD order confirmed
 */
paymentRouter.post('/cod/confirm', authenticate, paymentController.confirmCodOrder.bind(paymentController));
