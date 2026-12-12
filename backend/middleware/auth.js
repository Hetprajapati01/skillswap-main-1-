import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export async function protect(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;

    if (!token)
      return res.status(401).json({
        message: 'Authentication required',
      });

    const payload = jwt.verify(token, process.env.JWT_SECRET);

    req.user = await User.findById(payload.id);

    if (!req.user)
      return res.status(401).json({
        message: 'Account no longer exists',
      });

    next();
  } catch (error) {
    res.status(401).json({
      message:
        error.name === 'TokenExpiredError'
          ? 'Session expired'
          : 'Invalid authentication token',
    });
  }
}

export async function optionalAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.startsWith('Bearer ')
      ? req.headers.authorization.slice(7)
      : null;

    if (token) {
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(payload.id);
    }

    next();
  } catch {
    next();
  }
}