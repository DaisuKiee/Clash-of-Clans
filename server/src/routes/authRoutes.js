import express from 'express';
import {
  register,
  login,
  verifyPlayer,
  getMe,
  updatePassword,
  getAdministrators,
  updateAdministrator,
  deleteAdministrator,
} from '../controllers/authController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Public routes with rate limiting
router.post('/login', authLimiter, login);
// Player account verification (in-game API token) — rate-limited like login.
router.post('/verify-player', authLimiter, verifyPlayer);

// Protected routes
router.get('/me', authenticate, getMe);
router.put('/password', authenticate, updatePassword);

// Admin only routes
router.post('/register', authenticate, authorize('admin'), register);
router.get('/admins', authenticate, authorize('admin'), getAdministrators);
router.put('/admins/:id', authenticate, authorize('admin'), updateAdministrator);
router.delete('/admins/:id', authenticate, authorize('admin'), deleteAdministrator);

export default router;
