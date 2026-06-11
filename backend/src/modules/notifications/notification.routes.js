import { Router } from 'express';
import { authenticate } from '../../middleware/auth.js';
import { catchAsync } from '../../utils/catchAsync.js';
import { prisma } from '../../config/db.js';
const router = Router();
router.use(authenticate);
router.get('/', catchAsync(async (req, res) => {
  const notifs = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: 'desc' }, take: 30 });
  res.json({ success:true, data: notifs });
}));
export default router;
