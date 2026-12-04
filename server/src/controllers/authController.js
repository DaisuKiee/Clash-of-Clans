import jwt from 'jsonwebtoken';
import { Administrator } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import config from '../config/env.js';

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
