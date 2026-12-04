import express from 'express';
import {
  getPublicGiveaways,
  getGiveawayById,
  enterGiveaway,
  getVapidKey,
  getAllGiveaways,
  getGiveawayEntries,
  createGiveaway,
  updateGiveaway,
  endGiveaway,
  drawWinners,
  deleteGiveaway,
} from '../controllers/giveawayController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Admin-only list (must come before '/:id')
router.get('/all', authenticate, authorize('admin'), getAllGiveaways);
// VAPID public key for browser push subscription (must come before '/:id')
router.get('/vapid-public-key', getVapidKey);

// Public
router.get('/', getPublicGiveaways);
router.get('/:id', getGiveawayById);
// Entering verifies an in-game token — rate-limited like login.
router.post('/:id/enter', authLimiter, enterGiveaway);

// Admin management
router.get('/:id/entries', authenticate, authorize('admin'), getGiveawayEntries);
router.post('/', authenticate, authorize('admin'), createGiveaway);
router.put('/:id', authenticate, authorize('admin'), updateGiveaway);
router.post('/:id/end', authenticate, authorize('admin'), endGiveaway);
router.post('/:id/draw', authenticate, authorize('admin'), drawWinners);
router.delete('/:id', authenticate, authorize('admin'), deleteGiveaway);

export default router;
