import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export function initSocketHandlers(io) {
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) return next(new Error('Authentication required'));
    try {
      socket.user = jwt.verify(token, env.JWT_SECRET);
      next();
    } catch {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('subscribe_queue', (doctorId) => {
      socket.join(`queue:${doctorId}`);
    });
    socket.on('subscribe_ward', (wardId) => {
      socket.join(`ward:${wardId}`);
    });
    socket.on('subscribe_appointment', (appointmentId) => {
      socket.join(`appt:${appointmentId}`);
    });
    socket.on('disconnect', () => {
      logger.info(`Socket disconnected: ${socket.id}`);
    });
  });
}
