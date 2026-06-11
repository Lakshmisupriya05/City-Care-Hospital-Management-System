import * as svc from './appointment.service.js';
import { prisma } from '../../config/db.js';
import { catchAsync } from '../../utils/catchAsync.js';
export const list        = catchAsync(async (req, res) => res.json({ success:true, data: await svc.list(req.query) }));
export const book        = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.book(req.body) }));
export const liveQueue   = catchAsync(async (req, res) => res.json({ success:true, data: await svc.liveQueue(req.params.doctorId) }));
export const get         = catchAsync(async (req, res) => {
  const d = await prisma.appointment.findUnique({ where: { id: req.params.id }, include: { patient:true, doctor:{ include:{ department:true } }, ehrRecord:true } });
  if (!d) return res.status(404).json({ success:false, message:'Not found' });
  res.json({ success:true, data: d });
});
export const update      = catchAsync(async (req, res) => res.json({ success:true, data: await prisma.appointment.update({ where:{ id: req.params.id }, data: req.body }) }));
export const updateStatus = catchAsync(async (req, res) => res.json({ success:true, data: await svc.updateStatus(req.params.id, req.body.status) }));
export const cancel      = catchAsync(async (req, res) => res.json({ success:true, data: await svc.cancel(req.params.id, req.user.id, req.user.role) }));
