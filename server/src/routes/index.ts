import { Router } from 'express';
import { healthRouter } from './health.routes';
import { authRouter } from './auth.routes';
import { catalogRouter } from './catalog.routes';
import { cartRouter } from './cart.routes';
import { wishlistRouter } from './wishlist.routes';
import { addressRouter } from './address.routes';
import { checkoutRouter } from './checkout.routes';
import { paymentRouter } from './payment.routes';
import { orderRouter } from './order.routes';
import { reviewRouter } from './review.routes';
import { sellerRouter } from './seller.routes';
import { adminRouter } from './admin.routes';
import { notificationRouter } from './notification.routes';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/cart', cartRouter);
apiRouter.use('/wishlist', wishlistRouter);
apiRouter.use('/addresses', addressRouter);
apiRouter.use('/checkout', checkoutRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/reviews', reviewRouter);
apiRouter.use('/seller', sellerRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/notifications', notificationRouter);
apiRouter.use('/', catalogRouter); // Mounts /products and /categories
