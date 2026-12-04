import express from 'express';
import {
  getOrganizations,
  getOrganizationBySlug,
  getOrganizationStats,
  updateOrganization,
} from '../controllers/organizationController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getOrganizations);
router.get('/:slug', getOrganizationBySlug);
router.get('/:slug/stats', getOrganizationStats);

// Protected routes (Admin only - description update only)
router.put('/:id', authenticate, authorize('admin'), updateOrganization);

export default router;
