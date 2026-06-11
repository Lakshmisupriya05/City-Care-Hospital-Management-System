import { prisma } from '../../config/db.js';
import { redis } from '../../config/redis.js';
import { AppError } from '../../middleware/errorHandler.js';

let io;
export function setIO(socketIO) { io = socketIO; }

export async function list({ doctorId, patientId, date, status, page = 1, limit = 20 }) {
  const skip = (Number(page) - 1) * Number(limit);
  const where = {
    ...(doctorId && { doctorId }),
    ...(patientId && { patientId }),
    ...(status && { status }),
    ...(date && { scheduledAt: { gte: new Date(`${date}T00:00:00`), lte: new Date(`${date}T23:59:59`) } }),
  };
  const [appointments, total] = await Promise.all([
    prisma.appointment.findMany({ where, skip, take: Number(limit), orderBy: { scheduledAt: 'asc' },
      include: { patient: { select: { name:true, patientUid:true, phone:true } }, doctor: { select: { name:true, specialization:true } } } }),
    prisma.appointment.count({ where }),
  ]);
  return { appointments, total, page: Number(page), pages: Math.ceil(total / Number(limit)) };
}

export async function book(body) {
  const { patientId, doctorId, scheduledAt, type, reason } = body;
  const doctor = await prisma.doctor.findUnique({ where: { id: doctorId } });
  if (!doctor?.isAvailable) throw new AppError('Doctor is not available', 409);
  const slotStart = new Date(scheduledAt);
  const slotEnd = new Date(slotStart.getTime() + 30 * 60 * 1000);
  const conflict = await prisma.appointment.findFirst({
    where: { doctorId, status: { in: ['PENDING','CONFIRMED','IN_PROGRESS'] }, scheduledAt: { gte: slotStart, lt: slotEnd } },
  });
  if (conflict) throw new AppError('This slot is already booked', 409);
  const dateKey = slotStart.toISOString().split('T')[0];
  let queueNo = 1;
  try { queueNo = await redis.incr(`queue:${doctorId}:${dateKey}`); } catch {}
  const appt = await prisma.appointment.create({
    data: { patientId, doctorId, scheduledAt: slotStart, type: type || 'OPD', reason, queueNo, status: 'CONFIRMED' },
    include: { patient: { select: { name:true, phone:true } }, doctor: { select: { name:true } } },
  });
  if (io) io.to(`queue:${doctorId}`).emit('queue_updated', { queueNo, patientId });
  return appt;
}

export async function liveQueue(doctorId) {
  const today = new Date().toISOString().split('T')[0];
  const [appointments, currentNo] = await Promise.all([
    prisma.appointment.findMany({
      where: { doctorId, status: { in: ['CONFIRMED','IN_PROGRESS'] }, scheduledAt: { gte: new Date(`${today}T00:00:00`), lte: new Date(`${today}T23:59:59`) } },
      orderBy: { queueNo: 'asc' },
      include: { patient: { select: { name:true, patientUid:true } } },
    }),
    redis.get(`current_queue:${doctorId}:${today}`).catch(() => null),
  ]);
  return { queue: appointments, currentToken: Number(currentNo) || 0 };
}

export async function updateStatus(id, status) {
  const appt = await prisma.appointment.findUnique({ where: { id } });
  if (!appt) throw new AppError('Appointment not found', 404);
  const updated = await prisma.appointment.update({ where: { id }, data: { status } });
  if (status === 'IN_PROGRESS') {
    const dateKey = updated.scheduledAt.toISOString().split('T')[0];
    try { await redis.set(`current_queue:${updated.doctorId}:${dateKey}`, updated.queueNo); } catch {}
    if (io) io.to(`queue:${updated.doctorId}`).emit('token_called', { token: updated.queueNo });
  }
  return updated;
}

export async function cancel(id, userId, role) {
  const appt = await prisma.appointment.findUnique({ where: { id }, include: { patient: { select: { userId:true } } } });
  if (!appt) throw new AppError('Appointment not found', 404);
  if (role === 'PATIENT' && appt.patient?.userId !== userId) throw new AppError('Forbidden', 403);
  return prisma.appointment.update({ where: { id }, data: { status: 'CANCELLED' } });
}
