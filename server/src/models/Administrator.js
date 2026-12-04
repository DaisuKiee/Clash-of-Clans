import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const administratorSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username must be at least 3 characters'],
      maxlength: [50, 'Username cannot exceed 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't include password in queries by default
    },
    role: {
      type: String,
      enum: ['admin', 'moderator', 'viewer'],
      default: 'viewer',
    },
    permissions: {
      canManageClans: {
        type: Boolean,
        default: false,
      },
      canManageOrganizations: {
        type: Boolean,
        default: false,
      },
      canManageAdmins: {
        type: Boolean,
        default: false,
      },
      canSyncData: {
        type: Boolean,
        default: false,
      },
      canManageAnnouncements: {
        type: Boolean,
        default: false,
      },
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
administratorSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare password
administratorSchema.methods.comparePassword = async function (candidatePassword) {
  try {
    return await bcrypt.compare(candidatePassword, this.passwordHash);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Set default permissions based on role
administratorSchema.pre('save', function (next) {
  if (this.isModified('role')) {
    switch (this.role) {
      case 'admin':
        this.permissions = {
          canManageClans: true,
          canManageOrganizations: true,
          canManageAdmins: true,
          canSyncData: true,
          canManageAnnouncements: true,
        };
        break;
      case 'moderator':
        this.permissions = {
          canManageClans: true,
          canManageOrganizations: false,
          canManageAdmins: false,
          canSyncData: true,
          canManageAnnouncements: true,
        };
        break;
      case 'viewer':
        this.permissions = {
          canManageClans: false,
          canManageOrganizations: false,
          canManageAdmins: false,
          canSyncData: false,
          canManageAnnouncements: false,
        };
        break;
    }
  }
  next();
});

const Administrator = mongoose.model('Administrator', administratorSchema);

export default Administrator;
