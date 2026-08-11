import { PrismaClient } from '@prisma/client';
import fs from 'fs';
import path from 'path';
import { env } from './env';
import { logger } from './logger';

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

function resolveDatabaseUrl(): string {
  // If user provided a remote PostgreSQL / MySQL database URL in production environment
  if (
    process.env.DATABASE_URL &&
    (process.env.DATABASE_URL.startsWith('postgresql://') ||
      process.env.DATABASE_URL.startsWith('postgres://') ||
      process.env.DATABASE_URL.startsWith('mysql://'))
  ) {
    return process.env.DATABASE_URL;
  }

  // If on Vercel Serverless Function or AWS Lambda (read-only filesystem except /tmp)
  const isServerless = !!process.env.VERCEL || !!process.env.AWS_LAMBDA_FUNCTION_NAME;

  if (isServerless) {
    const tmpDbPath = '/tmp/dev.db';

    if (!fs.existsSync(tmpDbPath)) {
      const candidatePaths = [
        path.join(process.cwd(), 'server', 'prisma', 'dev.db'),
        path.join(process.cwd(), 'prisma', 'dev.db'),
        path.join(__dirname, '..', '..', 'prisma', 'dev.db'),
        path.join(__dirname, '..', 'prisma', 'dev.db'),
        path.join(__dirname, 'dev.db'),
        path.resolve('server/prisma/dev.db'),
        path.resolve('prisma/dev.db'),
      ];

      let copied = false;
      for (const candidate of candidatePaths) {
        if (fs.existsSync(candidate)) {
          try {
            fs.copyFileSync(candidate, tmpDbPath);
            copied = true;
            logger.info(`📦 Copied bundled SQLite template database from ${candidate} to ${tmpDbPath}`);
            break;
          } catch (e) {
            logger.warn(`Failed to copy database candidate ${candidate}: ${(e as any).message}`);
          }
        }
      }

      if (!copied) {
        logger.warn('⚠️ No bundled SQLite template found. Creating empty database at /tmp/dev.db');
        try {
          fs.writeFileSync(tmpDbPath, '');
        } catch {}
      }
    }

    process.env.DATABASE_URL = `file:${tmpDbPath}`;
    return `file:${tmpDbPath}`;
  }

  // Standard local development URL
  return process.env.DATABASE_URL || 'file:./dev.db';
}

const resolvedUrl = resolveDatabaseUrl();

export const prisma =
  global.prisma ||
  new PrismaClient({
    datasources: {
      db: {
        url: resolvedUrl,
      },
    },
    log: env.NODE_ENV === 'development' ? ['query', 'info', 'warn', 'error'] : ['error'],
  });

if (env.NODE_ENV !== 'production') {
  global.prisma = prisma;
}

export async function connectDB() {
  try {
    await prisma.$connect();
    logger.info('🐘 Database / Prisma connected successfully');
  } catch (error: any) {
    logger.error('❌ Failed to connect to Database via Prisma:', error.message);
  }
}
