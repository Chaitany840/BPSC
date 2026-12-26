import { Router } from 'express';
import Subject from '../models/Subject.js';
import Section from '../models/Section.js';
import Chapter from '../models/Chapter.js';
import Topic from '../models/Topic.js';

const router = Router();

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
    const filter = req.query.subjectSlug ? { subjectSlug: req.query.subjectSlug } : {};
    const sections = await Section.find(filter).sort({ order: 1 });
    res.json({ sections });
  } catch (err) {
    next(err);
  }
});

router.get('/chapters', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.subjectSlug) filter.subjectSlug = req.query.subjectSlug;
    if (req.query.sectionSlug) filter.sectionSlug = req.query.sectionSlug;
    const chapters = await Chapter.find(filter).sort({ order: 1 });
    res.json({ chapters });
  } catch (err) {
    next(err);
  }
});

router.get('/topics', async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.subjectSlug) filter.subjectSlug = req.query.subjectSlug;
    if (req.query.sectionSlug) filter.sectionSlug = req.query.sectionSlug;
    if (req.query.chapterSlug) filter.chapterSlug = req.query.chapterSlug;
    const topics = await Topic.find(filter).sort({ order: 1 });
    res.json({ topics });
  } catch (err) {
    next(err);
  }
});

export default router;
