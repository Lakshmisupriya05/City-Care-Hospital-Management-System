import { prisma } from '../../config/db.js';
import { AppError } from '../../middleware/errorHandler.js';

export async function create(body, doctorUserId) {
  const { appointmentId, patientId, diagnosis, clinicalNotes, vitals, followUpDate, prescriptions } = body;
  const doctor = await prisma.doctor.findUnique({ where: { userId: doctorUserId } });
  if (!doctor) throw new AppError('Doctor profile not found', 404);
  return prisma.$transaction(async (tx) => {
    await tx.appointment.update({ where: { id: appointmentId }, data: { status: 'COMPLETED' } });
    return tx.ehrRecord.create({
      data: { appointmentId, patientId, doctorId: doctor.id, diagnosis, clinicalNotes,
        vitals: vitals || {}, followUpDate: followUpDate ? new Date(followUpDate) : null,
        ...(prescriptions?.length && { prescriptions: { create: prescriptions } }),
      },
      include: { prescriptions:true, doctor:{ select:{ name:true } }, patient:{ select:{ name:true } } },
    });
  });
}

export async function list({ patientId, doctorId, page = 1, limit = 20 }) {
  const skip = (Number(page) - 1) * Number(limit);
  const where = { ...(patientId && { patientId }), ...(doctorId && { doctorId }) };
  const [records, total] = await Promise.all([
    prisma.ehrRecord.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' },
      include: { patient: { select: { name:true, patientUid:true } }, doctor: { select: { name:true, specialization:true } }, prescriptions:true, labTests:true } }),
    prisma.ehrRecord.count({ where }),
  ]);
  return { records, total, page: Number(page), pages: Math.ceil(total / Number(limit)) };
}

export async function get(id) {
  const r = await prisma.ehrRecord.findUnique({ where: { id },
    include: { patient:true, doctor:{ include:{ department:true } }, appointment:true, prescriptions:true, labTests:true } });
  if (!r) throw new AppError('EHR record not found', 404);
  return r;
}

export async function update(id, body) {
  return prisma.ehrRecord.update({ where: { id }, data: body });
}

export async function addPrescription(ehrId, items) {
  return prisma.prescription.createMany({ data: items.map(i => ({ ...i, ehrId })) });
}

export async function getPrescriptions(ehrId) {
  return prisma.prescription.findMany({ where: { ehrId }, orderBy: { createdAt: 'desc' } });
}
