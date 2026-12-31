import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema(
  {
    lessonCode: { type: String, required: true, unique: true, trim: true, index: true },
    examId: { type: String, enum: ['BPSC', 'BIHAR_DAROGA'], required: true, index: true },
    subjectId: { type: String, required: true, trim: true, index: true },
    chapterId: { type: String, required: true, trim: true },
    topicId: { type: String, required: true, trim: true },
    title: {
      en: { type: String, required: true, trim: true },
      hi: { type: String, required: true, trim: true },
    },
    language: { type: String, enum: ['en', 'hi'], default: 'hi' },
    status: {
      type: String,
      enum: [
        'pending',
        'generating_script',
        'generating_narration',
        'generating_visuals',
        'generating_subtitles',
        'rendering',
        'uploading',
        'awaiting_approval',
        'published',
        'failed',
      ],
      default: 'pending',
      index: true,
    },
    videoUrl480p: { type: String, trim: true },
    videoUrl720p: { type: String, trim: true },
    thumbnailUrl: { type: String, trim: true },
    subtitleVttUrl: { type: String, trim: true },
    notesPdfUrl: { type: String, trim: true },
    durationSeconds: { type: Number, default: 0, min: 0 },
    isPublished: { type: Boolean, default: false, index: true },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    approvedAt: { type: Date },
    errorMessage: { type: String, trim: true },
  },
  { timestamps: true }
);

lessonSchema.index({ examId: 1, isPublished: 1, subjectId: 1 });

export default mongoose.model('Lesson', lessonSchema);
