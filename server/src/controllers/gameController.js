/**
 * Game Controller
 * Global (non-clan) Clash of Clans game data: Gold Pass season, etc.
 */

import asyncHandler from '../utils/asyncHandler.js';
import cocApiService from '../services/cocApiService.js';
import newsService from '../services/newsService.js';

// CoC timestamps look like "20231225T100000.000Z" — not valid Date input.
const parseCocTime = (t) => {
  if (!t) return null;
  const m = String(t).match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})\.(\d{3})Z$/);
  const d = m
    ? new Date(`${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}:${m[6]}.${m[7]}Z`)
    : new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
};

/**
 * @route   GET /api/game/goldpass
 * @desc    Current Gold Pass season + the computed next season window.
 * @access  Public
 *
 * Gold Pass seasons run back-to-back monthly, so the current season's end is
 * when the next one begins. We derive the next window (approx one month) so the
 * UI can show "next Gold Pass starts …" without a second API that doesn't exist.
 */
export const getGoldPass = asyncHandler(async (req, res) => {
  const [season, skinPost] = await Promise.all([
    cocApiService.getGoldPassSeason(),
    newsService.getGoldPassSkinPost().catch(() => null),
  ]);

  const start = parseCocTime(season?.startTime);
  const end = parseCocTime(season?.endTime);

  let next = null;
  if (end) {
    // Next season starts the moment the current one ends; it ends ~1 month later.
    const nextEnd = new Date(end);
    nextEnd.setUTCMonth(nextEnd.getUTCMonth() + 1);
    next = {
      startTime: end.toISOString(),
      endTime: nextEnd.toISOString(),
    };
  }

  res.json({
    success: true,
    data: {
      current: {
        startTime: start ? start.toISOString() : null,
        endTime: end ? end.toISOString() : null,
        raw: season,
      },
      next,
      // Convenience flag: has the current season already ended server-side?
      isCurrentActive: !!(start && end && Date.now() >= start.getTime() && Date.now() < end.getTime()),
      // Official blog post announcing the season skins (no skin/hero API exists).
      skinPost,
    },
  });
});

/**
 * @route   GET /api/game/news
 * @desc    Latest Clash of Clans blog posts (scraped from supercell.com).
 * @access  Public
 */
export const getNews = asyncHandler(async (req, res) => {
  const items = await newsService.getLatestNews();
  res.json({ success: true, data: items });
});

export default { getGoldPass, getNews };
