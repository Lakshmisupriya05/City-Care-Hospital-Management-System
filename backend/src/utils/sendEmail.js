import nodemailer from 'nodemailer';
import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: Number(env.SMTP_PORT),
  secure: env.SMTP_PORT === '465',
  auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
});

export async function sendEmail({ to, subject, html, attachments = [] }) {
  if (!env.SMTP_USER) { logger.warn(`Email skipped (SMTP not configured): ${to}`); return; }
  try {
    await transporter.sendMail({ from: env.EMAIL_FROM, to, subject, html, attachments });
    logger.info(`Email sent to ${to}: ${subject}`);
  } catch (err) {
    logger.error('Email send failed:', err.message);
  }
}
