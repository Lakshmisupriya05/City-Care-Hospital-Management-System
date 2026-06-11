import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { prisma } from '../config/db.js';
import { AppError } from './errorHandler.js';

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) throw new AppError('No token provided', 401);
    const token = header.split(' ')[1];
    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, role: true, isActive: true },
    });
    if (!user || !user.isActive) throw new AppError('User not found or inactive', 401);
    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') return next(new AppError('Token expired', 401));
    if (err.name === 'JsonWebTokenError') return next(new AppError('Invalid token', 401));
    next(err);
  }
};

export const authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(new AppError('Not authenticated', 401));
  if (!roles.includes(req.user.role))
    return next(new AppError(`Role '${req.user.role}' is not authorized`, 403));
  next();
};

export const ownerOrStaff = (paramKey = 'id') => async (req, res, next) => {
  const { role, id } = req.user;
  if (['ADMIN', 'DOCTOR', 'NURSE', 'RECEPTIONIST'].includes(role)) return next();
  const patient = await prisma.patient.findUnique({ where: { userId: id }, select: { id: true } });
  if (!patient || patient.id !== req.params[paramKey]) return next(new AppError('Access denied', 403));
  next();
};
