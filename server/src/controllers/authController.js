import jwt from 'jsonwebtoken';
import { z } from 'zod';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { env } from '../config/env.js';

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must contain at least 2 characters.').max(60),
  email: z.string().trim().email('Enter a valid email address.').max(254),
  password: z.string().min(8, 'Password must be at least 8 characters.').max(72).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 bytes or fewer.'),
});
const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').max(254),
  password: z.string().min(1, 'Password is required.').max(72).refine(value => Buffer.byteLength(value, 'utf8') <= 72, 'Password must be 72 bytes or fewer.'),
});

function ensureAuthConfig() {
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 32) {
    const error = new Error('Set JWT_SECRET to a random string of at least 32 characters in server/.env.');
    error.statusCode = 503;
    throw error;
  }
  if (mongoose.connection.readyState !== 1) {
    const error = new Error('Database is not connected. Check MONGODB_URI and MongoDB status.');
    error.statusCode = 503;
    throw error;
  }
}
function issueSession(user, res) {
  const token = jwt.sign({ sub: user._id.toString() }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN });
  res.cookie('creatorhub_token', token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}
function publicUser(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    plan: user.plan || 'free',
    usage: {
      videoMinutesProcessed: user.usage?.videoMinutesProcessed ?? 0,
      audioMinutesProcessed: user.usage?.audioMinutesProcessed ?? 0,
      aiRequests: user.usage?.aiRequests ?? 0,
    },
    createdAt: user.createdAt,
  };
}

export async function register(req, res, next) {
  try {
    ensureAuthConfig();
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0].message, errors: parsed.error.flatten().fieldErrors });
    const { name, email, password } = parsed.data;
    const normalizedEmail = email.toLowerCase();
    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    }
    const user = await User.create({ name, email: normalizedEmail, password });
    issueSession(user, res);
    return res.status(201).json({ success: true, message: 'Account created successfully.', user: publicUser(user) });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    ensureAuthConfig();
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ success: false, message: parsed.error.issues[0].message, errors: parsed.error.flatten().fieldErrors });
    const email = parsed.data.email.toLowerCase();
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(parsed.data.password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    issueSession(user, res);
    return res.json({ success: true, message: 'Logged in successfully.', user: publicUser(user) });
  } catch (error) { next(error); }
}

export function getCurrentUser(req, res) {
  return res.json({ success: true, user: publicUser(req.user) });
}

export function logout(req, res) {
  res.clearCookie('creatorhub_token', {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
    path: '/',
  });
  return res.json({ success: true, message: 'Logged out successfully.' });
}
