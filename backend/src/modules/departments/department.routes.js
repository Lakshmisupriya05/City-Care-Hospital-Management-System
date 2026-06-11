import { Router } from 'express';
import { authenticate, authorize } from '../../middleware/auth.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { prisma } from '../../config/db.js';
const router = Router();
router.get('/', catchAsync(async (req, res) => {
  const depts = await prisma.department.findMany({ where: { isActive: true }, include: { doctors: { where: { isAvailable: true }, select: { id:true, name:true, specialization:true, consultationFee:true } } } });
  res.json({ success:true, data: depts });
}));
router.post('/', authenticate, authorize('ADMIN'), catchAsync(async (req, res) => {
  const d = await prisma.department.create({ data: req.body });
  res.status(201).json({ success:true, data: d });
}));
router.patch('/:id', authenticate, authorize('ADMIN'), catchAsync(async (req, res) => {
  const d = await prisma.department.update({ where: { id: req.params.id }, data: req.body });
  res.json({ success:true, data: d });
}));
export default router;
