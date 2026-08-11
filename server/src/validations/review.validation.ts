import { z } from 'zod';

export const createReviewSchema = z.object({
  productId: z.string().uuid('Valid product ID required'),
  rating: z.number().int().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
  title: z.string().min(3, 'Review title must be at least 3 characters'),
  comment: z.string().min(10, 'Review comment must be at least 10 characters'),
  images: z.array(z.string().url()).optional(),
});

export const updateReviewSchema = z.object({
  rating: z.number().int().min(1).max(5).optional(),
  title: z.string().min(3).optional(),
  comment: z.string().min(10).optional(),
  images: z.array(z.string().url()).optional(),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
export type UpdateReviewInput = z.infer<typeof updateReviewSchema>;
