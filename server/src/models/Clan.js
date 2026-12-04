import mongoose from 'mongoose';

const clanSchema = new mongoose.Schema(
  {
    clanTag: {
      type: String,
      required: [true, 'Clan tag is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Clan name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
    },
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: [true, 'Organization is required'],
    },
    isMainClan: {
      type: Boolean,
      default: false,
    },
    customDescription: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    customCover: {
      type: String,
      trim: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    isPublic: {
      type: Boolean,
      default: true,
    },
    // Cached API data - stores raw COC API response
    cachedApiData: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    lastSyncedAt: {
      type: Date,
      default: null,
    },
    lastSyncStatus: {
      type: String,
      enum: ['success', 'error', 'pending', 'never'],
      default: 'never',
    },
    lastSyncError: {
      type: String,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Indexes for performance
clanSchema.index({ organizationId: 1, isActive: 1 });
clanSchema.index({ slug: 1 });
clanSchema.index({ clanTag: 1 });

// Virtual for members
clanSchema.virtual('membersList', {
  ref: 'Player',
  localField: 'clanTag',
  foreignField: 'clanTag',
});

// Ensure virtuals are included in JSON
clanSchema.set('toJSON', { virtuals: true });
clanSchema.set('toObject', { virtuals: true });

// Generate slug from name before validation if not provided
clanSchema.pre('validate', function (next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

// Prevent multiple main clans
clanSchema.pre('save', async function (next) {
  if (this.isMainClan && this.isModified('isMainClan')) {
    const existingMainClan = await mongoose.model('Clan').findOne({
      organizationId: this.organizationId,
      isMainClan: true,
      _id: { $ne: this._id },
    });
    
    if (existingMainClan) {
      throw new Error('Only one main clan is allowed per organization');
    }
    
    // Update organization's mainClanId reference
    await mongoose.model('Organization').findByIdAndUpdate(
      this.organizationId,
      { mainClanId: this._id }
    );
  }
  next();
});

const Clan = mongoose.model('Clan', clanSchema);

export default Clan;
