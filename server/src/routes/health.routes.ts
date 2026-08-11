import { Router, Request, Response } from 'express';
import { redis } from '../config/redis';
import { prisma } from '../config/prisma';

export const healthRouter = Router();

/**
 * @openapi
 * /health:
 *   get:
 *     summary: System Health Check
 *     description: Returns operational status of the server, database, and cache
 *     responses:
 *       200:
 *         description: OK
 */
healthRouter.get('/', async (req: Request, res: Response) => {
  let dbStatus = 'disconnected';
  try {
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = 'connected';
  } catch {
    dbStatus = 'offline';
  }

  const redisStatus = redis.isReady() ? 'connected' : 'fallback-in-memory';

  return res.status(200).json({
    success: true,
    message: 'ApexMart API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    services: {
      api: 'healthy',
      database: dbStatus,
      cache: redisStatus,
    },
  });
});
