import { describe, expect, it } from 'vitest';
import {
  buildDailySeries,
  buildMonthlySeries,
  buildWeeklySeries,
  computeMockScore,
  computeOverallStats,
  formatClock,
  formatDuration,
  safePercent,
  toLocalDateKey,
  todayKey,
  yesterdayKey,
} from '@/utils/format';
import { SUBJECTS } from '@/data/syllabus';
import { QUESTION_BANK } from '@/data/questions';
import { BPSC_PYQ_PAPERS } from '@/data/pyqs';
import { generateMockQuestionIds } from '@/data/mockTemplates';
import { computeRecommendations } from '@/services/recommendationEngine';
import type { AttemptRecord } from '@/types';

describe('Score Calculation & Negative Marking', () => {
  it('calculates all-correct mock score accurately', () => {
    const res = computeMockScore({
      correct: 15,
      incorrect: 0,
      unattempted: 0,
      marksPerCorrect: 1,
      negativeMark: 1 / 3,
    });
    expect(res.totalMarks).toBe(15);
    expect(res.maxMarks).toBe(15);
    expect(res.negativeDeducted).toBe(0);
    expect(res.percentage).toBe(100);
    expect(res.accuracy).toBe(100);
  });

  it('calculates all-incorrect mock score with -1/3 negative marking', () => {
    const res = computeMockScore({
      correct: 0,
      incorrect: 15,
      unattempted: 0,
      marksPerCorrect: 1,
      negativeMark: 1 / 3,
    });
    expect(res.negativeDeducted).toBe(5);
    expect(res.totalMarks).toBe(-5);
    expect(res.accuracy).toBe(0);
  });

  it('calculates mixed score with -0.25 (68th BPSC) marking', () => {
    const res = computeMockScore({
      correct: 10,
      incorrect: 4,
      unattempted: 6,
      marksPerCorrect: 1,
      negativeMark: 0.25,
    });
    expect(res.totalQuestions).toBe(20);
    expect(res.attempted).toBe(14);
    expect(res.negativeDeducted).toBe(1);
    expect(res.totalMarks).toBe(9);
    expect(res.percentage).toBe(45);
    expect(res.accuracy).toBe(71);
  });

  it('handles zero-question and zero-attempt cases without NaN', () => {
    const zeroQ = computeMockScore({
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      marksPerCorrect: 1,
      negativeMark: 1 / 3,
    });
    expect(zeroQ.percentage).toBe(0);
    expect(zeroQ.accuracy).toBe(0);
    expect(Number.isNaN(zeroQ.totalMarks)).toBe(false);
    expect(safePercent(5, 0)).toBe(0);
    expect(computeOverallStats([])).toEqual({ total: 0, correct: 0, incorrect: 0, accuracy: 0 });
  });
});

describe('Date Keys, Time Formatting & Chart Series', () => {
  it('generates valid YYYY-MM-DD local date keys and distinct yesterday key', () => {
    expect(todayKey()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(yesterdayKey()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(todayKey()).not.toBe(yesterdayKey());
    expect(toLocalDateKey('invalid-date')).toBe('');
  });

  it('formats clocks and durations safely', () => {
    expect(formatClock(125)).toBe('02:05');
    expect(formatClock(-10)).toBe('00:00');
    expect(formatDuration(3665, 'en')).toBe('1h 1m');
  });

  it('builds daily, weekly, and monthly series safely when empty', () => {
    expect(buildDailySeries([], 7)).toHaveLength(7);
    expect(buildWeeklySeries([])).toHaveLength(6);
    expect(buildMonthlySeries([], 6)).toHaveLength(6);
  });
});

describe('Syllabus & Question Bank Integrity', () => {
  it('contains all 12 BPSC subjects with complete hierarchy', () => {
    expect(SUBJECTS).toHaveLength(12);
    const topicIds = new Set<string>();
    for (const s of SUBJECTS) {
      expect(s.sections.length).toBeGreaterThan(0);
      for (const sec of s.sections) {
        expect(sec.chapters.length).toBeGreaterThan(0);
        for (const ch of sec.chapters) {
          expect(ch.topics.length).toBeGreaterThan(0);
          for (const t of ch.topics) {
            expect(topicIds.has(t.id)).toBe(false);
            topicIds.add(t.id);
          }
        }
      }
    }
    expect(topicIds.size).toBe(411);
  });

  it('has >= 20 bilingual questions per subject, 100% topic coverage, zero duplicates, and zero fabricated PYQs', () => {
    expect(QUESTION_BANK.length).toBe(601);
    const ids = new Set<string>();
    const counts = new Map<string, number>();
    const topicCounts = new Map<string, number>();

    for (const q of QUESTION_BANK) {
      expect(ids.has(q.id)).toBe(false);
      ids.add(q.id);
      counts.set(q.subjectId, (counts.get(q.subjectId) ?? 0) + 1);
      topicCounts.set(q.topicId, (topicCounts.get(q.topicId) ?? 0) + 1);
      expect(q.category).not.toBe('verified_pyq');
      expect(['A', 'B', 'C', 'D']).toContain(q.correctOption);
      expect(q.questionText.en.length).toBeGreaterThan(0);
      expect(q.questionText.hi.length).toBeGreaterThan(0);
      expect(q.explanation.en.length).toBeGreaterThan(0);
      expect(q.explanation.hi.length).toBeGreaterThan(0);
    }

    for (const s of SUBJECTS) {
      expect(counts.get(s.id) ?? 0).toBeGreaterThanOrEqual(20);
      for (const sec of s.sections) {
        for (const ch of sec.chapters) {
          for (const t of ch.topics) {
            expect(topicCounts.get(t.id) ?? 0).toBeGreaterThanOrEqual(1);
          }
        }
      }
    }
  });

  it('includes Prehistoric Period Beginner, Intermediate, and Advanced questions', () => {
    const pre = QUESTION_BANK.filter((q) => q.chapterId === 'prehistoric-period');
    expect(pre.some((q) => q.difficulty === 'beginner')).toBe(true);
    expect(pre.some((q) => q.difficulty === 'intermediate')).toBe(true);
    expect(pre.some((q) => q.difficulty === 'advanced')).toBe(true);
  });

  it('exposes verified metadata for 68th–71st BPSC papers', () => {
    const ids = BPSC_PYQ_PAPERS.map((p) => p.id);
    expect(ids).toContain('bpsc-68-prelims');
    expect(ids).toContain('bpsc-69-prelims');
    expect(ids).toContain('bpsc-70-prelims');
    expect(ids).toContain('bpsc-71-prelims');
  });
});

describe('Mock Test Generation', () => {
  it('generates unique question IDs without duplicates for all mock modes', () => {
    for (const mode of ['mini', 'full', 'advanced'] as const) {
      const ids = generateMockQuestionIds(mode, 15, undefined, 42);
      expect(ids).toHaveLength(15);
      expect(new Set(ids).size).toBe(15);
    }
    const subIds = generateMockQuestionIds('subject', 20, 'indian-polity', 99);
    expect(subIds).toHaveLength(20);
    expect(new Set(subIds).size).toBe(20);
  });
});

describe('AI Rule-Based Recommendation Engine', () => {
  it('identifies weak subjects and untouched subjects accurately from real attempts', () => {
    const now = new Date().toISOString();
    const attempts: AttemptRecord[] = [
      // Indian History: 100% (strong)
      {
        id: '1', questionId: 'HIS-ANC-001', subjectId: 'indian-history', sectionId: 'ancient-history',
        chapterId: 'indus-valley-civilization', topicId: 'town-planning', difficulty: 'beginner',
        selectedOption: 'B', correctOption: 'B', isCorrect: true, timeSpentSec: 30, mode: 'instant', attemptedAt: now,
      },
      // Bihar History: 0% (weak)
      {
        id: '2', questionId: 'BHIS-001', subjectId: 'bihar-history', sectionId: 'bihar-ancient',
        chapterId: 'ancient-bihar-polities', topicId: 'ancient-magadha', difficulty: 'beginner',
        selectedOption: 'A', correctOption: 'B', isCorrect: false, timeSpentSec: 45, mode: 'instant', attemptedAt: now,
      },
    ];

    const report = computeRecommendations({
      attempts,
      mockResults: [],
      bookmarkedIds: ['POL-003'],
    });

    expect(report.weakSubjects.map((s) => s.subjectId)).toContain('bihar-history');
    expect(report.strongSubjects.map((s) => s.subjectId)).toContain('indian-history');
    expect(report.untouchedSubjects.length).toBe(10);
    expect(report.recommendedRevisionIds).toContain('BHIS-001');
    expect(report.recommendedRevisionIds).toContain('POL-003');
    expect(report.recommendedQuestionIds.length).toBeGreaterThanOrEqual(10);
  });

  it('handles empty user state cleanly', () => {
    const report = computeRecommendations({ attempts: [], mockResults: [], bookmarkedIds: [] });
    expect(report.weakSubjects).toHaveLength(0);
    expect(report.untouchedSubjects).toHaveLength(12);
    expect(report.recommendedQuestionIds.length).toBeGreaterThan(0);
  });
});
