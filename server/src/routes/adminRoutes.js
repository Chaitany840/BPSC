import { Router } from 'express';
import multer from 'multer';
import { parse } from 'csv-parse/sync';
import { z } from 'zod';
import User from '../models/User.js';
import Subject from '../models/Subject.js';
import Section from '../models/Section.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';
import Question from '../models/Question.js';
import PYQ from '../models/PYQ.js';
import MockTest from '../models/MockTest.js';
import QuestionReport from '../models/QuestionReport.js';
import UserProgress from '../models/UserProgress.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = file.mimetype === 'text/csv' || file.originalname.toLowerCase().endsWith('.csv');
    cb(ok ? null : new Error('Only CSV files are allowed.'), ok);
  },
});

// Strictly protect ALL admin routes
router.use(requireAuth, requireAdmin);

/* Student & Platform Overview Stats */
router.get('/stats', async (_req, res, next) => {
  try {
    const [users, questions, pyqs, mockTests, openReports, totalAttempts] = await Promise.all([
      User.countDocuments(),
      Question.countDocuments(),
      PYQ.countDocuments(),
      MockTest.countDocuments(),
      QuestionReport.countDocuments({ status: 'open' }),
      UserProgress.countDocuments(),
    ]);
    res.json({ users, questions, pyqs, mockTests, openReports, totalAttempts });
  } catch (err) {
    next(err);
  }
});

/* Validation Schemas */
const bilingualZ = z.object({ en: z.string().trim().min(1), hi: z.string().trim().min(1) });

const questionSchema = z.object({
  questionCode: z.string().trim().min(2).max(60),
  subjectId: z.string().trim().min(1).max(80),
  sectionId: z.string().trim().min(1).max(80),
  chapterId: z.string().trim().min(1).max(80),
  topicId: z.string().trim().min(1).max(80),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  questionType: z
    .enum(['single_choice', 'statement', 'assertion_reason', 'match_following', 'chronology'])
    .default('single_choice'),
  category: z.enum(['original', 'model', 'verified_pyq']).default('original'),
  questionText: bilingualZ,
  options: z.object({ A: bilingualZ, B: bilingualZ, C: bilingualZ, D: bilingualZ }),
  correctOption: z.enum(['A', 'B', 'C', 'D']),
  explanation: bilingualZ,
  optionExplanations: z.object({ A: bilingualZ, B: bilingualZ, C: bilingualZ, D: bilingualZ }),
  additionalFacts: bilingualZ,
  sourceRef: z.string().trim().min(1).max(300),
  pyqExamId: z.string().trim().optional(),
  pyqYear: z.number().int().min(1990).max(2100).optional(),
  isPublished: z.boolean().optional(),
});

const questionUpdateSchema = questionSchema.partial();

const subjectSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  code: z.string().trim().min(2).max(12),
  title: bilingualZ,
  shortTitle: bilingualZ,
  description: bilingualZ,
  icon: z.string().trim().optional(),
  accentColor: z.string().trim().optional(),
  isCurrentAffairs: z.boolean().optional(),
  order: z.number().int().optional(),
});

const sectionSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  subjectSlug: z.string().trim().min(1).max(80),
  title: bilingualZ,
  order: z.number().int().optional(),
});

const chapterSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  subjectSlug: z.string().trim().min(1).max(80),
  sectionSlug: z.string().trim().min(1).max(80),
  title: bilingualZ,
  order: z.number().int().optional(),
});

const topicSchema = z.object({
  slug: z.string().trim().min(2).max(80),
  subjectSlug: z.string().trim().min(1).max(80),
  sectionSlug: z.string().trim().min(1).max(80),
  chapterSlug: z.string().trim().min(1).max(80),
  title: bilingualZ,
  overview: bilingualZ,
  order: z.number().int().optional(),
});

const mockTestSchema = z.object({
  title: z.string().trim().min(3).max(160),
  type: z.enum(['mini', 'subject', 'full', 'advanced']),
  subjectId: z.string().trim().optional(),
  description: z.string().trim().max(500).optional(),
  questionCodes: z.array(z.string()).optional(),
  questionCount: z.number().int().min(1).max(150),
  durationMinutes: z.number().int().min(1).max(240),
  marksPerCorrect: z.number().min(0.25).max(10).optional(),
  negativeMark: z.number().min(0).max(5).optional(),
  isPublished: z.boolean().optional(),
});

const roleSchema = z.object({ role: z.enum(['student', 'admin']) });
const reportReviewSchema = z.object({
  status: z.enum(['open', 'resolved', 'dismissed']),
  adminNotes: z.string().trim().max(1000).optional(),
});

/* Questions CRUD */
router.post('/questions', validateBody(questionSchema), async (req, res, next) => {
  try {
    const q = await Question.create(req.validatedBody);
    res.status(201).json({ question: q });
  } catch (err) {
    next(err);
  }
});

router.put('/questions/:id', validateBody(questionUpdateSchema), async (req, res, next) => {
  try {
    const q = await Question.findByIdAndUpdate(
      req.params.id,
      { $set: req.validatedBody },
      { new: true, runValidators: true }
    );
    if (!q) return res.status(404).json({ error: 'Question not found' });
    res.json({ question: q });
  } catch (err) {
    next(err);
  }
});

router.delete('/questions/:id', async (req, res, next) => {
  try {
    const deleted = await Question.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Question not found' });
    res.json({ message: 'Question deleted' });
  } catch (err) {
    next(err);
  }
});

/* Bulk CSV Upload with row-level Zod validation & duplicate resilience */
const BLOCKED_CSV_COLS = new Set(['__proto__', 'constructor', 'prototype']);
const ALLOWED_CSV_COLS = new Set([
  'questionCode',
  'subjectId',
  'sectionId',
  'chapterId',
  'topicId',
  'difficulty',
  'questionType',
  'category',
  'question_en',
  'question_hi',
  'optA_en',
  'optA_hi',
  'optB_en',
  'optB_hi',
  'optC_en',
  'optC_hi',
  'optD_en',
  'optD_hi',
  'correctOption',
  'explanation_en',
  'explanation_hi',
  'sourceRef',
]);

const csvRowSchema = z.object({
  questionCode: z.string().trim().min(2).max(60),
  subjectId: z.string().trim().min(1).max(80),
  sectionId: z.string().trim().min(1).max(80),
  chapterId: z.string().trim().min(1).max(80),
  topicId: z.string().trim().min(1).max(80),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']).default('intermediate'),
  questionType: z
    .enum(['single_choice', 'statement', 'assertion_reason', 'match_following', 'chronology'])
    .default('single_choice'),
  category: z.enum(['original', 'model', 'verified_pyq']).default('original'),
  question_en: z.string().trim().min(1).max(5000),
  question_hi: z.string().trim().max(5000).optional(),
  optA_en: z.string().trim().min(1).max(1000),
  optA_hi: z.string().trim().max(1000).optional(),
  optB_en: z.string().trim().min(1).max(1000),
  optB_hi: z.string().trim().max(1000).optional(),
  optC_en: z.string().trim().min(1).max(1000),
  optC_hi: z.string().trim().max(1000).optional(),
  optD_en: z.string().trim().min(1).max(1000),
  optD_hi: z.string().trim().max(1000).optional(),
  correctOption: z.enum(['A', 'B', 'C', 'D']),
  explanation_en: z.string().trim().min(1).max(5000),
  explanation_hi: z.string().trim().max(5000).optional(),
  sourceRef: z.string().trim().max(300).optional(),
});

router.post('/questions/upload-csv', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please attach a CSV file under field name "file".' });
    }
    const records = parse(req.file.buffer.toString('utf-8'), {
      columns: (headers) =>
        headers.map((h) => {
          const clean = String(h).trim();
          return BLOCKED_CSV_COLS.has(clean) || !ALLOWED_CSV_COLS.has(clean) ? false : clean;
        }),
      skip_empty_lines: true,
      trim: true,
      to: 1000,
    });

    const validDocs = [];
    const invalidErrors = [];
    const seenCodes = new Set();

    records.forEach((rawRow, idx) => {
      const parsed = csvRowSchema.safeParse(rawRow);
      if (!parsed.success) {
        invalidErrors.push({ row: idx + 2, issues: parsed.error.issues.map((i) => i.message) });
        return;
      }
      const r = parsed.data;
      if (seenCodes.has(r.questionCode)) {
        invalidErrors.push({ row: idx + 2, issues: [`Duplicate code inside CSV: ${r.questionCode}`] });
        return;
      }
      seenCodes.add(r.questionCode);
      validDocs.push({
        questionCode: r.questionCode,
        subjectId: r.subjectId,
        sectionId: r.sectionId,
        chapterId: r.chapterId,
        topicId: r.topicId,
        difficulty: r.difficulty,
        questionType: r.questionType,
        category: r.category,
        questionText: { en: r.question_en, hi: r.question_hi || r.question_en },
        options: {
          A: { en: r.optA_en, hi: r.optA_hi || r.optA_en },
          B: { en: r.optB_en, hi: r.optB_hi || r.optB_en },
          C: { en: r.optC_en, hi: r.optC_hi || r.optC_en },
          D: { en: r.optD_en, hi: r.optD_hi || r.optD_en },
        },
        correctOption: r.correctOption,
        explanation: { en: r.explanation_en, hi: r.explanation_hi || r.explanation_en },
        optionExplanations: {
          A: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
          B: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
          C: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
          D: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
        },
        additionalFacts: { en: '—', hi: '—' },
        sourceRef: r.sourceRef || 'Admin CSV Import',
      });
    });

    if (validDocs.length === 0) {
      return res.status(400).json({
        error: 'No valid rows found in CSV.',
        totalRows: records.length,
        invalidRows: invalidErrors.length,
        sampleErrors: invalidErrors.slice(0, 5),
      });
    }

    let imported = 0;
    let skippedDuplicates = 0;
    try {
      const inserted = await Question.insertMany(validDocs, { ordered: false });
      imported = inserted.length;
    } catch (bulkErr) {
      if (bulkErr.writeErrors || bulkErr.insertedDocs) {
        imported = bulkErr.insertedDocs?.length ?? bulkErr.result?.nInserted ?? 0;
        skippedDuplicates = (bulkErr.writeErrors || []).filter((e) => e.code === 11000).length;
      } else {
        throw bulkErr;
      }
    }

    res.status(201).json({
      imported,
      skippedDuplicates,
      invalidRows: invalidErrors.length,
      totalRows: records.length,
      sampleErrors: invalidErrors.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
});

/* Syllabus CRUD */
router.post('/subjects', validateBody(subjectSchema), async (req, res, next) => {
  try {
    res.status(201).json({ subject: await Subject.create(req.validatedBody) });
  } catch (err) {
    next(err);
  }
});

router.post('/sections', validateBody(sectionSchema), async (req, res, next) => {
  try {
    res.status(201).json({ section: await Section.create(req.validatedBody) });
  } catch (err) {
    next(err);
  }
});

router.post('/chapters', validateBody(chapterSchema), async (req, res, next) => {
  try {
    res.status(201).json({ chapter: await Chapter.create(req.validatedBody) });
  } catch (err) {
    next(err);
  }
});

router.post('/topics', validateBody(topicSchema), async (req, res, next) => {
  try {
    res.status(201).json({ topic: await Topic.create(req.validatedBody) });
  } catch (err) {
    next(err);
  }
});

/* PYQs & Mock Tests */
const pyqSchema = z.object({
  paperCode: z.string().trim().min(2).max(60),
  examName: bilingualZ,
  year: z.number().int().min(1990).max(2100),
  examDate: z.string().trim().min(2),
  totalQuestionsOfficial: z.number().int().min(1).max(300),
  effectiveEvaluated: z.number().int().min(1).max(300).optional(),
  durationMinutes: z.number().int().min(1).max(240).default(120),
  negativeMarkingLabel: bilingualZ,
  negativeMarkValue: z.number().min(0).max(5).default(1 / 3),
  officialPortalUrl: z
    .string()
    .url()
    .refine(
      (val) => {
        try {
          const u = new URL(val);
          return u.protocol === 'https:' || u.protocol === 'http:';
        } catch {
          return false;
        }
      },
      { message: 'officialPortalUrl must use https:// or http://' }
    )
    .optional(),
  verificationStatus: z.enum(['metadata_verified_questions_pending', 'verified']).optional(),
  notes: bilingualZ,
});

router.post('/pyqs', validateBody(pyqSchema), async (req, res, next) => {
  try {
    res.status(201).json({ pyq: await PYQ.create(req.validatedBody) });
  } catch (err) {
    next(err);
  }
});

router.post('/mock-tests', validateBody(mockTestSchema), async (req, res, next) => {
  try {
    const mt = await MockTest.create({ ...req.validatedBody, createdBy: req.user._id });
    res.status(201).json({ mockTest: mt });
  } catch (err) {
    next(err);
  }
});

/* Users Management (prevents self-demotion lockout) */
router.get('/users', async (_req, res, next) => {
  try {
    const users = await User.find()
      .select('-passwordHash -resetTokenHash -resetTokenExpires')
      .sort({ createdAt: -1 });
    res.json({ users });
  } catch (err) {
    next(err);
  }
});

router.patch('/users/:id/role', validateBody(roleSchema), async (req, res, next) => {
  try {
    if (req.params.id === req.user._id.toString() && req.validatedBody.role !== 'admin') {
      return res.status(400).json({ error: 'Administrators cannot demote their own account.' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: { role: req.validatedBody.role } },
      { new: true }
    ).select('-passwordHash -resetTokenHash -resetTokenExpires');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json({ user });
  } catch (err) {
    next(err);
  }
});

/* Reported Questions Review */
router.get('/reports', async (_req, res, next) => {
  try {
    const reports = await QuestionReport.find()
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });
    res.json({ reports });
  } catch (err) {
    next(err);
  }
});

router.patch('/reports/:id', validateBody(reportReviewSchema), async (req, res, next) => {
  try {
    const report = await QuestionReport.findByIdAndUpdate(
      req.params.id,
      { $set: { ...req.validatedBody, reviewedBy: req.user._id } },
      { new: true }
    );
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ report });
  } catch (err) {
    next(err);
  }
});

export default router;
