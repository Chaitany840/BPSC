import mongoose from 'mongoose';

const bilingualSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    hi: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const topicSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    sectionSlug: { type: String, required: true, index: true },
    chapterSlug: { type: String, required: true, index: true },
    title: { type: bilingualSchema, required: true },
    overview: { type: bilingualSchema, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

topicSchema.index({ subjectSlug: 1, sectionSlug: 1, chapterSlug: 1, order: 1 });

export default mongoose.model('Topic', topicSchema);
