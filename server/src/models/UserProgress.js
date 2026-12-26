import mongoose from 'mongoose';

const userProgressSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    questionCode: { type: String, required: true, index: true },
    subjectId: { type: String, required: true, index: true },
    sectionId: { type: String, required: true },
    chapterId: { type: String, required: true },
    topicId: { type: String, required: true, index: true },
    difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], required: true },
    selectedOption: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
    correctOption: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
    isCorrect: { type: Boolean, required: true, index: true },
    timeSpentSec: { type: Number, default: 1, min: 1 },
    mode: { type: String, enum: ['instant', 'exam'], default: 'instant' },
  },
  { timestamps: true }
);

userProgressSchema.index({ userId: 1, createdAt: -1 });
userProgressSchema.index({ userId: 1, subjectId: 1, topicId: 1 });

export default mongoose.model('UserProgress', userProgressSchema);
