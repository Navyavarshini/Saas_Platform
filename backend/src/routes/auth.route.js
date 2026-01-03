import express from 'express';
import {
  registerTenant,
  login,
  getCurrentUser,
  logout
} from '../controllers/auth.controller.js';

import { authMiddleware } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public
router.post('/register-tenant', registerTenant);
router.post('/login', login);

// Protected
router.get('/me', authMiddleware, getCurrentUser);
router.post('/logout', authMiddleware, logout);

export default router;
