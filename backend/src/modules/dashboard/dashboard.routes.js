import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { prisma } from '../../config/db.js';
const router = Router();
router.use(authenticate);

router.get('/admin', authorize('ADMIN','RECEPTIONIST'), catchAsync(async (req, res) => {
  const today = new Date(); today.setHours(0,0,0,0);
  const [totalPatients, todayAppointments, occupiedBeds, totalBeds, pendingLabTests, todayRevenue] = await Promise.all([
    prisma.patient.count(),
    prisma.appointment.count({ where: { scheduledAt: { gte: today }, status: { not: 'CANCELLED' } } }),
    prisma.bed.count({ where: { status: 'OCCUPIED' } }),
    prisma.bed.count(),
    prisma.labTest.count({ where: { status: { in: ['ORDERED','SAMPLE_COLLECTED','PROCESSING'] } } }),
    prisma.payment.aggregate({ _sum: { amount: true }, where: { paidAt: { gte: today } } }),
  ]);
  res.json({ success:true, data: {
    totalPatients, todayAppointments, pendingLabTests,
    bedOccupancy: { occupied: occupiedBeds, total: totalBeds, rate: totalBeds ? Math.round((occupiedBeds/totalBeds)*100) : 0 },
    todayRevenue: Number(todayRevenue._sum.amount) || 0,
  }});
}));

router.get('/doctor', authorize('DOCTOR','NURSE'), catchAsync(async (req, res) => {
  const doctor = await prisma.doctor.findUnique({ where: { userId: req.user.id } });
  if (!doctor) return res.status(404).json({ success:false, message:'Doctor profile not found' });
  const today = new Date(); today.setHours(0,0,0,0);
  const [todayAppts, pendingAppts, recentPatients] = await Promise.all([
    prisma.appointment.findMany({ where: { doctorId: doctor.id, scheduledAt: { gte: today }, status: { not: 'CANCELLED' } }, orderBy: { queueNo: 'asc' }, include: { patient: { select: { name:true, patientUid:true, dob:true } } } }),
    prisma.appointment.count({ where: { doctorId: doctor.id, status: 'CONFIRMED' } }),
    prisma.ehrRecord.findMany({ where: { doctorId: doctor.id }, orderBy: { createdAt: 'desc' }, take: 5, include: { patient: { select: { name:true, patientUid:true } } } }),
  ]);
  res.json({ success:true, data: { todayAppts, pendingAppts, recentPatients } });
}));

router.get('/patient', catchAsync(async (req, res) => {
  const patient = await prisma.patient.findUnique({ where: { userId: req.user.id } });
  if (!patient) return res.status(404).json({ success:false, message:'Patient profile not found' });
  const [upcomingAppts, recentEhr, pendingBills] = await Promise.all([
    prisma.appointment.findMany({ where: { patientId: patient.id, scheduledAt: { gte: new Date() }, status: { in: ['CONFIRMED','PENDING'] } }, take: 5, include: { doctor: { select: { name:true, specialization:true } } } }),
    prisma.ehrRecord.findMany({ where: { patientId: patient.id }, orderBy: { createdAt: 'desc' }, take: 3, include: { prescriptions:true } }),
    prisma.invoice.count({ where: { patientId: patient.id, status: { in: ['ISSUED','PARTIALLY_PAID','OVERDUE'] } } }),
  ]);
  res.json({ success:true, data: { upcomingAppts, recentEhr, pendingBills } });
}));

export default router;
