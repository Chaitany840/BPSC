import mongoose from 'mongoose';

const bilingualSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    hi: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const sectionSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    subjectSlug: { type: String, required: true, index: true },
    title: { type: bilingualSchema, required: true },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

sectionSchema.index({ subjectSlug: 1, order: 1 });

export default mongoose.model('Section', sectionSchema);
