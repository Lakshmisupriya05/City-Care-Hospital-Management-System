import 'dotenv/config';
import { httpServer } from './app.js';
import { prisma } from './config/db.js';
import { redis } from './config/redis.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';

async function bootstrap() {
  try {
    await prisma.$connect();
    logger.info('✅  PostgreSQL connected');
    try {
      await redis.connect();
      logger.info('✅  Redis connected');
    } catch {
      logger.warn('⚠️  Redis unavailable - queues disabled');
    }
    httpServer.listen(env.PORT, () => {
      logger.info(`🚀  HMS API → http://localhost:${env.PORT}`);
      logger.info(`🌐  ENV: ${env.NODE_ENV}`);
    });
  } catch (err) {
    logger.error('❌  Bootstrap failed:', err);
    process.exit(1);
  }
}

process.on('SIGTERM', async () => {
  logger.info('SIGTERM — shutting down');
  await prisma.$disconnect();
  try { redis.disconnect(); } catch {}
  process.exit(0);
});

bootstrap();
