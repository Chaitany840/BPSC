import { Router } from 'express';
import { z } from 'zod';
import Question from '../models/Question.js';
import PYQ from '../models/PYQ.js';
import MockTest from '../models/MockTest.js';
import TestResult from '../models/TestResult.js';
import Bookmark from '../models/Bookmark.js';
import UserProgress from '../models/UserProgress.js';
import DailyActivity from '../models/DailyActivity.js';
import QuestionReport from '../models/QuestionReport.js';
import Subject from '../models/Subject.js';
import User from '../models/User.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { generateRecommendations } from '../services/recommendationService.js';

const router = Router();

const asSafeString = (v) => (typeof v === 'string' ? v.trim() : '');

/* Questions (Public read of published questions) */
router.get('/questions', async (req, res, next) => {
  try {
    const filter = { isPublished: true };
    const subjectId = asSafeString(req.query.subjectId);
    const sectionId = asSafeString(req.query.sectionId);
    const chapterId = asSafeString(req.query.chapterId);
    const topicId = asSafeString(req.query.topicId);
    const difficulty = asSafeString(req.query.difficulty);
    const category = asSafeString(req.query.category);
    const search = asSafeString(req.query.search).slice(0, 100);

    if (subjectId) filter.subjectId = subjectId;
    if (sectionId) filter.sectionId = sectionId;
    if (chapterId) filter.chapterId = chapterId;
    if (topicId) filter.topicId = topicId;
    if (['beginner', 'intermediate', 'advanced'].includes(difficulty)) {
      filter.difficulty = difficulty;
    }
    if (['original', 'model', 'verified_pyq'].includes(category)) {
      filter.category = category;
    }
    if (search) filter.$text = { $search: search };

    const safeLimit = Math.min(200, Math.max(1, Number(req.query.limit) || 50));
    const pageNum = Math.max(1, Number(req.query.page) || 1);
    const skip = (pageNum - 1) * safeLimit;
    const [questions, total] = await Promise.all([
      Question.find(filter).skip(skip).limit(safeLimit).sort({ questionCode: 1 }),
      Question.countDocuments(filter),
    ]);
    res.json({ questions, total, page: pageNum, limit: safeLimit });
  } catch (err) {
    next(err);
  }
});

/* PYQs */
router.get('/pyqs', async (req, res, next) => {
  try {
    const filter = {};
    const yearNum = Number(req.query.year);
    if (Number.isInteger(yearNum) && yearNum >= 1990 && yearNum <= 2100) {
      filter.year = yearNum;
    }
    const pyqs = await PYQ.find(filter).sort({ year: -1, paperCode: 1 });
    res.json({ pyqs });
  } catch (err) {
    next(err);
  }
});

/* Mock Tests */
router.get('/mock-tests', async (_req, res, next) => {
  try {
    const mockTests = await MockTest.find({ isPublished: true }).sort({ createdAt: -1 });
    res.json({ mockTests });
  } catch (err) {
    next(err);
  }
});

/* Question Reports (attaches user if logged in) */
const reportSchema = z.object({
  questionCode: z.string().trim().min(1).max(60),
  reason: z.enum(['incorrect_answer', 'typo', 'explanation_issue', 'translation', 'other']),
  details: z.string().trim().min(10).max(1000),
});

router.post('/reports', optionalAuth, validateBody(reportSchema), async (req, res, next) => {
  try {
    const report = await QuestionReport.create({
      ...req.validatedBody,
      reportedBy: req.user?._id,
    });
    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
});

/* Authenticated Student Endpoints */
const progressSchema = z.object({
  questionCode: z.string().trim().min(1).max(60),
  subjectId: z.string().trim().min(1).max(80),
  sectionId: z.string().trim().min(1).max(80),
  chapterId: z.string().trim().min(1).max(80),
  topicId: z.string().trim().min(1).max(80),
  difficulty: z.enum(['beginner', 'intermediate', 'advanced']),
  selectedOption: z.enum(['A', 'B', 'C', 'D']),
  correctOption: z.enum(['A', 'B', 'C', 'D']),
  timeSpentSec: z.number().min(1).max(3600).default(1),
  mode: z.enum(['instant', 'exam']).default('instant'),
});

router.get('/progress', requireAuth, async (req, res, next) => {
  try {
    const [attempts, activity] = await Promise.all([
      UserProgress.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(500),
      DailyActivity.find({ userId: req.user._id }).sort({ date: -1 }).limit(30),
    ]);
    res.json({ attempts, activity });
  } catch (err) {
    next(err);
  }
});

router.post('/progress', requireAuth, validateBody(progressSchema), async (req, res, next) => {
  try {
    const data = req.validatedBody;
    // Server-side truth verification when question exists in MongoDB
    const dbQuestion = await Question.findOne({ questionCode: data.questionCode }).select(
      'correctOption'
    );
    const verifiedCorrectOption = dbQuestion ? dbQuestion.correctOption : data.correctOption;
    const isCorrect = data.selectedOption === verifiedCorrectOption;
    const spentSec = Math.round(data.timeSpentSec);

    const attempt = await UserProgress.create({
      ...data,
      correctOption: verifiedCorrectOption,
      timeSpentSec: spentSec,
      userId: req.user._id,
      isCorrect,
    });

    const today = new Date().toISOString().slice(0, 10);
    const [updatedDay] = await Promise.all([
      DailyActivity.findOneAndUpdate(
        { userId: req.user._id, date: today },
        {
          $inc: {
            attempted: 1,
            correct: isCorrect ? 1 : 0,
            studySeconds: spentSec,
          },
        },
        { upsert: true, new: true }
      ),
      User.findByIdAndUpdate(req.user._id, {
        $inc: { totalStudySeconds: spentSec },
      }),
    ]);

    if (updatedDay && updatedDay.attempted >= (req.user.dailyTarget || 30) && !updatedDay.targetMet) {
      updatedDay.targetMet = true;
      await updatedDay.save();
    }

    res.status(201).json({ attempt });
  } catch (err) {
    next(err);
  }
});

/* Test Results (strictly validated + server-side answer/score verification) */
const subjectScoreZ = z.object({
  subjectId: z.string().trim().max(80),
  total: z.number().int().min(0).max(300),
  attempted: z.number().int().min(0).max(300),
  correct: z.number().int().min(0).max(300),
  incorrect: z.number().int().min(0).max(300),
  unattempted: z.number().int().min(0).max(300),
  marks: z.number().min(-500).max(3000),
  maxMarks: z.number().min(0).max(3000),
  accuracy: z.number().min(0).max(100),
});

const topicScoreZ = z.object({
  topicId: z.string().trim().max(80),
  subjectId: z.string().trim().max(80),
  total: z.number().int().min(0).max(300),
  correct: z.number().int().min(0).max(300),
  incorrect: z.number().int().min(0).max(300),
  unattempted: z.number().int().min(0).max(300),
  accuracy: z.number().min(0).max(100),
});

const resultSchema = z.object({
  mockTestId: z.string().trim().max(64).optional(),
  type: z.enum(['mini', 'subject', 'full', 'advanced']),
  title: z.string().trim().min(1).max(200),
  subjectId: z.string().trim().max(80).optional(),
  totalQuestions: z.number().int().min(1).max(300),
  attempted: z.number().int().min(0).max(300),
  correct: z.number().int().min(0).max(300),
  incorrect: z.number().int().min(0).max(300),
  unattempted: z.number().int().min(0).max(300),
  marksPerCorrect: z.number().min(0).max(10).default(1),
  negativeMark: z.number().min(0).max(5).default(1 / 3),
  durationLimitSec: z.number().int().min(1).max(14400),
  timeTakenSec: z.number().int().min(1).max(14400),
  autoSubmitted: z.boolean().default(false),
  questionCodes: z.array(z.string().trim().max(60)).max(300).default([]),
  responses: z.record(z.string().trim().max(60), z.enum(['A', 'B', 'C', 'D'])).default({}),
  subjectBreakdown: z.array(subjectScoreZ).max(50).default([]),
  topicBreakdown: z.array(topicScoreZ).max(150).default([]),
});

router.get('/results', requireAuth, async (req, res, next) => {
  try {
    const results = await TestResult.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ results });
  } catch (err) {
    next(err);
  }
});

router.post('/results', requireAuth, validateBody(resultSchema), async (req, res, next) => {
  try {
    const d = req.validatedBody;
    let verifiedCorrect = d.correct;
    let verifiedIncorrect = d.incorrect;
    let verifiedUnattempted = d.unattempted;

    if (verifiedCorrect + verifiedIncorrect + verifiedUnattempted !== d.totalQuestions) {
      return res.status(400).json({
        error: 'Score counts must sum to totalQuestions.',
      });
    }

    // Recompute authoritative scores from DB answers whenever all questionCodes exist in MongoDB
    if (d.questionCodes.length === d.totalQuestions) {
      const dbQuestions = await Question.find({
        questionCode: { $in: d.questionCodes },
      }).select('questionCode correctOption');
      if (dbQuestions.length === d.questionCodes.length) {
        const answerMap = new Map(dbQuestions.map((q) => [q.questionCode, q.correctOption]));
        verifiedCorrect = 0;
        verifiedIncorrect = 0;
        verifiedUnattempted = 0;
        for (const code of d.questionCodes) {
          const picked = d.responses[code];
          if (!picked) {
            verifiedUnattempted += 1;
          } else if (picked === answerMap.get(code)) {
            verifiedCorrect += 1;
          } else {
            verifiedIncorrect += 1;
          }
        }
      }
    }

    const maxMarks = Math.round(d.totalQuestions * d.marksPerCorrect * 100) / 100;
    const negativeDeducted = Math.round(verifiedIncorrect * d.negativeMark * 100) / 100;
    const totalMarks = Math.round((verifiedCorrect * d.marksPerCorrect - negativeDeducted) * 100) / 100;
    const percentage = maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 1000) / 10 : 0;
    const attempted = verifiedCorrect + verifiedIncorrect;
    const accuracy = attempted > 0 ? Math.round((verifiedCorrect / attempted) * 100) : 0;

    const saved = await TestResult.create({
      ...d,
      userId: req.user._id,
      correct: verifiedCorrect,
      incorrect: verifiedIncorrect,
      unattempted: verifiedUnattempted,
      attempted,
      maxMarks,
      negativeDeducted,
      totalMarks,
      percentage,
      accuracy,
    });
    res.status(201).json({ result: saved });
  } catch (err) {
    next(err);
  }
});

/* Bookmarks */
const bookmarkSchema = z.object({
  questionCode: z.string().trim().min(1).max(60),
  listName: z.string().trim().min(1).max(80).default('Saved'),
  note: z.string().trim().max(500).default(''),
  revisionStatus: z.enum(['new', 'reviewing', 'mastered']).optional(),
});

router.get('/bookmarks', requireAuth, async (req, res, next) => {
  try {
    const bookmarks = await Bookmark.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ bookmarks });
  } catch (err) {
    next(err);
  }
});

router.post('/bookmarks', requireAuth, validateBody(bookmarkSchema), async (req, res, next) => {
  try {
    const { questionCode, listName, note, revisionStatus } = req.validatedBody;
    const update = { listName, note };
    if (revisionStatus) update.revisionStatus = revisionStatus;
    const bm = await Bookmark.findOneAndUpdate(
      { userId: req.user._id, questionCode },
      { $set: update },
      { upsert: true, new: true }
    );
    res.status(201).json({ bookmark: bm });
  } catch (err) {
    next(err);
  }
});

router.delete('/bookmarks/:questionCode', requireAuth, async (req, res, next) => {
  try {
    const code = asSafeString(req.params.questionCode);
    await Bookmark.deleteOne({ userId: req.user._id, questionCode: code });
    res.json({ message: 'Bookmark removed' });
  } catch (err) {
    next(err);
  }
});

/* Analytics */
router.get('/analytics', requireAuth, async (req, res, next) => {
  try {
    const [attempts, results, activity] = await Promise.all([
      UserProgress.find({ userId: req.user._id }).sort({ createdAt: -1 }),
      TestResult.find({ userId: req.user._id }).sort({ createdAt: -1 }),
      DailyActivity.find({ userId: req.user._id }).sort({ date: -1 }).limit(30),
    ]);

    const total = attempts.length;
    const correct = attempts.filter((a) => a.isCorrect).length;
    const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;

    res.json({
      summary: {
        totalAttempted: total,
        correct,
        incorrect: total - correct,
        accuracy,
        mockTestsTaken: results.length,
        totalStudySeconds: attempts.reduce((acc, a) => acc + (a.timeSpentSec || 0), 0),
      },
      activity,
      recentResults: results.slice(0, 10),
    });
  } catch (err) {
    next(err);
  }
});

/* AI Performance Recommendations (Rule-Based + LLM-Ready) */
router.get('/recommendations', requireAuth, async (req, res, next) => {
  try {
    const [attempts, mockResults, bookmarks, subjects] = await Promise.all([
      UserProgress.find({ userId: req.user._id }).sort({ createdAt: -1 }),
      TestResult.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(10),
      Bookmark.find({ userId: req.user._id }),
      Subject.find().select('slug'),
    ]);

    const rec = generateRecommendations({
      attempts,
      mockResults,
      bookmarkedCodes: bookmarks.map((b) => b.questionCode),
      allSubjectSlugs: subjects.map((s) => s.slug),
    });

    res.json(rec);
  } catch (err) {
    next(err);
  }
});

export default router;
