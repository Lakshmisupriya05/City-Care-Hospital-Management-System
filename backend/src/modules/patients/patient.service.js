import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';
import { generatePatientUid } from '../../utils/generators.js';

export async function list({ search, category, page = 1, limit = 20 }) {
  const skip = (Number(page) - 1) * Number(limit);
  const where = {
    ...(search && { OR: [{ name: { contains: search, mode: 'insensitive' } }, { patientUid: { contains: search, mode: 'insensitive' } }, { phone: { contains: search } }] }),
    ...(category && { category }),
  };
  const [patients, total] = await Promise.all([
    prisma.patient.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' },
      select: { id:true, patientUid:true, name:true, dob:true, gender:true, phone:true, bloodGroup:true, category:true, createdAt:true } }),
    prisma.patient.count({ where }),
  ]);
  return { patients, total, page: Number(page), pages: Math.ceil(total / Number(limit)) };
}

export async function create(body) {
  const { name, dob, gender, phone, address, bloodGroup, category, allergies, chronicConds, emergencyContact } = body;
  const patientUid = await generatePatientUid(prisma);
  return prisma.patient.create({ data: { patientUid, name, dob: new Date(dob), gender, phone, address, bloodGroup, category: category || 'ADULT', allergies, chronicConds, emergencyContact } });
}

export async function get(id) {
  const p = await prisma.patient.findUnique({ where: { id },
    include: { _count: { select: { appointments:true, ehrRecords:true, admissions:true, invoices:true } } } });
  if (!p) throw new AppError('Patient not found', 404);
  return p;
}

export async function update(id, body) {
  await get(id);
  return prisma.patient.update({ where: { id }, data: body });
}

export async function remove(id) {
  const p = await prisma.patient.findUnique({ where: { id } });
  if (!p) throw new AppError('Patient not found', 404);
  if (p.userId) await prisma.user.update({ where: { id: p.userId }, data: { isActive: false } });
}

export async function history(id) {
  const [ehrRecords, labTests, admissions, prescriptions] = await Promise.all([
    prisma.ehrRecord.findMany({ where: { patientId: id }, orderBy: { createdAt: 'desc' }, include: { doctor: { select: { name:true, specialization:true } }, prescriptions:true } }),
    prisma.labTest.findMany({ where: { patientId: id }, orderBy: { orderedAt: 'desc' } }),
    prisma.admission.findMany({ where: { patientId: id }, orderBy: { admittedAt: 'desc' }, include: { bed: { include: { ward: { select: { name:true } } } }, doctor: { select: { name:true } } } }),
    prisma.prescription.findMany({ where: { ehr: { patientId: id } }, orderBy: { createdAt: 'desc' } }),
  ]);
  return { ehrRecords, labTests, admissions, prescriptions };
}

export async function timeline(id) {
  const [appointments, admissions] = await Promise.all([
    prisma.appointment.findMany({ where: { patientId: id }, orderBy: { scheduledAt: 'desc' }, include: { doctor: { select: { name:true, specialization:true } } } }),
    prisma.admission.findMany({ where: { patientId: id }, include: { bed: { include: { ward: { select: { name:true } } } } } }),
  ]);
  return [
    ...appointments.map(a => ({ type: 'appointment', date: a.scheduledAt, data: a })),
    ...admissions.map(a => ({ type: 'admission', date: a.admittedAt, data: a })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));
}
