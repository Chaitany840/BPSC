import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import Lesson from '../models/Lesson.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';

const router = Router();

const aiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many AI teacher requests. Please wait a moment.' },
});

const teacherPromptSchema = z.object({
  examId: z.enum(['BPSC', 'BIHAR_DAROGA']),
  subjectSlug: z.string().trim().min(1).max(80),
  chapterSlug: z.string().trim().max(80).optional(),
  language: z.enum(['en', 'hi']).default('hi'),
  prompt: z.string().trim().min(2).max(1200),
});

const safeHttpsUrl = z
  .string()
  .url()
  .refine((v) => {
    try {
      return new URL(v).protocol === 'https:';
    } catch {
      return false;
    }
  }, 'Only https:// URLs are allowed')
  .optional();

const lessonCreateSchema = z.object({
  lessonCode: z.string().trim().min(2).max(60),
  examId: z.enum(['BPSC', 'BIHAR_DAROGA']),
  subjectId: z.string().trim().min(1).max(80),
  chapterId: z.string().trim().min(1).max(80),
  topicId: z.string().trim().min(1).max(80),
  title: z.object({ en: z.string().trim().min(2).max(200), hi: z.string().trim().min(2).max(200) }),
  language: z.enum(['en', 'hi']).default('hi'),
  videoUrl480p: safeHttpsUrl,
  videoUrl720p: safeHttpsUrl,
  thumbnailUrl: safeHttpsUrl,
  subtitleVttUrl: safeHttpsUrl,
  notesPdfUrl: safeHttpsUrl,
  durationSeconds: z.number().int().min(0).max(36000).optional(),
});

/* Interactive Gemini AI Teacher (strict exam isolation, server-side key only) */
router.post('/teacher', aiLimiter, validateBody(teacherPromptSchema), async (req, res, next) => {
  try {
    const { examId, subjectSlug, chapterSlug, language, prompt } = req.validatedBody;
    const apiKey = process.env.GEMINI_API_KEY;
    const model = process.env.GEMINI_MODEL || 'gemini-2.0-flash';

    if (!apiKey) {
      const reply =
        language === 'hi'
          ? `[स्थानीय नियम-आधारित शिक्षक — GEMINI_API_KEY कॉन्फ़िगर नहीं है]\nपरीक्षा: ${examId} | विषय: ${subjectSlug}\nसुझाव: इस प्रश्न ("${prompt.slice(0, 120)}") को समझने हेतु संबंधित अध्याय के नोट्स पढ़ें और 10 अभ्यास प्रश्न हल करें। लाइव Gemini उत्तर के लिए server/.env में GEMINI_API_KEY सेट करें।`
          : `[Local Rule-Based Teacher — GEMINI_API_KEY not configured]\nExam: ${examId} | Subject: ${subjectSlug}\nFor "${prompt.slice(0, 120)}": review the corresponding topic objectives inside ${examId} Syllabus and solve 10 timed MCQs. Set GEMINI_API_KEY in server/.env for live Gemini replies.`;
      return res.json({ reply, engine: 'rule_based_fallback', examId });
    }

    const systemInstruction =
      `You are an accurate, concise competitive exam teacher STRICTLY for ${examId} (${
        examId === 'BIHAR_DAROGA' ? 'BPSSC Bihar Police Sub-Inspector' : 'BPSC Integrated CCE'
      }). Never mix syllabus rules between BPSC and Bihar Daroga. Subject: ${subjectSlug}. ${
        chapterSlug ? `Chapter: ${chapterSlug}.` : ''
      } Respond clearly in ${language === 'hi' ? 'Hindi (Devanagari)' : 'English'}. Never fabricate official PYQ claims.`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const upstream = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
      }),
    });

    if (!upstream.ok) {
      return res.status(502).json({ error: 'Upstream AI teacher service temporarily unavailable.' });
    }
    const data = await upstream.json();
    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text || 'No response generated.';
    return res.json({ reply, engine: model, examId });
  } catch (err) {
    next(err);
  }
});

/* Public list of PUBLISHED lessons scoped by examId */
router.get('/lessons', async (req, res, next) => {
  try {
    const examId = req.query.examId === 'BPSC' ? 'BPSC' : req.query.examId === 'BIHAR_DAROGA' ? 'BIHAR_DAROGA' : null;
    const filter = { isPublished: true, status: 'published' };
    if (examId) filter.examId = examId;
    const lessons = await Lesson.find(filter).sort({ createdAt: -1 });
    res.json({ lessons });
  } catch (err) {
    next(err);
  }
});

/* Admin-only lesson creation (always starts awaiting_approval, never auto-published) */
router.post('/lessons', requireAuth, requireAdmin, validateBody(lessonCreateSchema), async (req, res, next) => {
  try {
    const created = await Lesson.create({
      ...req.validatedBody,
      status: 'awaiting_approval',
      isPublished: false,
    });
    res.status(201).json({ lesson: created });
  } catch (err) {
    next(err);
  }
});

/* Admin-only publish approval gate */
router.patch('/lessons/:id/approve', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const lesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'published',
          isPublished: true,
          approvedBy: req.user._id,
          approvedAt: new Date(),
        },
      },
      { new: true }
    );
    if (!lesson) return res.status(404).json({ error: 'Lesson not found.' });
    res.json({ lesson });
  } catch (err) {
    next(err);
  }
});

export default router;
