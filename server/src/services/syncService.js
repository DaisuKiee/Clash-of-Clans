/**
 * Synchronization Service
 * Handles scheduled and manual synchronization of clan and player data
 */

import cron from 'node-cron';
import { Clan, Player } from '../models/index.js';
import clanService from './clanService.js';
import playerService from './playerService.js';
import snapshotService from './snapshotService.js';
import giveawayService from './giveawayService.js';
import logger from '../utils/logger.js';
import syncConfig from '../config/sync.js';

class SyncService {
  constructor() {
    this.jobs = new Map();
    // Per-task locks so a running clan sync no longer blocks a player sync
    // (and vice versa). A task only skips if the SAME task is already running.
    this.running = new Set();
    this.syncStatus = {
      lastFullSync: null,
      lastClanSync: null,
      lastPlayerSync: null,
      errors: [],
    };
  }

  // Backwards-compatible: true if any sync task is currently running.
  get isRunning() {
    return this.running.size > 0;
  }

  /**
   * Initialize scheduled sync jobs
   */
  initialize() {
    if (!syncConfig.settings.autoStart) {
      logger.info('Sync service auto-start is disabled');
      return;
    }

    logger.info('Initializing synchronization service...');

    // Sync all clans
    this.scheduleJob('clan-sync', syncConfig.schedules.clanSync, () => this.syncAllClans());

    // Sync all players
    this.scheduleJob('player-sync', syncConfig.schedules.playerSync, () => this.syncAllPlayers());

    // Full sync (clans + players)
    this.scheduleJob('full-sync', syncConfig.schedules.fullSync, () => this.fullSync());

    // Cleanup old sync errors
    this.scheduleJob('cleanup', syncConfig.schedules.cleanup, () => this.cleanup());

    // Capture daily historical snapshots
    this.scheduleJob('snapshot', syncConfig.schedules.snapshot, () => snapshotService.captureDaily());

    // Auto-draw giveaway winners when their countdown ends. Runs every minute,
    // so it's registered directly (not via scheduleJob) to avoid logging a
    // start/complete line on every quiet tick — the draw itself logs only when
    // it actually picks winners or closes an empty giveaway.
    const giveawayJob = cron.schedule(syncConfig.schedules.giveawayDraw, async () => {
      try {
        await giveawayService.autoDrawExpired();
      } catch (error) {
        logger.error('Error auto-drawing giveaways:', error);
        this.recordError('giveaway-draw', error);
      }
    });
    this.jobs.set('giveaway-draw', giveawayJob);
    logger.info(`Scheduled job 'giveaway-draw' with schedule: ${syncConfig.schedules.giveawayDraw}`);

    logger.info('Synchronization service initialized');
    logger.info('Scheduled jobs:', Array.from(this.jobs.keys()));
  }

  /**
   * Schedule a cron job
   * @param {string} name - Job name
   * @param {string} schedule - Cron schedule expression
   * @param {Function} task - Task function to execute
   */
  scheduleJob(name, schedule, task) {
    if (this.jobs.has(name)) {
      logger.warn(`Job '${name}' already exists, skipping...`);
      return;
    }

    const job = cron.schedule(schedule, async () => {
      logger.info(`Starting scheduled job: ${name}`);
      try {
        await task();
        logger.info(`Completed scheduled job: ${name}`);
      } catch (error) {
        logger.error(`Error in scheduled job '${name}':`, error);
        this.recordError(name, error);
      }
    });

    this.jobs.set(name, job);
    logger.info(`Scheduled job '${name}' with schedule: ${schedule}`);
  }

  /**
   * Stop a scheduled job
   * @param {string} name - Job name
   */
  stopJob(name) {
    const job = this.jobs.get(name);
    if (job) {
      job.stop();
      this.jobs.delete(name);
      logger.info(`Stopped job: ${name}`);
    }
  }

  /**
   * Stop all scheduled jobs
   */
  stopAll() {
    logger.info('Stopping all synchronization jobs...');
    this.jobs.forEach((job, name) => {
      job.stop();
      logger.info(`Stopped job: ${name}`);
    });
    this.jobs.clear();
    logger.info('All synchronization jobs stopped');
  }

  /**
   * Sync all active clans
   * @returns {Promise<Object>}
   */
  async syncAllClans() {
    if (this.running.has('clans')) {
      logger.warn('Clan sync already in progress, skipping...');
      return { skipped: true };
    }

    this.running.add('clans');
    const startTime = Date.now();

    try {
      logger.info('Starting clan synchronization...');

      const clans = await Clan.find({ isActive: true });
      logger.info(`Found ${clans.length} active clans to sync`);

      const results = {
        total: clans.length,
        succeeded: 0,
        failed: 0,
        errors: [],
      };

      // Sync clans with rate limiting (avoid hitting API limits)
      for (const clan of clans) {
        try {
          await clanService.fullClanSync(clan.clanTag);
          results.succeeded++;
          
          // Add small delay between requests to respect API rate limits
          await this.delay(syncConfig.settings.clanSyncDelay);
        } catch (error) {
          results.failed++;
          results.errors.push({
            clanTag: clan.clanTag,
            clanName: clan.name,
            error: error.message,
          });
          logger.error(`Failed to sync clan ${clan.name}:`, error.message);
        }
      }

      this.syncStatus.lastClanSync = new Date();
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);

      logger.info(`Clan sync completed in ${duration}s:`, {
        succeeded: results.succeeded,
        failed: results.failed,
      });

      return results;
    } catch (error) {
      logger.error('Error during clan synchronization:', error);
      throw error;
    } finally {
      this.running.delete('clans');
    }
  }

  /**
   * Sync all players from active clans
   * @returns {Promise<Object>}
   */
  async syncAllPlayers() {
    if (this.running.has('players')) {
      logger.warn('Player sync already in progress, skipping...');
      return { skipped: true };
    }

    this.running.add('players');
    const startTime = Date.now();

    try {
      logger.info('Starting player synchronization...');

      // Get all unique player tags from active clans
      const clans = await Clan.find({ isActive: true });
      const playerTags = new Set();

      clans.forEach((clan) => {
        if (clan.cachedApiData?.memberList) {
          clan.cachedApiData.memberList.forEach((member) => {
            playerTags.add(member.tag);
          });
        }
      });

      const playerTagArray = Array.from(playerTags);
      logger.info(`Found ${playerTagArray.length} unique players to sync`);

      const results = {
        total: playerTagArray.length,
        succeeded: 0,
        failed: 0,
        errors: [],
      };

      // Sync players in batches
      const batchSize = syncConfig.settings.playerBatchSize;
      for (let i = 0; i < playerTagArray.length; i += batchSize) {
        const batch = playerTagArray.slice(i, i + batchSize);
        
        const batchPromises = batch.map(async (tag) => {
          try {
            await playerService.syncPlayer(tag);
            results.succeeded++;
          } catch (error) {
            results.failed++;
            results.errors.push({
              playerTag: tag,
              error: error.message,
            });
            logger.error(`Failed to sync player ${tag}:`, error.message);
          }
        });

        await Promise.all(batchPromises);
        
        // Delay between batches
        if (i + batchSize < playerTagArray.length) {
          await this.delay(syncConfig.settings.playerBatchDelay);
        }
      }

      this.syncStatus.lastPlayerSync = new Date();
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);

      logger.info(`Player sync completed in ${duration}s:`, {
        succeeded: results.succeeded,
        failed: results.failed,
      });

      return results;
    } catch (error) {
      logger.error('Error during player synchronization:', error);
      throw error;
    } finally {
      this.running.delete('players');
    }
  }

  /**
   * Perform full synchronization (clans + players)
   * @returns {Promise<Object>}
   */
  async fullSync() {
    logger.info('Starting full synchronization (clans + players)...');
    const startTime = Date.now();

    try {
      // First sync clans to get latest member lists
      const clanResults = await this.syncAllClans();
      
      // Then sync players
      const playerResults = await this.syncAllPlayers();

      this.syncStatus.lastFullSync = new Date();
      const duration = ((Date.now() - startTime) / 1000).toFixed(2);

      const results = {
        duration: `${duration}s`,
        clans: clanResults,
        players: playerResults,
      };

      logger.info(`Full sync completed in ${duration}s`);
      return results;
    } catch (error) {
      logger.error('Error during full synchronization:', error);
      throw error;
    }
  }

  /**
   * Sync specific clan by tag
   * @param {string} clanTag - Clan tag
   * @returns {Promise<Object>}
   */
  async syncClan(clanTag) {
    logger.info(`Syncing clan: ${clanTag}`);
    
    try {
      const result = await clanService.fullClanSync(clanTag);
      logger.info(`Successfully synced clan: ${clanTag}`);
      return result;
    } catch (error) {
      logger.error(`Failed to sync clan ${clanTag}:`, error);
      throw error;
    }
  }

  /**
   * Sync specific player by tag
   * @param {string} playerTag - Player tag
   * @returns {Promise<Object>}
   */
  async syncPlayer(playerTag) {
    logger.info(`Syncing player: ${playerTag}`);
    
    try {
      const result = await playerService.syncPlayer(playerTag);
      logger.info(`Successfully synced player: ${playerTag}`);
      return result;
    } catch (error) {
      logger.error(`Failed to sync player ${playerTag}:`, error);
      throw error;
    }
  }

  /**
   * Get synchronization status
   * @returns {Object}
   */
  getStatus() {
    return {
      ...this.syncStatus,
      isRunning: this.isRunning,
      runningTasks: Array.from(this.running),
      scheduledJobs: Array.from(this.jobs.keys()),
      uptime: process.uptime(),
    };
  }

  /**
   * Record synchronization error
   * @param {string} source - Error source
   * @param {Error} error - Error object
   */
  recordError(source, error) {
    this.syncStatus.errors.push({
      source,
      message: error.message,
      timestamp: new Date(),
    });

    // Keep only last N errors
    const maxErrors = syncConfig.settings.maxErrorsRetained;
    if (this.syncStatus.errors.length > maxErrors) {
      this.syncStatus.errors = this.syncStatus.errors.slice(-maxErrors);
    }
  }

  /**
   * Cleanup old data and errors
   */
  async cleanup() {
    logger.info('Running cleanup...');

    try {
      // Clear old errors
      const retentionMs = syncConfig.settings.errorRetentionHours * 60 * 60 * 1000;
      const cutoffTime = new Date(Date.now() - retentionMs);
      
      this.syncStatus.errors = this.syncStatus.errors.filter(
        (error) => error.timestamp > cutoffTime
      );

      logger.info('Cleanup completed');
    } catch (error) {
      logger.error('Error during cleanup:', error);
    }
  }

  /**
   * Delay helper
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise}
   */
  delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Force sync now (manual trigger)
   * @param {string} type - Sync type: 'clans', 'players', or 'full'
   * @returns {Promise<Object>}
   */
  async forceSyncNow(type = 'full') {
    logger.info(`Manual sync triggered: ${type}`);

    switch (type) {
      case 'clans':
        return await this.syncAllClans();
      case 'players':
        return await this.syncAllPlayers();
      case 'full':
      default:
        return await this.fullSync();
    }
  }
}

// Create singleton instance
const syncService = new SyncService();

export default syncService;
