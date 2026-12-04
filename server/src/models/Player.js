import mongoose from 'mongoose';

const playerSchema = new mongoose.Schema(
  {
    playerTag: {
      type: String,
      required: [true, 'Player tag is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      required: [true, 'Player name is required'],
      trim: true,
    },
    clanTag: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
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
playerSchema.index({ playerTag: 1 });
playerSchema.index({ clanTag: 1 });
playerSchema.index({ name: 'text' });
playerSchema.index({ 'cachedApiData.trophies': -1 });
playerSchema.index({ 'cachedApiData.donations': -1 });
playerSchema.index({ 'cachedApiData.warStars': -1 });

const Player = mongoose.model('Player', playerSchema);

export default Player;
