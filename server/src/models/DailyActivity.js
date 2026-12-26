import mongoose from 'mongoose';

const dailyActivitySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    /** YYYY-MM-DD */
    date: { type: String, required: true, index: true },
    attempted: { type: Number, default: 0, min: 0 },
    correct: { type: Number, default: 0, min: 0 },
    studySeconds: { type: Number, default: 0, min: 0 },
    targetMet: { type: Boolean, default: false },
    challengeScore: { type: Number },
    challengeTotal: { type: Number },
  },
  { timestamps: true }
);

dailyActivitySchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('DailyActivity', dailyActivitySchema);
