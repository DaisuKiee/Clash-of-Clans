/**
 * Synchronization Configuration
 * Defines sync schedules and settings
 */

export default {
  // Cron schedule expressions (using node-cron format)
  schedules: {
    // Sync all clans every 30 minutes
    clanSync: '*/30 * * * *',
    
    // Sync all players every hour
    playerSync: '0 * * * *',
    
    // Full sync (clans + players) every 6 hours
    fullSync: '0 */6 * * *',
    
    // Cleanup old errors daily at 3 AM
    cleanup: '0 3 * * *',

    // Capture daily clan/player snapshots at 2 AM (after data is fresh)
    snapshot: '0 2 * * *',

    // Auto-draw winners for giveaways whose countdown has ended (every minute)
    giveawayDraw: '* * * * *',
  },

  // Sync behavior settings
  settings: {
    // Delay between individual clan syncs (ms) to avoid API rate limits
    clanSyncDelay: 1000,
    
    // Player sync batch size (number of concurrent player syncs)
    playerBatchSize: 10,
    
    // Delay between player sync batches (ms)
    playerBatchDelay: 2000,
    
    // Maximum number of errors to keep in memory
    maxErrorsRetained: 50,
    
    // Error retention period (hours)
    errorRetentionHours: 24,
    
    // Automatically start sync service on server start
    autoStart: true,
  },

  // Retry configuration for failed syncs
  retry: {
    // Maximum number of retry attempts for failed syncs
    maxAttempts: 3,
    
    // Delay before retry (ms)
    retryDelay: 5000,
    
    // Exponential backoff multiplier
    backoffMultiplier: 2,
  },
};
