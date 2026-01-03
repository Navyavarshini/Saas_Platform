import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Generate JWT token
 */
export const generateToken = (payload) => {
  if (!payload) {
    throw new Error('JWT payload is required');
  }

  return jwt.sign(payload, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn
  });
};

/**
 * Verify JWT token
 */
export const verifyToken = (token) => {
  if (!token) {
    throw new Error('Token is required');
  }

  return jwt.verify(token, env.jwt.secret);
};
