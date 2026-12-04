/**
 * Giveaway Service
 * Shared giveaway logic used by both the admin controller (manual draw) and the
 * scheduler (automatic draw when a giveaway's countdown ends). Keeping the draw
 * in one place guarantees the same fair, random selection everywhere.
 */

import { Giveaway } from '../models/index.js';
import pushService from './pushService.js';
import { normalizeTag } from '../utils/cocApiHelper.js';
import logger from '../utils/logger.js';

const norm = (t) => (t ? normalizeTag(t) : '');

/**
 * Notify entrants who opted into push — winners get a congrats, others the
 * result. Best-effort: a failed push never breaks the draw.
 */
const notifyEntrants = async (giveaway, winners) => {
  const winnerTags = new Set(winners.map((w) => norm(w.playerTag)));
  const winnerNames = winners.map((w) => w.playerName).join(', ');

  await Promise.all(
    (giveaway.entries || [])
      .filter((e) => e.pushSubscription)
      .map((e) => {
        const won = winnerTags.has(norm(e.playerTag));
        const payload = won
          ? {
              title: '🎉 You won!',
              body: `Congratulations ${e.playerName}! You won "${giveaway.prize}" in ${giveaway.title}.`,
              url: '/giveaway',
            }
          : {
              title: 'Giveaway ended',
              body: `${giveaway.title} has ended. Winner${winners.length > 1 ? 's' : ''}: ${winnerNames}.`,
              url: '/giveaway',
            };
        return pushService.sendPush(e.pushSubscription, payload);
      })
  );
};

/**
 * Randomly draw winners from a giveaway's entries, mark it ended, save, and
 * notify entrants. Returns the winners. Assumes the giveaway has entries.
 * @param {import('mongoose').Document} giveaway - A loaded Giveaway document.
 */
const drawWinners = async (giveaway) => {
  // Fisher–Yates shuffle a copy of the entries, then take the first N.
  const pool = [...giveaway.entries];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  const winners = pool.slice(0, Math.min(giveaway.numWinners, pool.length)).map((e) => ({
    playerTag: e.playerTag,
    playerName: e.playerName,
    clanTag: e.clanTag,
    clanName: e.clanName,
    townHallLevel: e.townHallLevel,
    enteredAt: e.enteredAt,
  }));

  giveaway.winners = winners;
  giveaway.status = 'ended';
  await giveaway.save();

  await notifyEntrants(giveaway, winners);
  return winners;
};

/**
 * Auto-draw any active giveaway whose end time has passed. Runs on a schedule.
 * Giveaways with entries get winners drawn; empty ones are simply closed.
 * @returns {Promise<{processed: number, drawn: number, closed: number}>}
 */
const autoDrawExpired = async () => {
  const now = new Date();
  const due = await Giveaway.find({
    status: 'active',
    endAt: { $ne: null, $lte: now },
  });

  let drawn = 0;
  let closed = 0;

  for (const giveaway of due) {
    try {
      if (giveaway.entries && giveaway.entries.length > 0) {
        const winners = await drawWinners(giveaway);
        drawn++;
        logger.info(
          `Auto-drew ${winners.length} winner(s) for giveaway "${giveaway.title}": ${winners
            .map((w) => w.playerName)
            .join(', ')}`
        );
      } else {
        giveaway.status = 'ended';
        await giveaway.save();
        closed++;
        logger.info(`Closed giveaway "${giveaway.title}" — no entries.`);
      }
    } catch (error) {
      logger.error(`Failed to auto-draw giveaway "${giveaway.title}":`, error.message);
    }
  }

  return { processed: due.length, drawn, closed };
};

export default { drawWinners, autoDrawExpired };
