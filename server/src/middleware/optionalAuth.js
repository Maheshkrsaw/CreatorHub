import jwt from 'jsonwebtoken';
import { randomUUID } from 'node:crypto';
import User from '../models/User.js';
import { env } from '../config/env.js';

export async function optionalAuth(req, res, next) {
  try {
    const cookieToken = req.cookies?.creatorhub_token;
    const header = req.headers.authorization;
    const bearerToken = header?.startsWith('Bearer ') ? header.slice(7) : null;
    const token = cookieToken || bearerToken;

    if (token) {
      if (!env.JWT_SECRET) return res.status(500).json({ success: false, message: 'Authentication is not configured on the server.' });
      const payload = jwt.verify(token, env.JWT_SECRET);
      const user = await User.findById(payload.sub).select('_id name email role createdAt');
      if (!user) return res.status(401).json({ success: false, message: 'Your session is no longer valid. Please log in again.' });
      req.user = user;
      req.ownerId = `user-${user._id}`;
      return next();
    }

    let guestId = req.cookies?.creatorhub_guest;
    if (!guestId || !/^[0-9a-f-]{36}$/i.test(guestId)) {
      guestId = randomUUID();
      res.cookie('creatorhub_guest', guestId, {
        httpOnly: true,
        secure: env.NODE_ENV === 'production',
        sameSite: env.NODE_ENV === 'production' ? 'none' : 'lax',
        maxAge: 24 * 60 * 60 * 1000,
        path: '/',
      });
    }
    req.guestId = guestId;
    req.ownerId = `guest-${guestId}`;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Your session is invalid or expired. Please sign in again.' });
    }
    next(error);
  }
}
