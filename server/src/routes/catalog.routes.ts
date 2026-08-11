import { Router } from 'express';
import { catalogController } from '../controllers/catalog.controller';

export const catalogRouter = Router();

/**
 * @openapi
 * /products:
 *   get:
 *     summary: Query catalog products with filters, sorting, and search
 *     tags: [Catalog]
 *     parameters:
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *       - in: query
 *         name: brand
 *         schema:
 *           type: string
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *       - in: query
 *         name: minRating
 *         schema:
 *           type: number
 *       - in: query
 *         name: inStock
 *         schema:
 *           type: boolean
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum: [featured, price-asc, price-desc, rating, newest]
 *     responses:
 *       200:
 *         description: List of products with pagination metadata
 */
catalogRouter.get('/products', catalogController.getProducts);

/**
 * @openapi
 * /products/featured:
 *   get:
 *     summary: Get featured flagship products
 *     tags: [Catalog]
 *     responses:
 *       200:
 *         description: List of featured products
 */
catalogRouter.get('/products/featured', catalogController.getFeaturedProducts);

/**
 * @openapi
 * /products/trending:
 *   get:
 *     summary: Get trending top-reviewed products
 *     tags: [Catalog]
 *     responses:
 *       200:
 *         description: List of trending products
 */
catalogRouter.get('/products/trending', catalogController.getTrendingProducts);

/**
 * @openapi
 * /products/filters:
 *   get:
 *     summary: Get dynamic facet filter options (brands, min/max price)
 *     tags: [Catalog]
 *     responses:
 *       200:
 *         description: Filter options metadata
 */
catalogRouter.get('/products/filters', catalogController.getFilterOptions);

/**
 * @openapi
 * /products/{slug}:
 *   get:
 *     summary: Get product details by slug or ID with variants and reviews
 *     tags: [Catalog]
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Detailed product information
 */
catalogRouter.get('/products/:slug', catalogController.getProductBySlug);

/**
 * @openapi
 * /categories:
 *   get:
 *     summary: Get hierarchical category tree
 *     tags: [Catalog]
 *     responses:
 *       200:
 *         description: Nested categories
 */
catalogRouter.get('/categories', catalogController.getCategories);

/**
 * @openapi
 * /categories/{slug}:
 *   get:
 *     summary: Get category by slug
 *     tags: [Catalog]
 *     responses:
 *       200:
 *         description: Category details
 */
catalogRouter.get('/categories/:slug', catalogController.getCategoryBySlug);
