import { AttemptRecord, Difficulty, Language, OptionKey, PracticeSession } from '@/types';

export const formatDuration = (totalSeconds: number, lang: Language = 'en'): string => {
  const s = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) {
    return lang === 'hi' ? `${hrs} घं ${mins} मि` : `${hrs}h ${mins}m`;
  }
  if (mins > 0) {
    return lang === 'hi' ? `${mins} मि ${secs} से` : `${mins}m ${secs}s`;
  }
  return lang === 'hi' ? `${secs} से` : `${secs}s`;
};

export const formatClock = (seconds: number): string => {
  const s = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
};

/** Converts a Date or ISO timestamp into a local YYYY-MM-DD key (avoids UTC midnight drift in IST). */
export const toLocalDateKey = (input: Date | string): string => {
  const d = typeof input === 'string' ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const todayKey = (): string => toLocalDateKey(new Date());

export const yesterdayKey = (): string => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return toLocalDateKey(d);
};

export const safePercent = (numerator: number, denominator: number, decimals = 0): number => {
  if (!Number.isFinite(numerator) || !Number.isFinite(denominator) || denominator <= 0) {
    return 0;
  }
  const factor = 10 ** decimals;
  return Math.round((numerator / denominator) * 100 * factor) / factor;
};

export const relativeDateLabel = (iso: string, lang: Language): string => {
  const now = Date.now();
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';
  const diffMin = Math.floor((now - then) / 60000);
  if (diffMin < 1) return lang === 'hi' ? 'अभी-अभी' : 'Just now';
  if (diffMin < 60) return lang === 'hi' ? `${diffMin} मि पहले` : `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return lang === 'hi' ? `${diffHr} घं पहले` : `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay === 1) return lang === 'hi' ? 'कल' : 'Yesterday';
  if (diffDay < 7) return lang === 'hi' ? `${diffDay} दिन पहले` : `${diffDay}d ago`;
  return new Date(iso).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric',
    month: 'short',
  });
};

export const difficultyLabel = (d: Difficulty | 'all', lang: Language): string => {
  const map: Record<Difficulty | 'all', { en: string; hi: string }> = {
    all: { en: 'All Levels', hi: 'सभी स्तर' },
    beginner: { en: 'Beginner', hi: 'प्रारंभिक' },
    intermediate: { en: 'Intermediate', hi: 'मध्यम' },
    advanced: { en: 'Advanced', hi: 'उन्नत' },
  };
  return map[d][lang];
};

export const difficultyBadgeClass = (d: Difficulty): string => {
  switch (d) {
    case 'beginner':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70';
    case 'intermediate':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70';
    case 'advanced':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/70';
  }
};

export const computeOverallStats = (attempts: AttemptRecord[]) => {
  const total = attempts.length;
  const correct = attempts.filter((a) => a.isCorrect).length;
  const incorrect = total - correct;
  const accuracy = safePercent(correct, total, 0);
  return { total, correct, incorrect, accuracy };
};

export const computeMockScore = (params: {
  correct: number;
  incorrect: number;
  unattempted: number;
  marksPerCorrect: number;
  negativeMark: number;
}) => {
  const totalQuestions = params.correct + params.incorrect + params.unattempted;
  const attempted = params.correct + params.incorrect;
  const maxMarks = roundScore(totalQuestions * params.marksPerCorrect);
  const negativeDeducted = roundScore(params.incorrect * Math.max(0, params.negativeMark));
  const totalMarks = roundScore(params.correct * params.marksPerCorrect - negativeDeducted);
  const percentage = maxMarks > 0 ? safePercent(totalMarks, maxMarks, 1) : 0;
  const accuracy = safePercent(params.correct, attempted, 0);
  return {
    totalQuestions,
    attempted,
    maxMarks,
    negativeDeducted,
    totalMarks,
    percentage,
    accuracy,
  };
};

export const buildDailySeries = (attempts: AttemptRecord[], days: number) => {
  const result: {
    date: string;
    label: string;
    attempted: number;
    correct: number;
    accuracy: number;
    minutes: number;
  }[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toLocalDateKey(d);
    const label = d.toLocaleDateString('en-IN', {
      weekday: days <= 7 ? 'short' : undefined,
      day: days > 7 ? 'numeric' : undefined,
      month: days > 7 ? 'short' : undefined,
    });
    const dayAttempts = attempts.filter((a) => toLocalDateKey(a.attemptedAt) === key);
    const attempted = dayAttempts.length;
    const correct = dayAttempts.filter((a) => a.isCorrect).length;
    const seconds = dayAttempts.reduce((acc, a) => acc + (a.timeSpentSec || 0), 0);
    result.push({
      date: key,
      label,
      attempted,
      correct,
      accuracy: safePercent(correct, attempted, 0),
      minutes: Math.round(seconds / 60),
    });
  }
  return result;
};

export const buildWeeklySeries = (attempts: AttemptRecord[]) => {
  const weeks: {
    date: string;
    label: string;
    attempted: number;
    correct: number;
    accuracy: number;
    minutes: number;
  }[] = [];

  for (let w = 5; w >= 0; w--) {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    end.setDate(end.getDate() - w * 7);
    const start = new Date(end);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - 6);

    const bucket = attempts.filter((a) => {
      const ts = new Date(a.attemptedAt).getTime();
      return !Number.isNaN(ts) && ts >= start.getTime() && ts <= end.getTime();
    });
    const attempted = bucket.length;
    const correct = bucket.filter((a) => a.isCorrect).length;
    const seconds = bucket.reduce((acc, a) => acc + (a.timeSpentSec || 0), 0);
    weeks.push({
      date: toLocalDateKey(start),
      label: w === 0 ? 'This Wk' : `Wk -${w}`,
      attempted,
      correct,
      accuracy: safePercent(correct, attempted, 0),
      minutes: Math.round(seconds / 60),
    });
  }
  return weeks;
};

export const buildMonthlySeries = (attempts: AttemptRecord[], months = 6) => {
  const result: {
    date: string;
    label: string;
    attempted: number;
    correct: number;
    accuracy: number;
    minutes: number;
  }[] = [];

  for (let m = months - 1; m >= 0; m--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - m);
    const key = toLocalDateKey(d).slice(0, 7);
    const label = d.toLocaleDateString('en-IN', { month: 'short' });
    const bucket = attempts.filter((a) => toLocalDateKey(a.attemptedAt).slice(0, 7) === key);
    const attempted = bucket.length;
    const correct = bucket.filter((a) => a.isCorrect).length;
    const seconds = bucket.reduce((acc, a) => acc + (a.timeSpentSec || 0), 0);
    result.push({
      date: key,
      label,
      attempted,
      correct,
      accuracy: safePercent(correct, attempted, 0),
      minutes: Math.round(seconds / 60),
    });
  }
  return result;
};

export const createAttemptId = () =>
  `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const createSessionId = () =>
  `ses_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

export const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export const getAverageSessionAccuracy = (sessions: PracticeSession[]) => {
  if (!sessions.length) return 0;
  return Math.round(sessions.reduce((acc, s) => acc + s.accuracy, 0) / sessions.length);
};

export const roundScore = (n: number): number => Math.round(n * 100) / 100;

export const computeNegativeLabel = (neg: number): string => {
  if (neg <= 0) return 'None';
  if (Math.abs(neg - 1 / 3) < 0.02) return '-1/3 (0.33)';
  if (Math.abs(neg - 0.25) < 0.01) return '-1/4 (0.25)';
  return `-${neg.toFixed(2)}`;
};
