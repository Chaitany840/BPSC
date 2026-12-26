import mongoose from 'mongoose';

const bilingualSchema = new mongoose.Schema(
  {
    en: { type: String, required: true, trim: true },
    hi: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const subjectSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true, index: true },
    code: { type: String, required: true, unique: true, trim: true, uppercase: true },
    title: { type: bilingualSchema, required: true },
    shortTitle: { type: bilingualSchema, required: true },
    description: { type: bilingualSchema, required: true },
    icon: { type: String, default: 'BookOpen' },
    accentColor: { type: String, default: '#1E3A6E' },
    isCurrentAffairs: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('Subject', subjectSchema);
