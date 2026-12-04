import { Organization, Clan } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import { clanService, playerService } from '../services/index.js';

/**
 * @desc    Get Always Filipino organization
 * @route   GET /api/organizations
 * @access  Public
 */
export const getOrganizations = asyncHandler(async (req, res) => {
  // Always return the single Always Filipino organization
  const organization = await Organization.findOne();
  
  res.json({
    success: true,
    data: organization ? [organization] : [],
  });
});

/**
 * @desc    Get organization by slug (always Always Filipino)
 * @route   GET /api/organizations/:slug
 * @access  Public
 */
export const getOrganizationBySlug = asyncHandler(async (req, res) => {
  const organization = await Organization.findOne();
  
  if (!organization) {
    return res.status(404).json({
      success: false,
      error: 'Organization not found. Please run database seed.',
    });
  }
  
  // Get clans for this organization
  const clans = await clanService.getClansByOrganization(organization._id);
  
  res.json({
    success: true,
    data: {
      organization,
      clans,
    },
  });
});

/**
 * @desc    Get organization statistics
 * @route   GET /api/organizations/:slug/stats
 * @access  Public
 */
export const getOrganizationStats = asyncHandler(async (req, res) => {
  const organization = await Organization.findOne();
  
  if (!organization) {
    return res.status(404).json({
      success: false,
      error: 'Organization not found',
    });
  }
  
  // Get clans for this organization
  const clans = await clanService.getClansByOrganization(organization._id);
  
  // Calculate statistics
  const stats = {
    totalClans: clans.length,
    totalMembers: clans.reduce((sum, clan) => sum + (clan.cachedApiData?.members || 0), 0),
    totalTrophies: clans.reduce((sum, clan) => sum + (clan.cachedApiData?.clanPoints || 0), 0),
    totalWins: clans.reduce((sum, clan) => sum + (clan.cachedApiData?.warWins || 0), 0),
    averageClanLevel: clans.length > 0
      ? (clans.reduce((sum, clan) => sum + (clan.cachedApiData?.clanLevel || 0), 0) / clans.length).toFixed(1)
      : 0,
  };
  
  // Get player statistics
  const clanTags = clans.map(clan => clan.clanTag);
  const playerStats = await playerService.getOrganizationPlayerStats(clanTags);
  
  res.json({
    success: true,
    data: {
      ...stats,
      ...playerStats,
    },
  });
});

/**
 * @desc    Update organization description only
 * @route   PUT /api/organizations/:id
 * @access  Private (Admin only)
 */
export const updateOrganization = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { description } = req.body;
  
  const organization = await Organization.findById(id);
  
  if (!organization) {
    return res.status(404).json({
      success: false,
      error: 'Organization not found',
    });
  }
  
  // Only allow updating description
  if (description !== undefined) {
    organization.description = description;
  }
  
  await organization.save();
  
  res.json({
    success: true,
    message: 'Organization description updated',
    data: organization,
  });
});
