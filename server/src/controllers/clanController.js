import { Clan, Organization } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import { clanService, cocApiService, snapshotService } from '../services/index.js';
import { normalizeTag } from '../utils/cocApiHelper.js';

/**
 * @desc    Get all clans
 * @route   GET /api/clans
 * @access  Public
 */
export const getClans = asyncHandler(async (req, res) => {
  const { isActive = 'true' } = req.query;
  
  const query = {};
  if (isActive !== 'all') query.isActive = isActive === 'true';
  
  const clans = await Clan.find(query)
    .populate('organizationId')
    .sort({ isMainClan: -1, 'cachedApiData.clanLevel': -1 }); // Main clan first
  
  res.json({
    success: true,
    count: clans.length,
    data: clans,
  });
});

/**
 * @desc    Get clan by slug
 * @route   GET /api/clans/slug/:slug
 * @access  Public
 */
export const getClanBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  
  const clan = await clanService.getClanBySlug(slug);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  res.json({
    success: true,
    data: clan,
  });
});

/**
 * @desc    Get clan by tag
 * @route   GET /api/clans/tag/:tag
 * @access  Public
 */
export const getClanByTag = asyncHandler(async (req, res) => {
  const { tag } = req.params;
  
  const clan = await clanService.getClanByTag(tag);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  res.json({
    success: true,
    data: clan,
  });
});

/**
 * @desc    Get clan members
 * @route   GET /api/clans/:slug/members
 * @access  Public
 */
export const getClanMembers = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { sortBy = 'trophies', order = 'desc' } = req.query;
  
  const clan = await clanService.getClanBySlug(slug);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  let members = await clanService.getClanMembersFromDB(clan.clanTag);
  
  // Sort members
  const sortField = {
    trophies: 'cachedApiData.trophies',
    donations: 'cachedApiData.donations',
    warStars: 'cachedApiData.warStars',
    townHall: 'cachedApiData.townHallLevel',
    name: 'name',
  };
  
  const field = sortField[sortBy] || sortField.trophies;
  
  members.sort((a, b) => {
    const aValue = field.split('.').reduce((obj, key) => obj?.[key], a) || 0;
    const bValue = field.split('.').reduce((obj, key) => obj?.[key], b) || 0;
    
    return order === 'asc' ? aValue - bValue : bValue - aValue;
  });
  
  res.json({
    success: true,
    count: members.length,
    data: members,
  });
});

/**
 * @desc    Get clan war info
 * @route   GET /api/clans/:slug/war
 * @access  Public
 */
export const getClanWar = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  
  const clan = await clanService.getClanBySlug(slug);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  try {
    const warData = await cocApiService.getCurrentWar(clan.clanTag);
    
    res.json({
      success: true,
      data: warData,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @desc    Get clan war league
 * @route   GET /api/clans/:slug/cwl
 * @access  Public
 */
export const getClanWarLeague = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  
  const clan = await clanService.getClanBySlug(slug);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  try {
    const cwlData = await cocApiService.getClanWarLeague(clan.clanTag);
    
    res.json({
      success: true,
      data: cwlData,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @desc    Get a single Clan War League war by war tag
 * @route   GET /api/clans/cwl/war?warTag=#XXXX
 * @access  Public
 */
export const getCwlWar = asyncHandler(async (req, res) => {
  const warTag = req.query.warTag;

  if (!warTag || warTag === '#0' || warTag === '0') {
    return res.status(400).json({
      success: false,
      error: 'This round has not started yet.',
    });
  }

  try {
    const warData = await cocApiService.getClanWarLeagueWar(warTag);
    res.json({
      success: true,
      data: warData,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @desc    Get capital raid seasons
 * @route   GET /api/clans/:slug/capital
 * @access  Public
 */
export const getCapitalRaids = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const { limit = 5 } = req.query;
  
  const clan = await clanService.getClanBySlug(slug);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  try {
    const raidData = await cocApiService.getCapitalRaidSeasons(clan.clanTag, parseInt(limit));
    
    res.json({
      success: true,
      data: raidData,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @desc    Get clan metric history (daily snapshots)
 * @route   GET /api/clans/:slug/history
 * @access  Public
 */
export const getClanHistory = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const days = Math.min(parseInt(req.query.days) || 90, 365);

  const clan = await clanService.getClanBySlug(slug);

  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }

  const history = await snapshotService.getClanHistory(clan.clanTag, days);

  res.json({
    success: true,
    count: history.length,
    data: history,
  });
});

/**
 * @desc    Register clan by tag (fetches from COC API)
 * @route   POST /api/clans
 * @access  Private (Admin only)
 */
export const createClan = asyncHandler(async (req, res) => {
  const { clanTag, isMainClan = false, customDescription, customCover } = req.body;
  
  if (!clanTag) {
    return res.status(400).json({
      success: false,
      error: 'Clan tag is required',
    });
  }
  
  // Get the Always Filipino organization (there's only one)
  const organization = await Organization.findOne();
  if (!organization) {
    return res.status(500).json({
      success: false,
      error: 'Always Filipino organization not found. Please run database seed.',
    });
  }
  
  // Check if clan already exists
  const normalizedTag = normalizeTag(clanTag);
  const existingClan = await Clan.findOne({ clanTag: normalizedTag });
  
  if (existingClan) {
    return res.status(400).json({
      success: false,
      error: 'Clan already registered',
    });
  }
  
  // If trying to set as main clan, check if main clan already exists
  if (isMainClan) {
    const existingMainClan = await Clan.findOne({ 
      organizationId: organization._id,
      isMainClan: true 
    });
    
    if (existingMainClan) {
      return res.status(400).json({
        success: false,
        error: `Main clan already set: ${existingMainClan.name}. Please unset it first.`,
      });
    }
  }
  
  // Fetch clan data from COC API
  try {
    const apiData = await clanService.syncClan(normalizedTag);
    
    // Create clan with API data
    const clan = await Clan.create({
      clanTag: normalizedTag,
      name: apiData.name,
      organizationId: organization._id,
      isMainClan,
      customDescription,
      customCover,
      cachedApiData: apiData,
      lastSyncedAt: new Date(),
      lastSyncStatus: 'success',
    });
    
    // Sync members in background
    clanService.syncClanMembers(normalizedTag).catch(err => {
      console.error(`Failed to sync members for ${normalizedTag}:`, err);
    });
    
    res.status(201).json({
      success: true,
      message: 'Clan registered successfully',
      data: clan,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: `Failed to fetch clan from COC API: ${error.message}`,
    });
  }
});

/**
 * @desc    Update clan
 * @route   PUT /api/clans/:id
 * @access  Private (Admin only)
 */
export const updateClan = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isMainClan, customDescription, customCover, isActive, isPublic } = req.body;
  
  const clan = await Clan.findById(id);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  // Check if trying to set as main clan
  if (isMainClan !== undefined && isMainClan && !clan.isMainClan) {
    const existingMainClan = await Clan.findOne({ 
      organizationId: clan.organizationId,
      isMainClan: true,
      _id: { $ne: id }
    });
    
    if (existingMainClan) {
      return res.status(400).json({
        success: false,
        error: `Main clan already set: ${existingMainClan.name}. Please unset it first.`,
      });
    }
  }
  
  if (isMainClan !== undefined) clan.isMainClan = isMainClan;
  if (customDescription !== undefined) clan.customDescription = customDescription;
  if (customCover !== undefined) clan.customCover = customCover;
  if (isActive !== undefined) clan.isActive = isActive;
  if (isPublic !== undefined) clan.isPublic = isPublic;
  
  await clan.save();
  
  res.json({
    success: true,
    data: clan,
  });
});

/**
 * @desc    Sync clan
 * @route   POST /api/clans/:id/sync
 * @access  Private (Admin only)
 */
export const syncClan = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const clan = await Clan.findById(id);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  try {
    await clanService.fullClanSync(clan.clanTag);
    
    // Get updated clan
    const updatedClan = await Clan.findById(id);
    
    res.json({
      success: true,
      message: 'Clan synced successfully',
      data: updatedClan,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @desc    Delete clan
 * @route   DELETE /api/clans/:id
 * @access  Private (Admin only)
 */
export const deleteClan = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const clan = await Clan.findById(id);
  
  if (!clan) {
    return res.status(404).json({
      success: false,
      error: 'Clan not found',
    });
  }
  
  await clan.deleteOne();
  
  res.json({
    success: true,
    message: 'Clan deleted successfully',
  });
});
