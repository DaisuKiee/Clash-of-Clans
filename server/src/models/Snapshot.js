import mongoose from 'mongoose';

/**
 * Snapshot
 * A point-in-time record of a clan's or player's key metrics, captured daily.
 * This is what makes trend/progress charts and join-leave history possible —
 * the Clan/Player documents only ever hold the *latest* cached API data.
 *
 * One snapshot per entity per calendar day (deduped via the {kind, tag, date}
 * unique index and an upsert), so re-running the capture is idempotent.
 */
const snapshotSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ['player', 'clan'],
      required: true,
    },
    // Normalized tag (uppercase, leading #) of the player or clan.
    tag: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
    },
    name: {
      type: String,
      trim: true,
    },
    // For players: the clan they belonged to at capture time (null if none).
    clanTag: {
      type: String,
      trim: true,
      uppercase: true,
      default: null,
    },
    // YYYY-MM-DD (UTC) bucket used for one-per-day dedupe.
    date: {
      type: String,
      required: true,
    },
    capturedAt: {
      type: Date,
      default: Date.now,
    },
    // Flat numeric metrics. Players: trophies, donations, donationsReceived,
    // warStars, townHallLevel, expLevel. Clans: members, clanPoints, warWins,
    // clanLevel, capitalPoints.
    metrics: {
      type: Map,
      of: Number,
      default: {},
    },
  },
  { timestamps: true }
);

// One snapshot per entity per day.
snapshotSchema.index({ kind: 1, tag: 1, date: 1 }, { unique: true });
// Fast history lookups.
snapshotSchema.index({ kind: 1, tag: 1, capturedAt: -1 });
snapshotSchema.index({ clanTag: 1, capturedAt: -1 });

const Snapshot = mongoose.model('Snapshot', snapshotSchema);

export default Snapshot;
