import * as svc from './billing.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
export const list          = catchAsync(async (req, res) => res.json({ success:true, data: await svc.list(req.query) }));
export const create        = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.create(req.body) }));
export const get           = catchAsync(async (req, res) => res.json({ success:true, data: await svc.get(req.params.id) }));
export const update        = catchAsync(async (req, res) => res.json({ success:true, data: await svc.update(req.params.id, req.body) }));
export const addItems      = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.addItems(req.params.id, req.body.items) }));
export const recordPayment = catchAsync(async (req, res) => res.json({ success:true, data: await svc.recordPayment(req.params.id, req.body) }));
export const downloadPdf   = catchAsync(async (req, res) => {
  const pdf = await svc.downloadPdf(req.params.id);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="invoice.pdf"` });
  res.send(pdf);
});
