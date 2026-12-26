import mongoose from 'mongoose';

const bilingualSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    hi: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const pyqSchema = new mongoose.Schema(
  {
    paperCode: { type: String, required: true, unique: true, trim: true, index: true },
    examName: { type: bilingualSchema, required: true },
    year: { type: Number, required: true, index: true },
    examDate: { type: String, required: true },
    totalQuestionsOfficial: { type: Number, required: true, min: 1 },
    effectiveEvaluated: { type: Number },
    durationMinutes: { type: Number, required: true, default: 120 },
    negativeMarkingLabel: { type: bilingualSchema, required: true },
    negativeMarkValue: { type: Number, required: true, default: 1 / 3 },
    officialPortalUrl: { type: String, default: 'https://bpsc.bihar.gov.in' },
    verificationStatus: {
      type: String,
      enum: ['metadata_verified_questions_pending', 'verified'],
      default: 'metadata_verified_questions_pending',
    },
    notes: { type: bilingualSchema, required: true },
    verifiedQuestionCodes: [{ type: String }],
  },
  { timestamps: true }
);

export default mongoose.model('PYQ', pyqSchema);
