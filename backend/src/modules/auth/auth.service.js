import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { prisma } from '../../config/db.js';
import { redis } from '../../config/redis.js';
import { env } from '../../config/env.js';
import { AppError } from '../../middleware/errorHandler.js';
import { sendEmail } from '../../utils/sendEmail.js';
import { generatePatientUid } from '../../utils/generators.js';

const SALT = 12;

function signTokens(userId, role) {
  const accessToken = jwt.sign({ sub: userId, role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
  const refreshToken = jwt.sign({ sub: userId }, env.JWT_REFRESH_SECRET, { expiresIn: env.JWT_REFRESH_EXPIRES_IN });
  return { accessToken, refreshToken };
}

export async function register(body) {
  const { email, password, role = 'PATIENT', name, phone, dob, gender } = body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new AppError('Email already registered', 409);
  const passwordHash = await bcrypt.hash(password, SALT);
  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({ data: { email, passwordHash, role } });
    if (role === 'PATIENT') {
      const patientUid = await generatePatientUid(tx);
      await tx.patient.create({
        data: { userId: u.id, patientUid, name: name || email, phone: phone || '', dob: dob ? new Date(dob) : new Date(), gender: gender || 'OTHER' },
      });
    }
    return u;
  });
  const tokens = signTokens(user.id, user.role);
  await redis.setex(`refresh:${user.id}`, 30 * 24 * 60 * 60, tokens.refreshToken).catch(() => {});
  return { userId: user.id, role: user.role, ...tokens };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) throw new AppError('Invalid credentials', 401);
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw new AppError('Invalid credentials', 401);
  if (user.mfaEnabled) return { mfaRequired: true, userId: user.id };
  const tokens = signTokens(user.id, user.role);
  await redis.setex(`refresh:${user.id}`, 30 * 24 * 60 * 60, tokens.refreshToken).catch(() => {});
  return { userId: user.id, role: user.role, ...tokens };
}

export async function refreshToken(token) {
  if (!token) throw new AppError('Refresh token required', 401);
  let payload;
  try { payload = jwt.verify(token, env.JWT_REFRESH_SECRET); } catch { throw new AppError('Invalid refresh token', 401); }
  const user = await prisma.user.findUnique({ where: { id: payload.sub }, select: { id: true, role: true, isActive: true } });
  if (!user || !user.isActive) throw new AppError('User inactive', 401);
  const tokens = signTokens(user.id, user.role);
  await redis.setex(`refresh:${user.id}`, 30 * 24 * 60 * 60, tokens.refreshToken).catch(() => {});
  return tokens;
}

export async function logout(userId) {
  await redis.del(`refresh:${userId}`).catch(() => {});
}

export async function setupMfa(userId) {
  const secret = speakeasy.generateSecret({ name: `HMS-${userId}`, length: 20 });
  await prisma.user.update({ where: { id: userId }, data: { mfaSecret: secret.base32 } });
  const qrCode = await QRCode.toDataURL(secret.otpauth_url);
  return { secret: secret.base32, qrCode };
}

export async function verifyMfa(userId, token) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user?.mfaSecret) throw new AppError('MFA not set up', 400);
  const valid = speakeasy.totp.verify({ secret: user.mfaSecret, encoding: 'base32', token, window: 1 });
  if (!valid) throw new AppError('Invalid MFA token', 401);
  if (!user.mfaEnabled) await prisma.user.update({ where: { id: userId }, data: { mfaEnabled: true } });
  const tokens = signTokens(userId, user.role);
  await redis.setex(`refresh:${userId}`, 30 * 24 * 60 * 60, tokens.refreshToken).catch(() => {});
  return tokens;
}

export async function getProfile(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true, mfaEnabled: true, createdAt: true,
      patient: { select: { id: true, patientUid: true, name: true, phone: true } },
      doctor: { select: { id: true, name: true, specialization: true, departmentId: true } },
      staff: { select: { id: true, name: true, designation: true } },
    },
  });
  if (!user) throw new AppError('User not found', 404);
  return user;
}

export async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) throw new AppError('Current password is incorrect', 400);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash: await bcrypt.hash(newPassword, SALT) } });
  await redis.del(`refresh:${userId}`).catch(() => {});
}

export async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) return;
  const token = jwt.sign({ sub: user.id }, env.JWT_SECRET, { expiresIn: '1h' });
  await redis.setex(`pwd_reset:${user.id}`, 3600, token).catch(() => {});
  await sendEmail({ to: email, subject: 'Password Reset - HMS', html: `<p>Click to reset: <a href="${env.FRONTEND_URL}/auth/reset-password?token=${token}">Reset Password</a> (expires in 1 hour)</p>` });
}

export async function resetPassword(token, newPassword) {
  let payload;
  try { payload = jwt.verify(token, env.JWT_SECRET); } catch { throw new AppError('Invalid or expired reset token', 400); }
  await prisma.user.update({ where: { id: payload.sub }, data: { passwordHash: await bcrypt.hash(newPassword, SALT) } });
  await redis.del(`pwd_reset:${payload.sub}`).catch(() => {});
}
