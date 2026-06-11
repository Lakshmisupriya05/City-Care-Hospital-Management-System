import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server as SocketIO } from 'socket.io';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { errorHandler } from './middleware/errorHandler.js';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import { initSocketHandlers } from './sockets/index.js';
import { setIO as appointmentIO } from './modules/appointments/appointment.service.js';
import { setIO as wardIO } from './modules/wards/ward.service.js';

import authRoutes         from './modules/auth/auth.routes.js';
import patientRoutes      from './modules/patients/patient.routes.js';
import appointmentRoutes  from './modules/appointments/appointment.routes.js';
import ehrRoutes          from './modules/ehr/ehr.routes.js';
import labRoutes          from './modules/lab/lab.routes.js';
import billingRoutes      from './modules/billing/billing.routes.js';
import wardRoutes         from './modules/wards/ward.routes.js';
import staffRoutes        from './modules/staff/staff.routes.js';
import departmentRoutes   from './modules/departments/department.routes.js';
import chatbotRoutes      from './modules/chatbot/chatbot.routes.js';
import notificationRoutes from './modules/notifications/notification.routes.js';
import dashboardRoutes    from './modules/dashboard/dashboard.routes.js';

const app = express();
const httpServer = createServer(app);

export const io = new SocketIO(httpServer, {
  cors: { origin: env.FRONTEND_URL, methods: ['GET','POST'] },
});
initSocketHandlers(io);
appointmentIO(io);
wardIO(io);

app.use(helmet());
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
app.use(globalRateLimiter);

app.get('/health', (_, res) => res.json({ status: 'ok', timestamp: new Date().toISOString(), service: 'HMS API' }));

const v1 = '/api/v1';
app.use(`${v1}/auth`,          authRoutes);
app.use(`${v1}/patients`,      patientRoutes);
app.use(`${v1}/appointments`,  appointmentRoutes);
app.use(`${v1}/ehr`,           ehrRoutes);
app.use(`${v1}/lab`,           labRoutes);
app.use(`${v1}/billing`,       billingRoutes);
app.use(`${v1}/wards`,         wardRoutes);
app.use(`${v1}/staff`,         staffRoutes);
app.use(`${v1}/departments`,   departmentRoutes);
app.use(`${v1}/chatbot`,       chatbotRoutes);
app.use(`${v1}/notifications`, notificationRoutes);
app.use(`${v1}/dashboard`,     dashboardRoutes);

app.use((req, res) => res.status(404).json({ success:false, message:`Route ${req.originalUrl} not found` }));
app.use(errorHandler);

export { httpServer };
