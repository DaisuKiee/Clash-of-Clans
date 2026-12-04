import { Clan, Player, Snapshot } from '../models/index.js';
import logger from '../utils/logger.js';
import { normalizeTag } from '../utils/cocApiHelper.js';

/**
 * Snapshot Service
 * Captures daily point-in-time metrics for clans and players so the portal can
 * show trends over time (trophy/donation progress, war-star growth, roster
 * changes). Reads from the already-synced cachedApiData — it does NOT call the
 * CoC API itself, so it is cheap and safe to run after a sync.
 */
class SnapshotService {
  /** UTC YYYY-MM-DD bucket for a given date. */
  dateKey(d = new Date()) {
    return d.toISOString().slice(0, 10);
  }

  /** Upsert a single snapshot (idempotent per entity per day). */
  async record(kind, tag, name, clanTag, metrics, when = new Date()) {
    const normalizedTag = normalizeTag(tag);
    const date = this.dateKey(when);

    return Snapshot.findOneAndUpdate(
      { kind, tag: normalizedTag, date },
      {
        $set: {
          name,
          clanTag: clanTag ? normalizeTag(clanTag) : null,
          capturedAt: when,
          metrics,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  /** Snapshot a clan from its cached API data. */
  async snapshotClan(clan, when = new Date()) {
    const d = clan.cachedApiData || {};
    return this.record(
      'clan',
      clan.clanTag,
      clan.name,
      null,
      {
        members: d.members || 0,
        clanPoints: d.clanPoints || 0,
        warWins: d.warWins || 0,
        clanLevel: d.clanLevel || 0,
        capitalPoints: d.clanCapitalPoints || d.clanCapital?.capitalHallLevel || 0,
      },
      when
    );
  }

  /** Snapshot a player from its cached API data. */
  async snapshotPlayer(player, when = new Date()) {
    const d = player.cachedApiData || {};
    return this.record(
      'player',
      player.playerTag,
      player.name,
      player.clanTag,
      {
        trophies: d.trophies || 0,
        donations: d.donations || 0,
        donationsReceived: d.donationsReceived || 0,
        warStars: d.warStars || 0,
        townHallLevel: d.townHallLevel || 0,
        expLevel: d.expLevel || 0,
      },
      when
    );
  }

  /**
   * Capture one snapshot per active clan and per player belonging to an active
   * clan. Safe to run repeatedly in a day (upsert); meant for a daily cron.
   */
  async captureDaily() {
    const startTime = Date.now();
    logger.info('Capturing daily snapshots...');

    const when = new Date();
    const results = { clans: 0, players: 0, failed: 0 };

    const clans = await Clan.find({ isActive: true });
    const activeTags = clans.map((c) => c.clanTag);

    for (const clan of clans) {
      try {
        await this.snapshotClan(clan, when);
        results.clans++;
      } catch (error) {
        results.failed++;
        logger.error(`Snapshot failed for clan ${clan.clanTag}:`, error.message);
      }
    }

    const players = await Player.find({ clanTag: { $in: activeTags } });
    for (const player of players) {
      try {
        await this.snapshotPlayer(player, when);
        results.players++;
      } catch (error) {
        results.failed++;
        logger.error(`Snapshot failed for player ${player.playerTag}:`, error.message);
      }
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    logger.info(`Daily snapshots captured in ${duration}s:`, results);
    return results;
  }

  /** Fetch a clan's history (oldest first for charting), optionally limited to N days. */
  async getClanHistory(clanTag, days = 90) {
    const normalizedTag = normalizeTag(clanTag);
    const query = { kind: 'clan', tag: normalizedTag };
    if (days) {
      query.capturedAt = { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };
    }
    return Snapshot.find(query).sort({ capturedAt: 1 });
  }

  /** Fetch a player's history (oldest first for charting), optionally limited to N days. */
  async getPlayerHistory(playerTag, days = 90) {
    const normalizedTag = normalizeTag(playerTag);
    const query = { kind: 'player', tag: normalizedTag };
    if (days) {
      query.capturedAt = { $gte: new Date(Date.now() - days * 24 * 60 * 60 * 1000) };
    }
    return Snapshot.find(query).sort({ capturedAt: 1 });
  }
}

export default new SnapshotService();
