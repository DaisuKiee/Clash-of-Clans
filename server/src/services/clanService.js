import { Clan, Player } from '../models/index.js';
import cocApiService from './cocApiService.js';
import logger from '../utils/logger.js';
import { normalizeTag } from '../utils/cocApiHelper.js';

/**
 * Clan Service - Business logic for clan operations
 */
class ClanService {
  /**
   * Sync clan data from COC API
   */
  async syncClan(clanTag) {
    const normalizedTag = normalizeTag(clanTag);
    
    try {
      // Fetch clan data from API
      const apiData = await cocApiService.getClan(normalizedTag);
      
      // Find existing clan or prepare for creation
      let clan = await Clan.findOne({ clanTag: normalizedTag });
      
      if (clan) {
        // Update existing clan
        clan.name = apiData.name;
        clan.cachedApiData = apiData;
        clan.lastSyncedAt = new Date();
        clan.lastSyncStatus = 'success';
        clan.lastSyncError = null;
        
        await clan.save();
        logger.info(`Clan ${normalizedTag} synced successfully`);
      } else {
        // For new clans, return the API data to be saved by controller
        logger.info(`New clan ${normalizedTag} data fetched from API`);
        return apiData;
      }
      
      return clan;
    } catch (error) {
      logger.error(`Failed to sync clan ${normalizedTag}:`, error.message);
      
      // Update sync status if clan exists
      const clan = await Clan.findOne({ clanTag: normalizedTag });
      if (clan) {
        clan.lastSyncStatus = 'error';
        clan.lastSyncError = error.message;
        await clan.save();
      }
      
      throw error;
    }
  }

  /**
   * Sync clan members
   */
  async syncClanMembers(clanTag) {
    const normalizedTag = normalizeTag(clanTag);
    
    try {
      // Fetch members from API
      const membersData = await cocApiService.getClanMembers(normalizedTag);
      const members = membersData.items || [];
      
      logger.info(`Syncing ${members.length} members for clan ${normalizedTag}`);
      
      // Update or create player records
      const syncPromises = members.map(async (memberData) => {
        try {
          const playerTag = normalizeTag(memberData.tag);
          
          let player = await Player.findOne({ playerTag });
          
          if (player) {
            // Update existing player with basic member data
            player.name = memberData.name;
            player.clanTag = normalizedTag;
            
            // Update basic cached data from member list
            if (!player.cachedApiData) {
              player.cachedApiData = {};
            }
            player.cachedApiData.name = memberData.name;
            player.cachedApiData.tag = memberData.tag;
            player.cachedApiData.role = memberData.role;
            player.cachedApiData.expLevel = memberData.expLevel;
            player.cachedApiData.trophies = memberData.trophies;
            player.cachedApiData.donations = memberData.donations;
            player.cachedApiData.donationsReceived = memberData.donationsReceived;
            player.cachedApiData.clanCapitalContributions = memberData.clanCapitalContributions;
            
            await player.save();
          } else {
            // Create new player with basic data
            player = await Player.create({
              playerTag,
              name: memberData.name,
              clanTag: normalizedTag,
              cachedApiData: {
                name: memberData.name,
                tag: memberData.tag,
                role: memberData.role,
                expLevel: memberData.expLevel,
                trophies: memberData.trophies,
                donations: memberData.donations,
                donationsReceived: memberData.donationsReceived,
                clanCapitalContributions: memberData.clanCapitalContributions,
              },
              lastSyncStatus: 'success',
            });
          }
          
          return player;
        } catch (error) {
          logger.error(`Failed to sync member ${memberData.tag}:`, error.message);
          return null;
        }
      });
      
      const syncedPlayers = await Promise.all(syncPromises);
      const successCount = syncedPlayers.filter(p => p !== null).length;
      
      logger.info(`Successfully synced ${successCount}/${members.length} members for clan ${normalizedTag}`);
      
      return syncedPlayers.filter(p => p !== null);
    } catch (error) {
      logger.error(`Failed to sync members for clan ${normalizedTag}:`, error.message);
      throw error;
    }
  }

  /**
   * Get all clans for an organization
   */
  async getClansByOrganization(organizationId, includeInactive = false) {
    const query = { organizationId };
    if (!includeInactive) {
      query.isActive = true;
    }
    
    return await Clan.find(query).sort({ extensionType: 1, name: 1 });
  }

  /**
   * Get clan by slug
   */
  async getClanBySlug(slug) {
    return await Clan.findOne({ slug, isActive: true }).populate('organizationId');
  }

  /**
   * Get clan by tag
   */
  async getClanByTag(clanTag) {
    const normalizedTag = normalizeTag(clanTag);
    return await Clan.findOne({ clanTag: normalizedTag });
  }

  /**
   * Get clan members from database
   */
  async getClanMembersFromDB(clanTag) {
    const normalizedTag = normalizeTag(clanTag);
    return await Player.find({ clanTag: normalizedTag }).sort({ 'cachedApiData.trophies': -1 });
  }

  /**
   * Full clan sync (clan info + members)
   */
  async fullClanSync(clanTag) {
    logger.info(`Starting full sync for clan ${clanTag}`);
    
    // Sync clan data
    await this.syncClan(clanTag);
    
    // Sync members
    await this.syncClanMembers(clanTag);
    
    logger.info(`Full sync completed for clan ${clanTag}`);
  }
}

export default new ClanService();
