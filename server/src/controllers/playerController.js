import { Player } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import { playerService, cocApiService, snapshotService } from '../services/index.js';

/**
 * @desc    Get player by tag
 * @route   GET /api/players/:tag
 * @access  Public
 */
export const getPlayerByTag = asyncHandler(async (req, res) => {
  const { tag } = req.params;
  
  let player = await playerService.getPlayerByTag(tag);

  // Only hit the (IP-locked, rate-limited) CoC API for players we've never
  // seen before. For known players we serve cached data and let the scheduler
  // or an admin refresh it — this prevents anonymous clients from walking tags
  // to force repeated live syncs. See CLAUDE.md "throttle the public auto-sync".
  if (!player) {
    try {
      player = await playerService.syncPlayer(tag);
    } catch (error) {
      return res.status(404).json({
        success: false,
        error: 'Player not found',
      });
    }
  }
  
  res.json({
    success: true,
    data: player,
  });
});

/**
 * @desc    Get player metric history (daily snapshots)
 * @route   GET /api/players/:tag/history
 * @access  Public
 */
export const getPlayerHistory = asyncHandler(async (req, res) => {
  const { tag } = req.params;
  const days = Math.min(parseInt(req.query.days) || 90, 365);

  const history = await snapshotService.getPlayerHistory(tag, days);

  res.json({
    success: true,
    count: history.length,
    data: history,
  });
});

/**
 * @desc    Search players
 * @route   GET /api/players/search
 * @access  Public
 */
export const searchPlayers = asyncHandler(async (req, res) => {
  const { q, limit = 20 } = req.query;
  
  if (!q || q.trim().length < 2) {
    return res.status(400).json({
      success: false,
      error: 'Search query must be at least 2 characters',
    });
  }
  
  const players = await playerService.searchPlayers(q, parseInt(limit));
  
  res.json({
    success: true,
    count: players.length,
    data: players,
  });
});

/**
 * @desc    Get top players
 * @route   GET /api/players/leaderboard
 * @access  Public
 */
export const getLeaderboard = asyncHandler(async (req, res) => {
  const { criteria = 'trophies', limit = 100, clanTag } = req.query;
  
  const validCriteria = ['trophies', 'donations', 'warStars', 'townHall', 'expLevel', 'versusTrophies'];
  
  if (!validCriteria.includes(criteria)) {
    return res.status(400).json({
      success: false,
      error: `Invalid criteria. Must be one of: ${validCriteria.join(', ')}`,
    });
  }
  
  const players = await playerService.getTopPlayers(criteria, parseInt(limit), clanTag);
  
  res.json({
    success: true,
    criteria,
    count: players.length,
    data: players,
  });
});

/**
 * @desc    Sync player
 * @route   POST /api/players/:tag/sync
 * @access  Private (Admin only)
 */
export const syncPlayer = asyncHandler(async (req, res) => {
  const { tag } = req.params;
  
  try {
    const player = await playerService.syncPlayer(tag);
    
    res.json({
      success: true,
      message: 'Player synced successfully',
      data: player,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * @desc    Bulk sync players
 * @route   POST /api/players/sync/bulk
 * @access  Private (Admin only)
 */
export const bulkSyncPlayers = asyncHandler(async (req, res) => {
  const { playerTags } = req.body;
  
  if (!playerTags || !Array.isArray(playerTags) || playerTags.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Player tags array is required',
    });
  }
  
  const results = await playerService.bulkSyncPlayers(playerTags);
  
  res.json({
    success: true,
    message: `Synced ${results.success.length} players, ${results.failed.length} failed`,
    data: results,
  });
});
