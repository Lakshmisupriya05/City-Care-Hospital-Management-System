import * as svc from './staff.service.js';
import { catchAsync } from '../../utils/catchAsync.js';
export const list             = catchAsync(async (req, res) => res.json({ success:true, data: await svc.list(req.query) }));
export const create           = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.create(req.body) }));
export const get              = catchAsync(async (req, res) => res.json({ success:true, data: await svc.get(req.params.id) }));
export const update           = catchAsync(async (req, res) => res.json({ success:true, data: await svc.update(req.params.id, req.body) }));
export const attendanceLogin  = catchAsync(async (req, res) => res.status(201).json({ success:true, data: await svc.attendanceLogin(req.params.id, req.ip) }));
export const attendanceLogout = catchAsync(async (req, res) => res.json({ success:true, data: await svc.attendanceLogout(req.params.id) }));
export const getAttendance    = catchAsync(async (req, res) => res.json({ success:true, data: await svc.getAttendance(req.params.id, req.query) }));
