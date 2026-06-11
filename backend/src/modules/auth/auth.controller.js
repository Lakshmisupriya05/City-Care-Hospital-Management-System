import * as service from './auth.service.js';
import { catchAsync } from '../../utils/catchAsync.js';

export const register = catchAsync(async (req, res) => res.status(201).json({ success: true, data: await service.register(req.body) }));
export const login = catchAsync(async (req, res) => res.json({ success: true, data: await service.login(req.body) }));
export const refreshToken = catchAsync(async (req, res) => res.json({ success: true, data: await service.refreshToken(req.body.refreshToken) }));
export const logout = catchAsync(async (req, res) => { await service.logout(req.user.id); res.json({ success: true, message: 'Logged out' }); });
export const setupMfa = catchAsync(async (req, res) => res.json({ success: true, data: await service.setupMfa(req.user.id) }));
export const verifyMfa = catchAsync(async (req, res) => res.json({ success: true, data: await service.verifyMfa(req.body.userId, req.body.token) }));
export const getMe = catchAsync(async (req, res) => res.json({ success: true, data: await service.getProfile(req.user.id) }));
export const changePassword = catchAsync(async (req, res) => { await service.changePassword(req.user.id, req.body); res.json({ success: true, message: 'Password updated' }); });
export const forgotPassword = catchAsync(async (req, res) => { await service.forgotPassword(req.body.email); res.json({ success: true, message: 'Reset link sent if email exists' }); });
export const resetPassword = catchAsync(async (req, res) => { await service.resetPassword(req.body.token, req.body.newPassword); res.json({ success: true, message: 'Password reset successful' }); });
