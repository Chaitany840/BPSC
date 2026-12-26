import mongoose from 'mongoose';

const mockTestSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: ['mini', 'subject', 'full', 'advanced'],
      required: true,
      index: true,
    },
    subjectId: { type: String, index: true },
    description: { type: String, default: '' },
    questionCodes: [{ type: String }],
    questionCount: { type: Number, required: true, min: 1 },
    durationMinutes: { type: Number, required: true, min: 1 },
    marksPerCorrect: { type: Number, default: 1 },
    negativeMark: { type: Number, default: 1 / 3 },
    isPublished: { type: Boolean, default: true, index: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('MockTest', mockTestSchema);
