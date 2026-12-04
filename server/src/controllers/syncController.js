/**
 * Sync Controller
 * Handles sync-related HTTP requests
 */

import asyncHandler from '../utils/asyncHandler.js';
import syncService from '../services/syncService.js';
import snapshotService from '../services/snapshotService.js';
import logger from '../utils/logger.js';

/**
 * @route   GET /api/sync/status
 * @desc    Get sync status
 * @access  Private (Admin/Moderator)
 */
export const getSyncStatus = asyncHandler(async (req, res) => {
  const status = syncService.getStatus();
  
  res.json({
    success: true,
    data: status,
  });
});

/**
 * @route   POST /api/sync/clans
 * @desc    Trigger clan synchronization
 * @access  Private (Admin/Moderator)
 */
export const syncClans = asyncHandler(async (req, res) => {
  logger.info(`Manual clan sync triggered by user: ${req.user.username}`);
  
  // Run sync in background
  syncService.syncAllClans()
    .then((results) => {
      logger.info('Manual clan sync completed:', results);
    })
    .catch((error) => {
      logger.error('Manual clan sync failed:', error);
    });
  
  res.json({
    success: true,
    message: 'Clan synchronization started',
  });
});

/**
 * @route   POST /api/sync/players
 * @desc    Trigger player synchronization
 * @access  Private (Admin/Moderator)
 */
export const syncPlayers = asyncHandler(async (req, res) => {
  logger.info(`Manual player sync triggered by user: ${req.user.username}`);
  
  // Run sync in background
  syncService.syncAllPlayers()
    .then((results) => {
      logger.info('Manual player sync completed:', results);
    })
    .catch((error) => {
      logger.error('Manual player sync failed:', error);
    });
  
  res.json({
    success: true,
    message: 'Player synchronization started',
  });
});

/**
 * @route   POST /api/sync/full
 * @desc    Trigger full synchronization
 * @access  Private (Admin)
 */
export const syncFull = asyncHandler(async (req, res) => {
  logger.info(`Manual full sync triggered by user: ${req.user.username}`);
  
  // Run sync in background
  syncService.fullSync()
    .then((results) => {
      logger.info('Manual full sync completed:', results);
    })
    .catch((error) => {
      logger.error('Manual full sync failed:', error);
    });
  
  res.json({
    success: true,
    message: 'Full synchronization started',
  });
});

/**
 * @route   POST /api/sync/clan/:clanTag
 * @desc    Sync specific clan
 * @access  Private (Admin/Moderator)
 */
export const syncSpecificClan = asyncHandler(async (req, res) => {
  const { clanTag } = req.params;
  
  logger.info(`Manual sync for clan ${clanTag} triggered by user: ${req.user.username}`);
  
  const result = await syncService.syncClan(clanTag);
  
  res.json({
    success: true,
    message: 'Clan synchronized successfully',
    data: result,
  });
});

/**
 * @route   POST /api/sync/player/:playerTag
 * @desc    Sync specific player
 * @access  Private (Admin/Moderator)
 */
export const syncSpecificPlayer = asyncHandler(async (req, res) => {
  const { playerTag } = req.params;
  
  logger.info(`Manual sync for player ${playerTag} triggered by user: ${req.user.username}`);
  
  const result = await syncService.syncPlayer(playerTag);
  
  res.json({
    success: true,
    message: 'Player synchronized successfully',
    data: result,
  });
});

/**
 * @route   POST /api/sync/snapshot
 * @desc    Capture daily clan/player snapshots now
 * @access  Private (Admin)
 */
export const captureSnapshot = asyncHandler(async (req, res) => {
  logger.info(`Manual snapshot capture triggered by user: ${req.user.username}`);

  const results = await snapshotService.captureDaily();

  res.json({
    success: true,
    message: 'Snapshots captured',
    data: results,
  });
});

/**
 * @route   GET /api/sync/jobs
 * @desc    Get scheduled jobs info
 * @access  Private (Admin)
 */
export const getScheduledJobs = asyncHandler(async (req, res) => {
  const status = syncService.getStatus();
  
  res.json({
    success: true,
    data: {
      jobs: status.scheduledJobs,
      lastSync: {
        full: status.lastFullSync,
        clans: status.lastClanSync,
        players: status.lastPlayerSync,
      },
      isRunning: status.isRunning,
    },
  });
});

/**
 * @route   GET /api/sync/errors
 * @desc    Get recent sync errors
 * @access  Private (Admin)
 */
export const getSyncErrors = asyncHandler(async (req, res) => {
  const status = syncService.getStatus();
  
  res.json({
    success: true,
    data: {
      errors: status.errors,
      count: status.errors.length,
    },
  });
});

export default {
  getSyncStatus,
  syncClans,
  syncPlayers,
  syncFull,
  syncSpecificClan,
  syncSpecificPlayer,
  captureSnapshot,
  getScheduledJobs,
  getSyncErrors,
};
