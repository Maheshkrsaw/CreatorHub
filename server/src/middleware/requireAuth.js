import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { env } from '../config/env.js';

export async function requireAuth(req, res, next) {
  try {
    const cookieToken = req.cookies?.creatorhub_token;
    const header = req.headers.authorization;
    const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : null;
    const token = cookieToken || bearerToken;

    if (!token) return res.status(401).json({ success: false, message: 'Please log in to continue.' });
    if (!env.JWT_SECRET) return res.status(500).json({ success: false, message: 'Authentication is not configured on the server.' });

    const payload = jwt.verify(token, env.JWT_SECRET);
    const user = await User.findById(payload.sub).select('_id name email role createdAt');
    if (!user) return res.status(401).json({ success: false, message: 'Your session is no longer valid. Please log in again.' });

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Your session is invalid or expired. Please log in again.' });
    }
    next(error);
  }
}
