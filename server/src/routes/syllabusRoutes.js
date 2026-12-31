import { Router } from 'express';
import Subject from '../models/Subject.js';
import Section from '../models/Section.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';

const router = Router();

// Express 5 req.query is read-only; coerce to plain strings to prevent NoSQL operator injection
const asSafeString = (v) => (typeof v === 'string' ? v.trim().slice(0, 100) : '');

router.get('/subjects', async (_req, res, next) => {
  try {
    const subjects = await Subject.find().sort({ order: 1, 'title.en': 1 });
    res.json({ subjects });
  } catch (err) {
    next(err);
  }
});

router.get('/sections', async (req, res, next) => {
  try {
    const subjectSlug = asSafeString(req.query.subjectSlug);
    const filter = subjectSlug ? { subjectSlug } : {};
    const sections = await Section.find(filter).sort({ order: 1 });
    res.json({ sections });
  } catch (err) {
    next(err);
  }
});

router.get('/chapters', async (req, res, next) => {
  try {
    const filter = {};
    const subjectSlug = asSafeString(req.query.subjectSlug);
    const sectionSlug = asSafeString(req.query.sectionSlug);
    if (subjectSlug) filter.subjectSlug = subjectSlug;
    if (sectionSlug) filter.sectionSlug = sectionSlug;
    const chapters = await Chapter.find(filter).sort({ order: 1 });
    res.json({ chapters });
  } catch (err) {
    next(err);
  }
});

router.get('/topics', async (req, res, next) => {
  try {
    const filter = {};
    const subjectSlug = asSafeString(req.query.subjectSlug);
    const sectionSlug = asSafeString(req.query.sectionSlug);
    const chapterSlug = asSafeString(req.query.chapterSlug);
    if (subjectSlug) filter.subjectSlug = subjectSlug;
    if (sectionSlug) filter.sectionSlug = sectionSlug;
    if (chapterSlug) filter.chapterSlug = chapterSlug;
    const topics = await Topic.find(filter).sort({ order: 1 });
    res.json({ topics });
  } catch (err) {
    next(err);
  }
});

export default router;
