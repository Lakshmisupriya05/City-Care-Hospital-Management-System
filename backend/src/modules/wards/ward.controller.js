import * as svc from './ward.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
export const list             = catchAsync(async (req, res) => res.json({ success:true, data: await svc.list() }));
export const create           = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.create(req.body) }));
export const getBeds          = catchAsync(async (req, res) => res.json({ success:true, data: await svc.getBeds(req.params.id) }));
export const updateBed        = catchAsync(async (req, res) => res.json({ success:true, data: await svc.updateBed(req.params.bedId, req.body) }));
export const admit            = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.admit(req.body) }));
export const discharge        = catchAsync(async (req, res) => res.json({ success:true, data: await svc.discharge(req.params.id, req.body) }));
export const activeAdmissions = catchAsync(async (req, res) => res.json({ success:true, data: await svc.activeAdmissions() }));
