import { Router } from 'express';
import { sellerController } from '../controllers/seller.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';
import { Role } from '../types/enums';

export const sellerRouter = Router();

// Guard all seller routes to SELLER or ADMIN roles
sellerRouter.use(authenticate, requireRoles(Role.SELLER, Role.ADMIN));

/**
 * @openapi
 * /seller/dashboard:
 *   get:
 *     summary: Get seller store profile and performance metrics
 *     tags: [Seller]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard summary
 */
sellerRouter.get('/dashboard', sellerController.getDashboard.bind(sellerController));

/**
 * @openapi
 * /seller/products:
 *   get:
 *     summary: List products owned by this seller
 *     tags: [Seller]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Products list
 */
sellerRouter.get('/products', sellerController.getProducts.bind(sellerController));

/**
 * @openapi
 * /seller/products:
 *   post:
 *     summary: Publish new product to store catalog
 *     tags: [Seller]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Product created
 */
sellerRouter.post('/products', sellerController.createProduct.bind(sellerController));

/**
 * @openapi
 * /seller/products/{id}:
 *   put:
 *     summary: Update seller product details and price
 *     tags: [Seller]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Product updated
 */
sellerRouter.put('/products/:id', sellerController.updateProduct.bind(sellerController));

/**
 * @openapi
 * /seller/products/{id}:
 *   delete:
 *     summary: Archive product from active store
 *     tags: [Seller]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Product archived
 */
sellerRouter.delete('/products/:id', sellerController.deleteProduct.bind(sellerController));

/**
 * @openapi
 * /seller/orders:
 *   get:
 *     summary: List orders containing items from this seller
 *     tags: [Seller]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Orders list
 */
sellerRouter.get('/orders', sellerController.getOrders.bind(sellerController));
