import { Router } from 'express';
import { authRateLimiter } from '../../middleware/rateLimiter.js';
import { authenticate } from '../../middleware/auth.js';
import * as ctrl from './auth.controller.js';

const router = Router();
router.post('/register', authRateLimiter, ctrl.register);
router.post('/login', authRateLimiter, ctrl.login);
router.post('/refresh', ctrl.refreshToken);
router.post('/logout', authenticate, ctrl.logout);
router.post('/mfa/setup', authenticate, ctrl.setupMfa);
router.post('/mfa/verify', ctrl.verifyMfa);
router.get('/me', authenticate, ctrl.getMe);
router.patch('/me/password', authenticate, ctrl.changePassword);
router.post('/forgot-password', authRateLimiter, ctrl.forgotPassword);
router.post('/reset-password', ctrl.resetPassword);
export default router;
