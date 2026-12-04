import { Player } from '../models/index.js';
import cocApiService from './cocApiService.js';
import logger from '../utils/logger.js';
import { normalizeTag } from '../utils/cocApiHelper.js';

/**
 * Player Service - Business logic for player operations
 */
class PlayerService {
  /**
   * Sync player data from COC API
   */
  async syncPlayer(playerTag) {
    const normalizedTag = normalizeTag(playerTag);
    
    try {
      // Fetch player data from API
      const apiData = await cocApiService.getPlayer(normalizedTag);
      
      // Find existing player or create new one
      let player = await Player.findOne({ playerTag: normalizedTag });
      
      if (player) {
        // Update existing player
        player.name = apiData.name;
        player.clanTag = apiData.clan ? normalizeTag(apiData.clan.tag) : null;
        player.cachedApiData = apiData;
        player.lastSyncedAt = new Date();
        player.lastSyncStatus = 'success';
        player.lastSyncError = null;
        
        await player.save();
        logger.info(`Player ${normalizedTag} synced successfully`);
      } else {
        // Create new player
        player = await Player.create({
          playerTag: normalizedTag,
          name: apiData.name,
          clanTag: apiData.clan ? normalizeTag(apiData.clan.tag) : null,
          cachedApiData: apiData,
          lastSyncedAt: new Date(),
          lastSyncStatus: 'success',
        });
        logger.info(`New player ${normalizedTag} created and synced`);
      }
      
      return player;
    } catch (error) {
      logger.error(`Failed to sync player ${normalizedTag}:`, error.message);
      
      // Update sync status if player exists
      const player = await Player.findOne({ playerTag: normalizedTag });
      if (player) {
        player.lastSyncStatus = 'error';
        player.lastSyncError = error.message;
        await player.save();
      }
      
      throw error;
    }
  }

  /**
   * Get player by tag
   */
  async getPlayerByTag(playerTag) {
    const normalizedTag = normalizeTag(playerTag);
    return await Player.findOne({ playerTag: normalizedTag });
  }

  /**
   * Search players by name
   */
  async searchPlayers(searchTerm, limit = 20) {
    return await Player.find({
      $text: { $search: searchTerm },
    })
      .limit(limit)
      .sort({ 'cachedApiData.trophies': -1 });
  }

  /**
   * Get top players by criteria
   */
  async getTopPlayers(criteria = 'trophies', limit = 100, clanTag = null) {
    const sortField = {
      trophies: 'cachedApiData.trophies',
      donations: 'cachedApiData.donations',
      warStars: 'cachedApiData.warStars',
      townHall: 'cachedApiData.townHallLevel',
      expLevel: 'cachedApiData.expLevel',
      versusTrophies: 'cachedApiData.versusTrophies',
    };
    
    const sort = sortField[criteria] || sortField.trophies;
    const query = {};
    
    if (clanTag) {
      query.clanTag = normalizeTag(clanTag);
    }
    
    return await Player.find(query)
      .sort({ [sort]: -1 })
      .limit(limit);
  }

  /**
   * Get players needing sync (older than specified minutes)
   */
  async getPlayersNeedingSync(olderThanMinutes = 30, limit = 50) {
    const cutoffTime = new Date(Date.now() - olderThanMinutes * 60 * 1000);
    
    return await Player.find({
      $or: [
        { lastSyncedAt: null },
        { lastSyncedAt: { $lt: cutoffTime } },
      ],
    })
      .limit(limit)
      .sort({ lastSyncedAt: 1 });
  }

  /**
   * Bulk sync players
   */
  async bulkSyncPlayers(playerTags) {
    const results = {
      success: [],
      failed: [],
    };
    
    for (const tag of playerTags) {
      try {
        const player = await this.syncPlayer(tag);
        results.success.push(player);
      } catch (error) {
        results.failed.push({ tag, error: error.message });
      }
    }
    
    logger.info(`Bulk sync completed: ${results.success.length} success, ${results.failed.length} failed`);
    
    return results;
  }

  /**
   * Get player statistics for organization
   */
  async getOrganizationPlayerStats(organizationClanTags) {
    const players = await Player.find({
      clanTag: { $in: organizationClanTags },
    });
    
    return {
      totalPlayers: players.length,
      totalTrophies: players.reduce((sum, p) => sum + (p.cachedApiData?.trophies || 0), 0),
      totalDonations: players.reduce((sum, p) => sum + (p.cachedApiData?.donations || 0), 0),
      totalWarStars: players.reduce((sum, p) => sum + (p.cachedApiData?.warStars || 0), 0),
      averageTownHall: players.length > 0
        ? (players.reduce((sum, p) => sum + (p.cachedApiData?.townHallLevel || 0), 0) / players.length).toFixed(1)
        : 0,
    };
  }
}

export default new PlayerService();
