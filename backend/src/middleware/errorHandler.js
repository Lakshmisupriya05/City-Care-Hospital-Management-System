import { logger } from '../config/logger.js';

export class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export const errorHandler = (err, req, res, _next) => {
  const statusCode = err.statusCode || 500;
  if (statusCode >= 500) logger.error(`${req.method} ${req.originalUrl} — ${err.message}`);
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Internal server error',
    errors: err.errors || undefined,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
};
