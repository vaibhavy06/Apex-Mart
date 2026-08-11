import { Request, Response, NextFunction } from 'express';
import { reviewService } from '../services/review.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { createReviewSchema, updateReviewSchema } from '../validations/review.validation';

export class ReviewController {
  async getProductReviews(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { productId } = req.params;
      const page = req.query.page ? parseInt(req.query.page as string, 10) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string, 10) : 10;

      const result = await reviewService.getProductReviews(productId, page, limit);

      res.status(200).json({
        success: true,
        data: result.reviews,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  async createReview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const validatedData = createReviewSchema.parse(req.body);
      const review = await reviewService.createReview(userId, validatedData);

      res.status(201).json({
        success: true,
        message: 'Review submitted successfully!',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateReview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const validatedData = updateReviewSchema.parse(req.body);
      const review = await reviewService.updateReview(userId, id, validatedData);

      res.status(200).json({
        success: true,
        message: 'Review updated successfully',
        data: review,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteReview(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const result = await reviewService.deleteReview(userId, id, req.user!.role);

      res.status(200).json({
        success: true,
        message: result.message,
      });
    } catch (error) {
      next(error);
    }
  }

  async markHelpful(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const review = await reviewService.markHelpful(id);

      res.status(200).json({
        success: true,
        message: 'Marked as helpful',
        data: { helpfulCount: review.helpfulCount },
      });
    } catch (error) {
      next(error);
    }
  }
}

export const reviewController = new ReviewController();
