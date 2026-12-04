import mongoose from 'mongoose';

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Organization name is required'],
      trim: true,
      maxlength: [100, 'Name cannot exceed 100 characters'],
      immutable: true, // Cannot be changed after creation
    },
    slug: {
      type: String,
      required: [true, 'Slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      immutable: true, // Cannot be changed after creation
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    logo: {
      type: String,
      trim: true,
    },
    mainClanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Clan',
      default: null,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Virtual for all clans
organizationSchema.virtual('clans', {
  ref: 'Clan',
  localField: '_id',
  foreignField: 'organizationId',
});

// Virtual for main clan
organizationSchema.virtual('mainClan', {
  ref: 'Clan',
  localField: 'mainClanId',
  foreignField: '_id',
  justOne: true,
});

// Ensure virtuals are included in JSON
organizationSchema.set('toJSON', { virtuals: true });
organizationSchema.set('toObject', { virtuals: true });

// Generate slug from name before validation
organizationSchema.pre('validate', function (next) {
  if (this.name && !this.slug) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
  next();
});

// Prevent creation of multiple organizations
organizationSchema.pre('save', async function (next) {
  if (this.isNew) {
    const count = await mongoose.model('Organization').countDocuments();
    if (count > 0) {
      throw new Error('Only one organization (Always Filipino) is allowed');
    }
  }
  next();
});

const Organization = mongoose.model('Organization', organizationSchema);

export default Organization;
