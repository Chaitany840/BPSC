import { Router } from 'express';
import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import User from '../models/User.js';
import {
  getClearCookieOptions,
  getCookieOptions,
  requireAuth,
  signAuthToken,
} from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8).max(128),
  targetExam: z.string().trim().max(100).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
});

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

const forgotSchema = z.object({ email: z.string().trim().email() });
const resetSchema = z.object({
  email: z.string().trim().email(),
  token: z.string().min(6),
  newPassword: z.string().min(8).max(128),
});

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  targetExam: z.string().trim().max(100).optional(),
  preferredLanguage: z.enum(['en', 'hi']).optional(),
  dailyTarget: z.union([z.literal(20), z.literal(30), z.literal(50), z.literal(100)]).optional(),
});

const sanitizeUser = (u) => ({
  id: u._id.toString(),
  name: u.name,
  email: u.email,
  role: u.role,
  targetExam: u.targetExam,
  preferredLanguage: u.preferredLanguage,
  dailyTarget: u.dailyTarget,
  streakDays: u.streakDays,
  totalStudySeconds: u.totalStudySeconds,
  createdAt: u.createdAt,
});

router.post('/register', validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password, targetExam, preferredLanguage } = req.validatedBody;
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      passwordHash,
      role: 'student',
      targetExam: targetExam || '71st BPSC CCE Prelims',
      preferredLanguage: preferredLanguage || 'en',
      lastLoginAt: new Date(),
    });

    const token = signAuthToken(user);
    res.cookie('pz_token', token, getCookieOptions());
    res.status(201).json({ user: sanitizeUser(user), token });
  } catch (err) {
    next(err);
  }
});

router.post('/login', validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');
    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken(user);
    res.cookie('pz_token', token, getCookieOptions());
    res.json({ user: sanitizeUser(user), token });
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (_req, res) => {
  res.clearCookie('pz_token', getClearCookieOptions());
  res.json({ message: 'Logged out successfully.' });
});

router.get('/me', requireAuth, async (req, res) => {
  res.json({ user: sanitizeUser(req.user) });
});

router.patch('/profile', requireAuth, validateBody(profileUpdateSchema), async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: req.validatedBody },
      { new: true, runValidators: true }
    );
    res.json({ user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
});

router.post('/forgot-password', validateBody(forgotSchema), async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.validatedBody.email.toLowerCase() });
    // Always return generic message to avoid user enumeration
    if (!user) {
      return res.json({
        message: 'If an account matches that email, a password reset token has been generated.',
      });
    }
    const rawToken = crypto.randomBytes(20).toString('hex');
    user.resetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetTokenExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save();

    res.json({
      message: 'Password reset token generated (valid 30 minutes). Configure SMTP in production.',
      ...(process.env.NODE_ENV !== 'production' ? { devResetToken: rawToken } : {}),
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-password', validateBody(resetSchema), async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.validatedBody;
    const hash = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      email: email.toLowerCase(),
      resetTokenHash: hash,
      resetTokenExpires: { $gt: new Date() },
    }).select('+resetTokenHash +resetTokenExpires');

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token.' });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    user.resetTokenHash = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    res.json({ message: 'Password reset successfully. Please log in.' });
  } catch (err) {
    next(err);
  }
});

export default router;
