import mongoose from 'mongoose';

const questionReportSchema = new mongoose.Schema(
  {
    questionCode: { type: String, required: true, trim: true, index: true },
    reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
    reason: {
      type: String,
      enum: ['incorrect_answer', 'typo', 'explanation_issue', 'translation', 'other'],
      required: true,
    },
    details: { type: String, required: true, trim: true, maxlength: 1000 },
    status: {
      type: String,
      enum: ['open', 'resolved', 'dismissed'],
      default: 'open',
      index: true,
    },
    adminNotes: { type: String, trim: true, default: '' },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

export default mongoose.model('QuestionReport', questionReportSchema);
