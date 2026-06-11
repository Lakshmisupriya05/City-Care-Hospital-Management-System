import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

let io;
export function setIO(socketIO) { io = socketIO; }

export async function list() {
  const wards = await prisma.ward.findMany({
    include: { department: { select: { name:true } }, beds: { select: { status:true } } },
    orderBy: { name: 'asc' },
  });
  return wards.map(w => ({
    ...w,
    availableBeds: w.beds.filter(b => b.status === 'AVAILABLE').length,
    occupiedBeds: w.beds.filter(b => b.status === 'OCCUPIED').length,
  }));
}

export async function create({ name, wardType, departmentId, totalBeds, floorNo }) {
  return prisma.ward.create({ data: { name, wardType, departmentId, totalBeds: Number(totalBeds), floorNo: floorNo ? Number(floorNo) : null } });
}

export async function getBeds(wardId) {
  return prisma.bed.findMany({ where: { wardId }, orderBy: { bedNumber: 'asc' },
    include: { admissions: { where: { dischargedAt: null }, include: { patient: { select: { name:true } } }, take: 1 } } });
}

export async function updateBed(bedId, { status, bedType, dailyRate }) {
  return prisma.bed.update({ where: { id: bedId }, data: { ...(status && { status }), ...(bedType && { bedType }), ...(dailyRate && { dailyRate }) } });
}

export async function admit({ patientId, bedId, doctorId, reason }) {
  const bed = await prisma.bed.findUnique({ where: { id: bedId } });
  if (!bed || bed.status !== 'AVAILABLE') throw new AppError('Bed not available', 409);
  const admission = await prisma.$transaction(async (tx) => {
    await tx.bed.update({ where: { id: bedId }, data: { status: 'OCCUPIED' } });
    return tx.admission.create({ data: { patientId, bedId, doctorId, reason },
      include: { bed: { include: { ward:true } }, patient: { select: { name:true, patientUid:true } }, doctor: { select: { name:true } } } });
  });
  if (io) io.emit('bed_status_updated', { bedId, status: 'OCCUPIED', wardId: bed.wardId });
  return admission;
}

export async function discharge(admissionId, { dischargeSummary }) {
  const admission = await prisma.admission.findUnique({ where: { id: admissionId } });
  if (!admission) throw new AppError('Admission not found', 404);
  if (admission.dischargedAt) throw new AppError('Patient already discharged', 400);
  const [updated] = await prisma.$transaction([
    prisma.admission.update({ where: { id: admissionId }, data: { dischargedAt: new Date(), dischargeSummary } }),
    prisma.bed.update({ where: { id: admission.bedId }, data: { status: 'AVAILABLE' } }),
  ]);
  if (io) io.emit('bed_status_updated', { bedId: admission.bedId, status: 'AVAILABLE' });
  return updated;
}

export async function activeAdmissions() {
  return prisma.admission.findMany({ where: { dischargedAt: null },
    include: { patient: { select: { name:true, patientUid:true } }, bed: { include: { ward: { select: { name:true } } } }, doctor: { select: { name:true } } },
    orderBy: { admittedAt: 'desc' } });
}
