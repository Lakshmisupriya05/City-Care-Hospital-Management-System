import * as svc from './patient.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
export const list     = catchAsync(async (req, res) => res.json({ success:true, data: await svc.list(req.query) }));
export const create   = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.create(req.body) }));
export const get      = catchAsync(async (req, res) => res.json({ success:true, data: await svc.get(req.params.id) }));
export const update   = catchAsync(async (req, res) => res.json({ success:true, data: await svc.update(req.params.id, req.body) }));
export const remove   = catchAsync(async (req, res) => { await svc.remove(req.params.id); res.json({ success:true, message:'Patient deactivated' }); });
export const history  = catchAsync(async (req, res) => res.json({ success:true, data: await svc.history(req.params.id) }));
export const timeline = catchAsync(async (req, res) => res.json({ success:true, data: await svc.timeline(req.params.id) }));
