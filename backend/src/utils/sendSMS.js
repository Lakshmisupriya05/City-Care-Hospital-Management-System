import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

export async function sendSMS(to, body) {
  if (!env.TWILIO_ACCOUNT_SID) { logger.warn(`SMS skipped (Twilio not configured): ${to}`); return; }
  try {
    const twilio = (await import('twilio')).default;
    const client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN);
    await client.messages.create({ body, from: env.TWILIO_PHONE, to });
    logger.info(`SMS sent to ${to}`);
  } catch (err) {
    logger.error('SMS send failed:', err.message);
  }
}
