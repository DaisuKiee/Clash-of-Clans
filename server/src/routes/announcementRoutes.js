import express from 'express';
import {
  getAnnouncements,
  getAnnouncementById,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../controllers/announcementController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAnnouncements);
router.get('/:id', getAnnouncementById);

// Protected routes (Admin/Moderator)
router.post('/', authenticate, authorize('admin', 'moderator'), createAnnouncement);
router.put('/:id', authenticate, authorize('admin', 'moderator'), updateAnnouncement);
router.delete('/:id', authenticate, authorize('admin', 'moderator'), deleteAnnouncement);

export default router;
