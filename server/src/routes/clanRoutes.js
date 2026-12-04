import express from 'express';
import {
  getClans,
  getClanBySlug,
  getClanByTag,
  getClanMembers,
  getClanWar,
  getClanWarLeague,
  getCapitalRaids,
  getClanHistory,
  getCwlWar,
  createClan,
  updateClan,
  syncClan,
  deleteClan,
} from '../controllers/clanController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getClans);
router.get('/slug/:slug', getClanBySlug);
router.get('/tag/:tag', getClanByTag);
router.get('/cwl/war', getCwlWar);
router.get('/:slug/members', getClanMembers);
router.get('/:slug/war', getClanWar);
router.get('/:slug/cwl', getClanWarLeague);
router.get('/:slug/capital', getCapitalRaids);
router.get('/:slug/history', getClanHistory);

// Protected routes (Admin/Moderator)
router.post('/', authenticate, authorize('admin', 'moderator'), createClan);
router.put('/:id', authenticate, authorize('admin', 'moderator'), updateClan);
router.post('/:id/sync', authenticate, authorize('admin', 'moderator'), syncClan);
router.delete('/:id', authenticate, authorize('admin'), deleteClan);

export default router;
