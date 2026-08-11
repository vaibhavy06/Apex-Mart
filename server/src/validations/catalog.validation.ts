import { z } from 'zod';

export const productQuerySchema = z.object({
  page: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 1)),
  limit: z.string().optional().transform((val) => (val ? parseInt(val, 10) : 12)),
  search: z.string().optional(),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  maxPrice: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  minRating: z.string().optional().transform((val) => (val ? parseFloat(val) : undefined)),
  inStock: z.string().optional().transform((val) => val === 'true'),
  sortBy: z.enum(['featured', 'price-asc', 'price-desc', 'rating', 'newest']).default('featured'),
});

export const createProductSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  shortDescription: z.string().optional(),
  brand: z.string().min(1, 'Brand is required'),
  price: z.number().positive('Price must be greater than 0'),
  discountPrice: z.number().positive().optional(),
  categoryId: z.string().uuid('Valid category ID required'),
  tags: z.array(z.string()).default([]),
  specs: z.record(z.string()).optional(),
  images: z.array(z.object({
    url: z.string().url('Valid image URL required'),
    altText: z.string().optional(),
    isPrimary: z.boolean().default(false),
  })).min(1, 'At least one image is required'),
  variants: z.array(z.object({
    sku: z.string().min(2),
    title: z.string().min(1),
    price: z.number().positive(),
    discountPrice: z.number().positive().optional(),
    stock: z.number().int().nonnegative(),
    attributes: z.record(z.string()),
    imageUrl: z.string().url().optional(),
  })).optional(),
});

export const updateProductSchema = createProductSchema.partial();

export type ProductQueryInput = z.infer<typeof productQuerySchema>;
export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
