import jwt from 'jsonwebtoken';
import { Administrator, Clan } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import config from '../config/env.js';
import cocApiService from '../services/cocApiService.js';
import { isValidTag, normalizeTag } from '../utils/cocApiHelper.js';

/**
 * Generate JWT token
 */
const generateToken = (user) => {
  return jwt.sign(
    {
      id: user._id,
      username: user.username,
      role: user.role,
    },
    config.jwtSecret,
    {
      expiresIn: config.jwtExpiresIn,
    }
  );
};

/**
 * Generate a lightweight "member" JWT for a verified player.
 * It carries the player tag (no admin id/role) so it can never reach
 * admin-gated routes, which require role admin/moderator/viewer.
 */
const generateMemberToken = (playerTag, name) =>
  jwt.sign(
    { playerTag, name, role: 'member' },
    config.jwtSecret,
    { expiresIn: config.jwtExpiresIn }
  );

/**
 * Build the in-game "open clan profile" deep-link for a clan tag.
 * Matches the format the client already uses on the Home/Clans pages.
 */
const buildJoinUrl = (clanTag) =>
  clanTag
    ? `https://link.clashofclans.com/en?action=OpenClanProfile&tag=${encodeURIComponent(normalizeTag(clanTag))}`
    : null;

/**
 * @desc    Register admin
 * @route   POST /api/auth/register
 * @access  Private (Admin only - for creating other admins)
 */
export const register = asyncHandler(async (req, res) => {
  const { username, email, password, role } = req.body;
  
  if (!username || !email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide username, email, and password',
    });
  }
  
  // Check if user already exists
  const existingUser = await Administrator.findOne({
    $or: [{ username }, { email }],
  });
  
  if (existingUser) {
    return res.status(400).json({
      success: false,
      error: 'Username or email already exists',
    });
  }
  
  // Create user
  const user = await Administrator.create({
    username,
    email,
    passwordHash: password, // Will be hashed by model pre-save hook
    role: role || 'viewer',
  });
  
  // Generate token
  const token = generateToken(user);
  
  res.status(201).json({
    success: true,
    data: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      token,
    },
  });
});

/**
 * @desc    Login admin
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  
  if (!username || !password) {
    return res.status(400).json({
      success: false,
      error: 'Please provide username and password',
    });
  }
  
  // Find user and include password
  const user = await Administrator.findOne({ username }).select('+passwordHash');
  
  if (!user) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials',
    });
  }
  
  // Check if user is active
  if (!user.isActive) {
    return res.status(401).json({
      success: false,
      error: 'Account is inactive',
    });
  }
  
  // Check password
  const isPasswordValid = await user.comparePassword(password);
  
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      error: 'Invalid credentials',
    });
  }
  
  // Update last login
  user.lastLogin = new Date();
  await user.save();
  
  // Generate token
  const token = generateToken(user);
  
  res.json({
    success: true,
    data: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      token,
    },
  });
});

/**
 * @desc    Verify a player owns their Clash of Clans account, using the
 *          in-game API token (Settings → More Settings → API Token).
 *          On success, returns a light player profile plus the in-game
 *          deep-link to request to join our main clan.
 * @route   POST /api/auth/verify-player
 * @access  Public
 *
 * NOTE: the CoC API cannot make a player join a clan — no such endpoint exists.
 * This proves ownership, then hands the player off to the game to request to
 * join; an officer approves in-game.
 */
export const verifyPlayer = asyncHandler(async (req, res) => {
  const { playerTag, token } = req.body;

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

  // Ask the CoC API whether this token belongs to this tag.
  let verified;
  try {
    verified = await cocApiService.verifyPlayerToken(playerTag, token);
  } catch (err) {
    // Server-side failure (bad/IP-locked key, rate limit, API down).
    return res.status(502).json({
      success: false,
      error: 'Could not reach the Clash of Clans API to verify right now. Please try again shortly.',
    });
  }

  if (!verified) {
    return res.status(401).json({
      success: false,
      error: 'Verification failed. Check your tag, and make sure the token is fresh — in-game tokens expire quickly, so copy a new one and try again.',
    });
  }

  // Ownership proven. Pull a light profile for display (non-fatal if it fails).
  let player = null;
  try {
    const p = await cocApiService.getPlayer(playerTag);
    player = {
      tag: p.tag,
      name: p.name,
      townHallLevel: p.townHallLevel,
      expLevel: p.expLevel,
      trophies: p.trophies,
      league: p.league || null,
      clan: p.clan
        ? { tag: p.clan.tag, name: p.clan.name, badgeUrls: p.clan.badgeUrls }
        : null,
    };
  } catch {
    /* profile is a nicety, not required for verification */
  }

  // Our main clan → deep-link to join in-game.
  const mainClan = await Clan.findOne({ isMainClan: true }).lean();
  const joinUrl = mainClan ? buildJoinUrl(mainClan.clanTag) : null;
  const alreadyMember = !!(
    player?.clan &&
    mainClan &&
    normalizeTag(player.clan.tag) === normalizeTag(mainClan.clanTag)
  );

  const memberToken = generateMemberToken(
    player?.tag || normalizeTag(playerTag),
    player?.name
  );

  res.json({
    success: true,
    data: {
      verified: true,
      player,
      mainClan: mainClan
        ? { name: mainClan.name, tag: mainClan.clanTag, slug: mainClan.slug }
        : null,
      joinUrl,
      alreadyMember,
      token: memberToken,
    },
  });
});

/**
 * @desc    Get current user
 * @route   GET /api/auth/me
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  const user = await Administrator.findById(req.user.id);
  
  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found',
    });
  }
  
  res.json({
    success: true,
    data: {
      id: user._id,
      username: user.username,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
      lastLogin: user.lastLogin,
    },
  });
});

/**
 * @desc    Update password
 * @route   PUT /api/auth/password
 * @access  Private
 */
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  
  if (!currentPassword || !newPassword) {
    return res.status(400).json({
      success: false,
      error: 'Please provide current and new password',
    });
  }
  
  // Get user with password
  const user = await Administrator.findById(req.user.id).select('+passwordHash');
  
  // Verify current password
  const isPasswordValid = await user.comparePassword(currentPassword);
  
  if (!isPasswordValid) {
    return res.status(401).json({
      success: false,
      error: 'Current password is incorrect',
    });
  }
  
  // Update password
  user.passwordHash = newPassword; // Will be hashed by pre-save hook
  await user.save();
  
  res.json({
    success: true,
    message: 'Password updated successfully',
  });
});

/**
 * @desc    Get all administrators
 * @route   GET /api/auth/admins
 * @access  Private (Admin only)
 */
export const getAdministrators = asyncHandler(async (req, res) => {
  const admins = await Administrator.find().sort({ createdAt: -1 });
  
  res.json({
    success: true,
    count: admins.length,
    data: admins,
  });
});

/**
 * @desc    Update administrator
 * @route   PUT /api/auth/admins/:id
 * @access  Private (Admin only)
 */
export const updateAdministrator = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { role, isActive } = req.body;
  
  const admin = await Administrator.findById(id);
  
  if (!admin) {
    return res.status(404).json({
      success: false,
      error: 'Administrator not found',
    });
  }
  
  if (role) admin.role = role;
  if (isActive !== undefined) admin.isActive = isActive;
  
  await admin.save();
  
  res.json({
    success: true,
    data: admin,
  });
});

/**
 * @desc    Delete administrator
 * @route   DELETE /api/auth/admins/:id
 * @access  Private (Admin only)
 */
export const deleteAdministrator = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  // Don't allow deleting yourself
  if (id === req.user.id) {
    return res.status(400).json({
      success: false,
      error: 'Cannot delete your own account',
    });
  }
  
  const admin = await Administrator.findById(id);
  
  if (!admin) {
    return res.status(404).json({
      success: false,
      error: 'Administrator not found',
    });
  }
  
  await admin.deleteOne();
  
  res.json({
    success: true,
    message: 'Administrator deleted successfully',
  });
});
