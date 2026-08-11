import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

export const authRouter = Router();

/**
 * @openapi
 * /auth/register:
 *   post:
 *     summary: Register a new user (Customer or Seller)
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email, password]
 *             properties:
 *               name:
 *                 type: string
 *                 example: John Doe
 *               email:
 *                 type: string
 *                 example: john@example.com
 *               password:
 *                 type: string
 *                 example: Password@123
 *               role:
 *                 type: string
 *                 enum: [CUSTOMER, SELLER]
 *                 example: CUSTOMER
 *               storeName:
 *                 type: string
 *                 example: John Tech Hub
 *     responses:
 *       201:
 *         description: Registered successfully
 */
authRouter.post('/register', authController.register);

/**
 * @openapi
 * /auth/login:
 *   post:
 *     summary: Log in with email and password
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: customer@shop.com
 *               password:
 *                 type: string
 *                 example: Customer@123456
 *     responses:
 *       200:
 *         description: Logged in successfully
 */
authRouter.post('/login', authController.login);

/**
 * @openapi
 * /auth/refresh:
 *   post:
 *     summary: Refresh expired access token
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Token refreshed
 */
authRouter.post('/refresh', authController.refreshToken);

/**
 * @openapi
 * /auth/logout:
 *   post:
 *     summary: Log out user and invalidate refresh token
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged out
 */
authRouter.post('/logout', authenticate, authController.logout);

/**
 * @openapi
 * /auth/me:
 *   get:
 *     summary: Get current authenticated user profile
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile retrieved
 */
authRouter.get('/me', authenticate, authController.getMe);

/**
 * @openapi
 * /auth/profile:
 *   put:
 *     summary: Update profile details
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile updated
 */
authRouter.put('/profile', authenticate, authController.updateProfile);

/**
 * @openapi
 * /auth/change-password:
 *   put:
 *     summary: Change user password
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Password updated
 */
authRouter.put('/change-password', authenticate, authController.changePassword);

/**
 * @openapi
 * /auth/forgot-password:
 *   post:
 *     summary: Request password reset link
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Reset email dispatched
 */
authRouter.post('/forgot-password', authController.forgotPassword);

/**
 * @openapi
 * /auth/reset-password:
 *   post:
 *     summary: Reset password with token
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Password reset successful
 */
authRouter.post('/reset-password', authController.resetPassword);

/**
 * @openapi
 * /auth/google:
 *   post:
 *     summary: Sign in / Register with Google OAuth
 *     tags: [Auth]
 *     responses:
 *       200:
 *         description: Google Auth successful
 */
authRouter.post('/google', authController.googleAuth);
