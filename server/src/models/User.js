import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    targetExam: { type: String, default: '71st BPSC CCE Prelims' },
    preferredLanguage: { type: String, enum: ['en', 'hi'], default: 'en' },
    dailyTarget: { type: Number, enum: [20, 30, 50, 100], default: 30 },
    streakDays: { type: Number, default: 0, min: 0 },
    totalStudySeconds: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 },
    resetTokenHash: { type: String, select: false },
    resetTokenExpires: { type: Date, select: false },
    lastLoginAt: { type: Date },
  },
  { timestamps: true }
);

export default mongoose.model('User', userSchema);
