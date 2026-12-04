/**
 * Giveaway Controller
 * Admins create/configure giveaways; clan members enter by proving account
 * ownership with their in-game API token. Eligibility is decided by the
 * player's CURRENT clan (from the verified player data) matching one of the
 * clans the admin marked eligible.
 */

import { Giveaway, Clan } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import cocApiService from '../services/cocApiService.js';
import pushService from '../services/pushService.js';
import { isValidTag, normalizeTag } from '../utils/cocApiHelper.js';

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

const norm = (t) => (t ? normalizeTag(t) : '');

// Map of normalized clan tag -> clan name, for labelling eligible clans.
const buildClanNameMap = async () => {
  const clans = await Clan.find().select('clanTag name').lean();
  const map = {};
  clans.forEach((c) => {
    map[norm(c.clanTag)] = c.name;
  });
  return map;
};

// Public-safe shape (never leaks the full entry list).
const publicView = (g, clanNames = {}) => ({
  _id: g._id,
  title: g.title,
  prize: g.prize,
  description: g.description,
  status: g.status,
  numWinners: g.numWinners,
  endAt: g.endAt,
  eligibleClans: (g.eligibleClanTags || []).map((t) => ({
    tag: norm(t),
    name: clanNames[norm(t)] || norm(t),
  })),
  entryCount: g.entries?.length || 0,
  winners: (g.winners || []).map((w) => ({
    playerName: w.playerName,
    playerTag: w.playerTag,
    clanName: w.clanName,
  })),
  createdAt: g.createdAt,
});

/* ------------------------------------------------------------------ */
/*  Public                                                            */
/* ------------------------------------------------------------------ */

/**
 * @route   GET /api/giveaways
 * @desc    Active + recently-ended giveaways for the public giveaway page.
 * @access  Public
 */
export const getPublicGiveaways = asyncHandler(async (req, res) => {
  const giveaways = await Giveaway.find().sort({ status: 1, createdAt: -1 }).lean();
  const clanNames = await buildClanNameMap();
  res.json({
    success: true,
    data: giveaways.map((g) => publicView(g, clanNames)),
  });
});

/**
 * @route   GET /api/giveaways/:id
 * @desc    One giveaway (public-safe).
 * @access  Public
 */
export const getGiveawayById = asyncHandler(async (req, res) => {
  const giveaway = await Giveaway.findById(req.params.id).lean();
  if (!giveaway) {
    return res.status(404).json({ success: false, error: 'Giveaway not found' });
  }
  const clanNames = await buildClanNameMap();
  res.json({ success: true, data: publicView(giveaway, clanNames) });
});

/**
 * @route   POST /api/giveaways/:id/enter
 * @desc    Enter a giveaway. Verifies account ownership with the in-game API
 *          token, then checks the player's current clan is eligible.
 * @access  Public (rate-limited)
 */
export const enterGiveaway = asyncHandler(async (req, res) => {
  const { playerTag, token, pushSubscription } = req.body;
  const { id } = req.params;

  if (!playerTag || !token) {
    return res.status(400).json({
      success: false,
      error: 'Please provide your player tag and in-game API token.',
    });
  }
  if (!isValidTag(playerTag)) {
    return res.status(400).json({
      success: false,
      error: "That doesn't look like a valid player tag (e.g. #ABC123).",
    });
  }

  const giveaway = await Giveaway.findById(id);
  if (!giveaway) {
    return res.status(404).json({ success: false, error: 'Giveaway not found' });
  }
  if (giveaway.status !== 'active' || (giveaway.endAt && Date.now() >= new Date(giveaway.endAt).getTime())) {
    return res.status(409).json({ success: false, error: 'This giveaway is closed.' });
  }

  // Already entered? (one entry per player)
  const already = giveaway.entries.some((e) => norm(e.playerTag) === norm(playerTag));
  if (already) {
    return res.status(409).json({ success: false, error: "You're already entered in this giveaway." });
  }

  // 1) Prove ownership with the in-game token.
  let verified;
  try {
    verified = await cocApiService.verifyPlayerToken(playerTag, token);
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: 'Could not reach the Clash of Clans API to verify right now. Please try again shortly.',
    });
  }
  if (!verified) {
    return res.status(401).json({
      success: false,
      error: 'Verification failed. Check your tag, and copy a fresh in-game token (they expire quickly).',
    });
  }

  // 2) Look up the verified player's current clan.
  let player;
  try {
    player = await cocApiService.getPlayer(playerTag);
  } catch (err) {
    return res.status(502).json({
      success: false,
      error: 'Verified, but we could not read your profile right now. Please try again shortly.',
    });
  }

  const playerClanTag = norm(player.clan?.tag);
  const eligibleTags = (giveaway.eligibleClanTags || []).map(norm);
  const clanNames = await buildClanNameMap();
  const eligibleNames = eligibleTags.map((t) => clanNames[t] || t).join(', ');

  if (!playerClanTag) {
    return res.status(403).json({
      success: false,
      error: `You must be a member of ${eligibleNames || 'an eligible clan'} to enter. You're not currently in a clan.`,
    });
  }
  if (!eligibleTags.includes(playerClanTag)) {
    return res.status(403).json({
      success: false,
      error: `Only members of ${eligibleNames || 'the eligible clan(s)'} can enter. You're in ${player.clan?.name || 'another clan'}.`,
    });
  }

  // 3) Eligible — record the entry (with push subscription if they opted in).
  giveaway.entries.push({
    playerTag: norm(playerTag),
    playerName: player.name,
    clanTag: playerClanTag,
    clanName: player.clan?.name,
    townHallLevel: player.townHallLevel,
    pushSubscription: pushSubscription || null,
  });
  await giveaway.save();

  res.json({
    success: true,
    data: {
      entered: true,
      entryCount: giveaway.entries.length,
      notifyEnabled: !!pushSubscription && pushService.isPushEnabled(),
      player: { tag: player.tag, name: player.name, clan: player.clan?.name },
      giveaway: { id: giveaway._id, title: giveaway.title, prize: giveaway.prize },
    },
  });
});

/**
 * @route   GET /api/giveaways/vapid-public-key
 * @desc    The VAPID public key the browser needs to subscribe to push.
 * @access  Public
 */
export const getVapidKey = asyncHandler(async (req, res) => {
  res.json({
    success: true,
    data: { key: pushService.getPublicKey(), enabled: pushService.isPushEnabled() },
  });
});

/* ------------------------------------------------------------------ */
/*  Admin                                                             */
/* ------------------------------------------------------------------ */

/**
 * @route   GET /api/giveaways/all
 * @desc    All giveaways with entry counts (admin).
 * @access  Private (admin)
 */
export const getAllGiveaways = asyncHandler(async (req, res) => {
  const giveaways = await Giveaway.find().sort({ createdAt: -1 }).lean();
  const clanNames = await buildClanNameMap();
  res.json({
    success: true,
    data: giveaways.map((g) => ({
      ...publicView(g, clanNames),
      eligibleClanTags: (g.eligibleClanTags || []).map(norm),
    })),
  });
});

/**
 * @route   GET /api/giveaways/:id/entries
 * @desc    Full entry list for a giveaway (admin).
 * @access  Private (admin)
 */
export const getGiveawayEntries = asyncHandler(async (req, res) => {
  const giveaway = await Giveaway.findById(req.params.id).lean();
  if (!giveaway) {
    return res.status(404).json({ success: false, error: 'Giveaway not found' });
  }
  // Omit the internal push subscription blob from the response.
  const strip = (e) => ({
    playerTag: e.playerTag,
    playerName: e.playerName,
    clanTag: e.clanTag,
    clanName: e.clanName,
    townHallLevel: e.townHallLevel,
    enteredAt: e.enteredAt,
    notify: !!e.pushSubscription,
  });

  res.json({
    success: true,
    data: {
      entries: (giveaway.entries || []).map(strip),
      winners: (giveaway.winners || []).map(strip),
      numWinners: giveaway.numWinners,
      status: giveaway.status,
      title: giveaway.title,
    },
  });
});

/**
 * @route   POST /api/giveaways
 * @desc    Create a giveaway.
 * @access  Private (admin)
 */
export const createGiveaway = asyncHandler(async (req, res) => {
  const { title, prize, description, eligibleClanTags, numWinners, endAt } = req.body;

  if (!title?.trim() || !prize?.trim()) {
    return res.status(400).json({ success: false, error: 'A title and a prize are required.' });
  }
  const tags = Array.isArray(eligibleClanTags) ? eligibleClanTags.map(norm).filter(Boolean) : [];
  if (tags.length === 0) {
    return res.status(400).json({ success: false, error: 'Select at least one eligible clan.' });
  }

  const giveaway = await Giveaway.create({
    title: title.trim(),
    prize: prize.trim(),
    description: description?.trim() || undefined,
    eligibleClanTags: tags,
    numWinners: Math.max(1, parseInt(numWinners, 10) || 1),
    endAt: endAt ? new Date(endAt) : null,
    createdBy: req.user?.id,
  });

  res.status(201).json({ success: true, data: giveaway });
});

/**
 * @route   PUT /api/giveaways/:id
 * @desc    Update a giveaway's configuration.
 * @access  Private (admin)
 */
export const updateGiveaway = asyncHandler(async (req, res) => {
  const giveaway = await Giveaway.findById(req.params.id);
  if (!giveaway) {
    return res.status(404).json({ success: false, error: 'Giveaway not found' });
  }

  const { title, prize, description, eligibleClanTags, numWinners, endAt, status } = req.body;
  if (title !== undefined) giveaway.title = title.trim();
  if (prize !== undefined) giveaway.prize = prize.trim();
  if (description !== undefined) giveaway.description = description.trim();
  if (Array.isArray(eligibleClanTags)) giveaway.eligibleClanTags = eligibleClanTags.map(norm).filter(Boolean);
  if (numWinners !== undefined) giveaway.numWinners = Math.max(1, parseInt(numWinners, 10) || 1);
  if (endAt !== undefined) giveaway.endAt = endAt ? new Date(endAt) : null;
  if (status !== undefined && ['active', 'ended'].includes(status)) giveaway.status = status;

  await giveaway.save();
  res.json({ success: true, data: giveaway });
});

/**
 * @route   POST /api/giveaways/:id/end
 * @desc    Close a giveaway (no more entries).
 * @access  Private (admin)
 */
export const endGiveaway = asyncHandler(async (req, res) => {
  const giveaway = await Giveaway.findById(req.params.id);
  if (!giveaway) {
    return res.status(404).json({ success: false, error: 'Giveaway not found' });
  }
  giveaway.status = 'ended';
  await giveaway.save();
  res.json({ success: true, data: giveaway });
});

/**
 * @route   POST /api/giveaways/:id/draw
 * @desc    Randomly draw winners from the entries and end the giveaway.
 * @access  Private (admin)
 */
export const drawWinners = asyncHandler(async (req, res) => {
  const giveaway = await Giveaway.findById(req.params.id);
  if (!giveaway) {
    return res.status(404).json({ success: false, error: 'Giveaway not found' });
  }
  if (!giveaway.entries.length) {
    return res.status(400).json({ success: false, error: 'No entries to draw from yet.' });
  }

  // Fisher–Yates shuffle a copy, take the first N.
  const pool = [...giveaway.entries];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const winners = pool.slice(0, Math.min(giveaway.numWinners, pool.length));

  giveaway.winners = winners;
  giveaway.status = 'ended';
  await giveaway.save();

  // Notify entrants who opted in — winners get a congrats, others the result.
  const winnerTags = new Set(winners.map((w) => norm(w.playerTag)));
  const winnerNames = winners.map((w) => w.playerName).join(', ');
  await Promise.all(
    giveaway.entries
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

  res.json({ success: true, data: { winners } });
});

/**
 * @route   DELETE /api/giveaways/:id
 * @desc    Delete a giveaway.
 * @access  Private (admin)
 */
export const deleteGiveaway = asyncHandler(async (req, res) => {
  const giveaway = await Giveaway.findById(req.params.id);
  if (!giveaway) {
    return res.status(404).json({ success: false, error: 'Giveaway not found' });
  }
  await giveaway.deleteOne();
  res.json({ success: true, message: 'Giveaway deleted' });
});
