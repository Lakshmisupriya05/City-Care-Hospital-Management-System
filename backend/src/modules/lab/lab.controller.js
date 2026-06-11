import * as svc from './lab.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
export const order        = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.order(req.body) }));
export const list         = catchAsync(async (req, res) => res.json({ success:true, data: await svc.list(req.query) }));
export const get          = catchAsync(async (req, res) => res.json({ success:true, data: await svc.get(req.params.id) }));
export const updateStatus = catchAsync(async (req, res) => res.json({ success:true, data: await svc.updateStatus(req.params.id, req.body.status) }));
export const uploadResult = catchAsync(async (req, res) => res.json({ success:true, data: await svc.uploadResult(req.params.id, req.body.resultData, req.file) }));
export const downloadPdf  = catchAsync(async (req, res) => {
  const pdf = await svc.downloadPdf(req.params.id);
  res.set({ 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="lab-report.pdf"` });
  res.send(pdf);
});
