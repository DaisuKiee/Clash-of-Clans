import express from 'express';
import {
  getPlayerByTag,
  getPlayerHistory,
  searchPlayers,
  getLeaderboard,
  syncPlayer,
  bulkSyncPlayers,
} from '../controllers/playerController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/search', searchPlayers);
router.get('/leaderboard', getLeaderboard);
router.get('/:tag/history', getPlayerHistory);
router.get('/:tag', getPlayerByTag);

// Protected routes (Admin/Moderator)
router.post('/:tag/sync', authenticate, authorize('admin', 'moderator'), syncPlayer);
router.post('/sync/bulk', authenticate, authorize('admin', 'moderator'), bulkSyncPlayers);

export default router;
