import { Router } from 'express';
import { reviewController } from '../controllers/review.controller';
import { authenticate } from '../middleware/auth.middleware';

export const reviewRouter = Router();

/**
 * @openapi
 * /reviews/product/{productId}:
 *   get:
 *     summary: Get reviews for a product with pagination
 *     tags: [Reviews]
 *     parameters:
 *       - in: path
 *         name: productId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of approved reviews
 */
reviewRouter.get('/product/:productId', reviewController.getProductReviews.bind(reviewController));

/**
 * @openapi
 * /reviews:
 *   post:
 *     summary: Submit customer product review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       201:
 *         description: Review submitted
 */
reviewRouter.post('/', authenticate, reviewController.createReview.bind(reviewController));

/**
 * @openapi
 * /reviews/{id}:
 *   put:
 *     summary: Update existing review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Review updated
 */
reviewRouter.put('/:id', authenticate, reviewController.updateReview.bind(reviewController));

/**
 * @openapi
 * /reviews/{id}:
 *   delete:
 *     summary: Delete review
 *     tags: [Reviews]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Review deleted
 */
reviewRouter.delete('/:id', authenticate, reviewController.deleteReview.bind(reviewController));

/**
 * @openapi
 * /reviews/{id}/helpful:
 *   post:
 *     summary: Mark review as helpful
 *     tags: [Reviews]
 *     responses:
 *       200:
 *         description: Helpful count incremented
 */
reviewRouter.post('/:id/helpful', reviewController.markHelpful.bind(reviewController));
