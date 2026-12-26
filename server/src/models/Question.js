import mongoose from 'mongoose';

const bilingualSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    hi: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const optionsSchema = new mongoose.Schema(
  {
    A: { type: bilingualSchema, required: true },
    B: { type: bilingualSchema, required: true },
    C: { type: bilingualSchema, required: true },
    D: { type: bilingualSchema, required: true },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    questionCode: { type: String, required: true, unique: true, trim: true, index: true },
    subjectId: { type: String, required: true, index: true },
    sectionId: { type: String, required: true, index: true },
    chapterId: { type: String, required: true, index: true },
    topicId: { type: String, required: true, index: true },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      required: true,
      index: true,
    },
    questionType: {
      type: String,
      enum: ['single_choice', 'statement', 'assertion_reason', 'match_following', 'chronology'],
      default: 'single_choice',
    },
    category: {
      type: String,
      enum: ['original', 'model', 'verified_pyq'],
      default: 'original',
      index: true,
    },
    questionText: { type: bilingualSchema, required: true },
    options: { type: optionsSchema, required: true },
    correctOption: { type: String, enum: ['A', 'B', 'C', 'D'], required: true },
    explanation: { type: bilingualSchema, required: true },
    optionExplanations: { type: optionsSchema, required: true },
    additionalFacts: { type: bilingualSchema, required: true },
    sourceRef: { type: String, required: true, trim: true },
    date: { type: String, trim: true, index: true },
    caCategory: { type: String, trim: true },
    pyqExamId: { type: String, trim: true, index: true },
    pyqYear: { type: Number, index: true },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
);

questionSchema.index({ subjectId: 1, sectionId: 1, chapterId: 1, topicId: 1, difficulty: 1 });
questionSchema.index({ 'questionText.en': 'text', 'questionText.hi': 'text' });

export default mongoose.model('Question', questionSchema);
