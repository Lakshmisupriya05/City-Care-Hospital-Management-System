import { Router } from 'express';
import { catchAsync } from '../../utils/catchAsync.js';
import * as svc from './chatbot.service.js';
const router = Router();
router.post('/message', catchAsync(async (req, res) => {
  const { message, sessionId } = req.body;
  if (!message) return res.status(400).json({ success:false, message:'Message required' });
  res.json({ success:true, data: await svc.processMessage(message, sessionId) });
}));
router.get('/departments', catchAsync(async (req, res) => {
  res.json({ success:true, data: await svc.getDepartmentSuggestions() });
}));
export default router;
