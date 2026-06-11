import * as svc from './ehr.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
export const create         = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.create(req.body, req.user.id) }));
export const list           = catchAsync(async (req, res) => res.json({ success:true, data: await svc.list(req.query) }));
export const get            = catchAsync(async (req, res) => res.json({ success:true, data: await svc.get(req.params.id) }));
export const update         = catchAsync(async (req, res) => res.json({ success:true, data: await svc.update(req.params.id, req.body) }));
export const addPrescription = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.addPrescription(req.params.id, req.body.items) }));
export const getPrescriptions = catchAsync(async (req, res) => res.json({ success:true, data: await svc.getPrescriptions(req.params.id) }));
