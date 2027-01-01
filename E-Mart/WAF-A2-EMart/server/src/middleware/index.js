
import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';
import { User } from '../models/index.js';

// Throw an error with a specific HTTP status code.
export const fail = (status, message) => {
  throw Object.assign(new Error(message), { status });
};

// Check whether the user is logged in.
export async function auth(req, res, next) {
  try {
    const token = req.headers.authorization?.slice(7);
    const decoded = jwt.verify(token, env.JWT_SECRET);

    req.user = await User.findById(decoded.id);
  } catch {}

  if (!req.user) {
    fail(401, 'Please log in');
  }

  next();
}

// Allow access only to admin users.
export const admin = (req, res, next) => {
  return req.user.role === 'admin'
    ? next()
    : fail(403, 'Admins only');
};

// Handle errors and send the appropriate response.
export function errors(e, req, res, next) {
  const status =
    e.status ||
    (e.code === 11000
      ? 409
      : ['ValidationError', 'CastError'].includes(e.name)
        ? 400
        : 500);

  if (status === 500) {
    console.error(e);
  }

  res.status(status).json({
    message:
      e.code === 11000
        ? 'That record already exists'
        : status === 500
          ? 'Server error'
          : e.message
  });
}
