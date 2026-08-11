import { Router } from 'express';
import { adminController } from '../controllers/admin.controller';
import { authenticate, requireRoles } from '../middleware/auth.middleware';
import { Role } from '../types/enums';

export const adminRouter = Router();

// Guard all admin routes to ADMIN role only
adminRouter.use(authenticate, requireRoles(Role.ADMIN));

/**
 * @openapi
 * /admin/metrics:
 *   get:
 *     summary: Get overall platform revenue, orders, customers, and product counts
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Metrics data
 */
adminRouter.get('/metrics', adminController.getMetrics.bind(adminController));

/**
 * @openapi
 * /admin/sales-analytics:
 *   get:
 *     summary: Get sales revenue time-series data for Recharts visualization
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Sales analytics data
 */
adminRouter.get('/sales-analytics', adminController.getSalesAnalytics.bind(adminController));

/**
 * @openapi
 * /admin/users:
 *   get:
 *     summary: List all platform users with roles and stats
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Users list
 */
adminRouter.get('/users', adminController.getAllUsers.bind(adminController));

/**
 * @openapi
 * /admin/users/{id}/role:
 *   put:
 *     summary: Promote or demote user role (CUSTOMER / SELLER / ADMIN)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Role updated
 */
adminRouter.put('/users/:id/role', adminController.updateUserRole.bind(adminController));

/**
 * @openapi
 * /admin/coupons:
 *   get:
 *     summary: List all active and past coupons
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Coupons list
 */
adminRouter.get('/coupons', adminController.getAllCoupons.bind(adminController));

/**
 * @openapi
 * /admin/coupons:
 *   post:
 *     summary: Create new promotional discount coupon
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Coupon created
 */
adminRouter.post('/coupons', adminController.createCoupon.bind(adminController));
