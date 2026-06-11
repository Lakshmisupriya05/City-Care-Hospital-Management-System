import Bull from 'bull';
import { env } from '../config/env.js';
import { sendEmail } from './sendEmail.js';
import { sendSMS } from './sendSMS.js';
import { logger } from '../config/logger.js';

let notifQueue;
try {
  notifQueue = new Bull('notifications', env.REDIS_URL);
} catch (e) {
  logger.warn('Bull queue init failed - notifications will be synchronous');
}

const TEMPLATES = {
  APPOINTMENT_REMINDER: (p) => ({
    subject: `Appointment Reminder - ${new Date(p.scheduledAt).toLocaleDateString()}`,
    html: `<p>Dear ${p.patientName || 'Patient'}, your appointment is scheduled. Token #${p.queueNo}</p>`,
    sms: `HMS: Appointment reminder. Token: ${p.queueNo}`,
  }),
  LAB_REPORT_READY: (p) => ({
    subject: `Lab Report Ready - ${p.testName}`,
    html: `<p>Your ${p.testName} report is now available in the HMS portal.</p>`,
    sms: `HMS: Your ${p.testName} lab report is ready. Login to view.`,
  }),
  FOLLOWUP_REMINDER: (p) => ({
    subject: 'Follow-up Appointment Reminder',
    html: `<p>Reminder: Follow-up on ${new Date(p.followUpDate).toLocaleDateString()} with Dr. ${p.doctorName}</p>`,
    sms: `HMS: Follow-up reminder on ${new Date(p.followUpDate).toLocaleDateString()} with Dr. ${p.doctorName}`,
  }),
};

async function processNotification({ type, payload }) {
  const template = TEMPLATES[type];
  if (!template) return;
  const t = template(payload);
  if (payload.email) await sendEmail({ to: payload.email, subject: t.subject, html: t.html });
  if (payload.phone) await sendSMS(payload.phone, t.sms);
}

export async function queueNotification({ type, payload, delay }) {
  if (notifQueue) {
    const delayMs = delay ? Math.max(0, new Date(delay).getTime() - Date.now()) : 0;
    await notifQueue.add({ type, payload }, { delay: delayMs, attempts: 3, backoff: 5000 });
  } else {
    // Fallback: process immediately
    processNotification({ type, payload }).catch(e => logger.error('Notification error:', e.message));
  }
}

if (notifQueue) {
  notifQueue.process(async (job) => processNotification(job.data));
  notifQueue.on('failed', (job, err) => logger.error(`Notification job ${job.id} failed:`, err.message));
}

export { notifQueue };
