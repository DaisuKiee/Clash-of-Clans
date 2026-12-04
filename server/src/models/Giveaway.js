import mongoose from 'mongoose';

/**
 * One verified entry into a giveaway. Embedded in the giveaway document:
 * entry counts for a clan giveaway stay modest, so embedding keeps reads cheap
 * and makes "one entry per player" easy to enforce.
 */
const entrySchema = new mongoose.Schema(
  {
    playerTag: { type: String, required: true, uppercase: true, trim: true },
    playerName: { type: String, trim: true },
    clanTag: { type: String, uppercase: true, trim: true },
    clanName: { type: String, trim: true },
    townHallLevel: { type: Number },
    enteredAt: { type: Date, default: Date.now },
    // Browser Web Push subscription (if the entrant opted in to be notified).
    pushSubscription: { type: mongoose.Schema.Types.Mixed, default: null },
  },
  { _id: false }
);

const giveawaySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Giveaway title is required'],
      trim: true,
      maxlength: [120, 'Title cannot exceed 120 characters'],
    },
    prize: {
      type: String,
      required: [true, 'Prize is required'],
      trim: true,
      maxlength: [160, 'Prize cannot exceed 160 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    // Clan tags whose current members may enter. Admin selects from registered clans.
    eligibleClanTags: [{ type: String, uppercase: true, trim: true }],
    status: {
      type: String,
      enum: ['active', 'ended'],
      default: 'active',
    },
    numWinners: {
      type: Number,
      default: 1,
      min: [1, 'There must be at least one winner'],
    },
    // Optional scheduled end — display/countdown only; entries are also blocked past it.
    endAt: { type: Date, default: null },
    entries: [entrySchema],
    winners: [entrySchema],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Administrator',
    },
  },
  { timestamps: true }
);

giveawaySchema.virtual('entryCount').get(function () {
  return this.entries?.length || 0;
});

// Has a scheduled end passed?
giveawaySchema.virtual('isExpired').get(function () {
  return !!(this.endAt && Date.now() >= new Date(this.endAt).getTime());
});

giveawaySchema.set('toJSON', { virtuals: true });
giveawaySchema.set('toObject', { virtuals: true });

const Giveaway = mongoose.model('Giveaway', giveawaySchema);

export default Giveaway;
