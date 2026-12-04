/**
 * Sync Routes
 * Routes for data synchronization operations
 */

import express from 'express';
import {
  getSyncStatus,
  syncClans,
  syncPlayers,
  syncFull,
  syncSpecificClan,
  syncSpecificPlayer,
  captureSnapshot,
  getScheduledJobs,
  getSyncErrors,
} from '../controllers/syncController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All sync routes require authentication
router.use(authenticate);

// Get sync status (available to all authenticated users)
router.get('/status', getSyncStatus);

// Get scheduled jobs info (admin only)
router.get('/jobs', authorize('admin'), getScheduledJobs);

// Get sync errors (admin only)
router.get('/errors', authorize('admin'), getSyncErrors);

// Trigger synchronization (admin and moderators)
router.post('/clans', authorize('admin', 'moderator'), syncClans);
router.post('/players', authorize('admin', 'moderator'), syncPlayers);
router.post('/full', authorize('admin'), syncFull);
router.post('/snapshot', authorize('admin'), captureSnapshot);

// Sync specific entities (admin and moderators)
router.post('/clan/:clanTag', authorize('admin', 'moderator'), syncSpecificClan);
router.post('/player/:playerTag', authorize('admin', 'moderator'), syncSpecificPlayer);

export default router;
