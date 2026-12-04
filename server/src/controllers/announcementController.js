import { Announcement } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';

/**
 * @desc    Get all announcements
 * @route   GET /api/announcements
 * @access  Public
 */
export const getAnnouncements = asyncHandler(async (req, res) => {
  const { organizationId, isActive = 'true', limit = 20 } = req.query;
  
  const query = {};
  
  if (organizationId) {
    query.$or = [
      { organizationId },
      { organizationId: null }, // Include global announcements
    ];
  }
  
  if (isActive === 'true') {
    query.isActive = true;
    query.$or = [
      { expiresAt: null },
      { expiresAt: { $gt: new Date() } },
    ];
  }
  
  const announcements = await Announcement.find(query)
    .populate('organizationId', 'name slug')
    .populate('createdBy', 'username')
    .sort({ isPinned: -1, publishedAt: -1 })
    .limit(parseInt(limit));
  
  res.json({
    success: true,
    count: announcements.length,
    data: announcements,
  });
});

/**
 * @desc    Get announcement by ID
 * @route   GET /api/announcements/:id
 * @access  Public
 */
export const getAnnouncementById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const announcement = await Announcement.findById(id)
    .populate('organizationId', 'name slug')
    .populate('createdBy', 'username');
  
  if (!announcement) {
    return res.status(404).json({
      success: false,
      error: 'Announcement not found',
    });
  }
  
  // Increment views
  await announcement.incrementViews();
  
  res.json({
    success: true,
    data: announcement,
  });
});

/**
 * @desc    Create announcement
 * @route   POST /api/announcements
 * @access  Private (Admin/Moderator only)
 */
export const createAnnouncement = asyncHandler(async (req, res) => {
  const {
    title,
    description,
    type,
    organizationId,
    isPinned,
    expiresAt,
    tags,
    metadata,
  } = req.body;
  
  if (!title || !description) {
    return res.status(400).json({
      success: false,
      error: 'Title and description are required',
    });
  }
  
  const announcement = await Announcement.create({
    title,
    description,
    type: type || 'info',
    organizationId: organizationId || null,
    isPinned: isPinned || false,
    expiresAt: expiresAt || null,
    tags: tags || [],
    metadata: metadata || {},
    createdBy: req.user.id,
  });
  
  const populatedAnnouncement = await Announcement.findById(announcement._id)
    .populate('organizationId', 'name slug')
    .populate('createdBy', 'username');
  
  res.status(201).json({
    success: true,
    data: populatedAnnouncement,
  });
});

/**
 * @desc    Update announcement
 * @route   PUT /api/announcements/:id
 * @access  Private (Admin/Moderator only)
 */
export const updateAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const {
    title,
    description,
    type,
    isActive,
    isPinned,
    expiresAt,
    tags,
    metadata,
  } = req.body;
  
  const announcement = await Announcement.findById(id);
  
  if (!announcement) {
    return res.status(404).json({
      success: false,
      error: 'Announcement not found',
    });
  }
  
  if (title) announcement.title = title;
  if (description) announcement.description = description;
  if (type) announcement.type = type;
  if (isActive !== undefined) announcement.isActive = isActive;
  if (isPinned !== undefined) announcement.isPinned = isPinned;
  if (expiresAt !== undefined) announcement.expiresAt = expiresAt;
  if (tags) announcement.tags = tags;
  if (metadata) announcement.metadata = { ...announcement.metadata, ...metadata };
  
  await announcement.save();
  
  const populatedAnnouncement = await Announcement.findById(announcement._id)
    .populate('organizationId', 'name slug')
    .populate('createdBy', 'username');
  
  res.json({
    success: true,
    data: populatedAnnouncement,
  });
});

/**
 * @desc    Delete announcement
 * @route   DELETE /api/announcements/:id
 * @access  Private (Admin/Moderator only)
 */
export const deleteAnnouncement = asyncHandler(async (req, res) => {
  const { id } = req.params;
  
  const announcement = await Announcement.findById(id);
  
  if (!announcement) {
    return res.status(404).json({
      success: false,
      error: 'Announcement not found',
    });
  }
  
  await announcement.deleteOne();
  
  res.json({
    success: true,
    message: 'Announcement deleted successfully',
  });
});
