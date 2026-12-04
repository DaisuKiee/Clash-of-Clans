import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
      trim: true,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    type: {
      type: String,
      enum: ['info', 'warning', 'success', 'error', 'event'],
      default: 'info',
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: false, // If null, announcement is global
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPinned: {
      type: Boolean,
      default: false,
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      default: null,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Administrator',
      required: true,
    },
    tags: [
      {
        type: String,
        trim: true,
      },
    ],
    metadata: {
      views: {
        type: Number,
        default: 0,
      },
      imageUrl: {
        type: String,
        trim: true,
      },
      link: {
        type: String,
        trim: true,
      },
      linkText: {
        type: String,
        trim: true,
      },
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
announcementSchema.index({ organizationId: 1, isActive: 1, publishedAt: -1 });
announcementSchema.index({ isPinned: -1, publishedAt: -1 });
announcementSchema.index({ expiresAt: 1 });

// Virtual to check if announcement is expired
announcementSchema.virtual('isExpired').get(function () {
  if (!this.expiresAt) return false;
  return this.expiresAt < new Date();
});

// Ensure virtuals are included in JSON
announcementSchema.set('toJSON', { virtuals: true });
announcementSchema.set('toObject', { virtuals: true });

// Method to increment views
announcementSchema.methods.incrementViews = function () {
  this.metadata.views += 1;
  return this.save();
};

const Announcement = mongoose.model('Announcement', announcementSchema);

export default Announcement;
