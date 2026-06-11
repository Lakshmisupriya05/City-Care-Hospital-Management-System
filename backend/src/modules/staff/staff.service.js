import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

export async function list({ page = 1, limit = 20 }) {
  const skip = (Number(page) - 1) * Number(limit);
  const [staff, total] = await Promise.all([
    prisma.staff.findMany({ skip, take: Number(limit), orderBy: { name: 'asc' }, include: { user: { select: { email:true, role:true } } } }),
    prisma.staff.count(),
  ]);
  return { staff, total };
}

export async function create(body) {
  const { name, designation, phone, employeeId, joiningDate, departmentId, userId } = body;
  return prisma.staff.create({ data: { name, designation, phone, employeeId, joiningDate: new Date(joiningDate), departmentId, userId } });
}

export async function get(id) {
  const s = await prisma.staff.findUnique({ where: { id }, include: { user: { select: { email:true, role:true } }, attendance: { orderBy: { loginAt: 'desc' }, take: 10 } } });
  if (!s) throw new AppError('Staff not found', 404);
  return s;
}

export async function update(id, body) {
  return prisma.staff.update({ where: { id }, data: body });
}

export async function attendanceLogin(staffId, ipAddress) {
  return prisma.attendanceLog.create({ data: { staffId, ipAddress } });
}

export async function attendanceLogout(staffId) {
  const log = await prisma.attendanceLog.findFirst({ where: { staffId, logoutAt: null }, orderBy: { loginAt: 'desc' } });
  if (!log) throw new AppError('No active login found', 404);
  return prisma.attendanceLog.update({ where: { id: log.id }, data: { logoutAt: new Date() } });
}

export async function getAttendance(staffId, { month, year }) {
  const start = new Date(Number(year), Number(month) - 1, 1);
  const end = new Date(Number(year), Number(month), 0, 23, 59, 59);
  return prisma.attendanceLog.findMany({ where: { staffId, loginAt: { gte: start, lte: end } }, orderBy: { loginAt: 'desc' } });
}
