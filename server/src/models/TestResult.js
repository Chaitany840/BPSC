import mongoose from 'mongoose';

const subjectScoreSchema = new mongoose.Schema(
  {
    subjectId: String,
    total: Number,
    attempted: Number,
    correct: Number,
    incorrect: Number,
    unattempted: Number,
    marks: Number,
    maxMarks: Number,
    accuracy: Number,
  },
  { _id: false }
);

const topicScoreSchema = new mongoose.Schema(
  {
    topicId: String,
    subjectId: String,
    total: Number,
    correct: Number,
    incorrect: Number,
    unattempted: Number,
    accuracy: Number,
  },
  { _id: false }
);

const testResultSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    mockTestId: { type: mongoose.Schema.Types.ObjectId, ref: 'MockTest' },
    type: { type: String, enum: ['mini', 'subject', 'full', 'advanced'], required: true },
    title: { type: String, required: true },
    subjectId: { type: String },
    totalQuestions: { type: Number, required: true },
    attempted: { type: Number, required: true },
    correct: { type: Number, required: true },
    incorrect: { type: Number, required: true },
    unattempted: { type: Number, required: true },
    marksPerCorrect: { type: Number, default: 1 },
    negativeMark: { type: Number, default: 1 / 3 },
    negativeDeducted: { type: Number, default: 0 },
    totalMarks: { type: Number, required: true },
    maxMarks: { type: Number, required: true },
    percentage: { type: Number, required: true },
    accuracy: { type: Number, required: true },
    durationLimitSec: { type: Number, required: true },
    timeTakenSec: { type: Number, required: true },
    autoSubmitted: { type: Boolean, default: false },
    questionCodes: [{ type: String }],
    responses: { type: Map, of: String, default: {} },
    subjectBreakdown: [subjectScoreSchema],
    topicBreakdown: [topicScoreSchema],
  },
  { timestamps: true }
);

testResultSchema.index({ userId: 1, createdAt: -1 });

export default mongoose.model('TestResult', testResultSchema);
