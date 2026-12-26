import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    questionCode: { type: String, required: true, trim: true, index: true },
    note: { type: String, trim: true, default: '' },
    listName: { type: String, trim: true, default: 'Saved' },
    revisionStatus: {
      type: String,
      enum: ['new', 'reviewing', 'mastered'],
      default: 'new',
    },
  },
  { timestamps: true }
);

bookmarkSchema.index({ userId: 1, questionCode: 1 }, { unique: true });

export default mongoose.model('Bookmark', bookmarkSchema);
