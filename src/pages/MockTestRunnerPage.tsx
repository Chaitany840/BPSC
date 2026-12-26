import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Eraser,
  Flag,
  Languages,
  Send,
} from 'lucide-react';
import { generateMockQuestionIds } from '@/data/mockTemplates';
import { getQuestionById } from '@/data/questions';
import { useApp } from '@/context/AppContext';
import {
  MockSubjectBreakdown,
  MockTestType,
  MockTopicBreakdown,
  OptionKey,
  Question,
} from '@/types';
import {
  computeMockScore,
  computeNegativeLabel,
  formatClock,
  OPTION_KEYS,
  roundScore,
  safePercent,
  todayKey,
} from '@/utils/format';
import { DifficultyBadge, QuestionTypeBadge } from '@/components/Badge';

interface MockDraftState {
  questionIds: string[];
  responses: Record<string, OptionKey>;
  markedIds: Record<string, boolean>;
  visitedIds: Record<string, boolean>;
  currentIndex: number;
  endTimeMs: number;
}

export const MockTestRunnerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const {
    prefs,
    saveMockResult,
    recordAttempt,
    recordDailyChallenge,
    toggleBilingualQuestion,
  } = useApp();
  const lang = prefs.language;

  const type = (searchParams.get('type') ?? 'mini') as MockTestType;
  const title = searchParams.get('title') ?? 'BPSC Mock Test';
  const subjectParam = searchParams.get('subject') ?? undefined;
  const countParam = Math.max(1, Number(searchParams.get('count') ?? 15));
  const durationMin = Math.max(1, Number(searchParams.get('duration') ?? 15));
  const negativeMark = Math.max(0, Number(searchParams.get('negative') ?? 1 / 3));
  const explicitIds = searchParams.get('ids');
  const totalLimitSec = durationMin * 60;

  const draftKey = `bpsc_mock_draft_${location.search}`;

  // Restore draft on page refresh so answers & countdown timer survive reloads!
  const initialDraft = useMemo<MockDraftState>(() => {
    try {
      const raw = sessionStorage.getItem(draftKey);
      if (raw) {
        const parsed = JSON.parse(raw) as MockDraftState;
        if (
          Array.isArray(parsed.questionIds) &&
          parsed.questionIds.length > 0 &&
          typeof parsed.endTimeMs === 'number'
        ) {
          return parsed;
        }
      }
    } catch {
      // ignore corrupted session draft
    }
    const ids = explicitIds
      ? explicitIds.split(',').filter(Boolean)
      : generateMockQuestionIds(type, countParam, subjectParam, Date.now());
    return {
      questionIds: ids,
      responses: {},
      markedIds: {},
      visitedIds: ids[0] ? { [ids[0]]: true } : {},
      currentIndex: 0,
      endTimeMs: Date.now() + totalLimitSec * 1000,
    };
  }, [draftKey, explicitIds, type, countParam, subjectParam, totalLimitSec]);

  const questions: Question[] = useMemo(
    () =>
      initialDraft.questionIds
        .map((id) => getQuestionById(id))
        .filter((q): q is Question => Boolean(q)),
    [initialDraft.questionIds]
  );

  const [remainingSec, setRemainingSec] = useState(() =>
    Math.max(0, Math.round((initialDraft.endTimeMs - Date.now()) / 1000))
  );
  const [currentIndex, setCurrentIndex] = useState(initialDraft.currentIndex);
  const [responses, setResponses] = useState<Record<string, OptionKey>>(initialDraft.responses);
  const [markedIds, setMarkedIds] = useState<Record<string, boolean>>(initialDraft.markedIds);
  const [visitedIds, setVisitedIds] = useState<Record<string, boolean>>(initialDraft.visitedIds);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submittedRef = useRef(false);

  // Persist draft to sessionStorage on every interaction
  useEffect(() => {
    if (submittedRef.current || questions.length === 0) return;
    try {
      const draft: MockDraftState = {
        questionIds: initialDraft.questionIds,
        responses,
        markedIds,
        visitedIds,
        currentIndex,
        endTimeMs: initialDraft.endTimeMs,
      };
      sessionStorage.setItem(draftKey, JSON.stringify(draft));
    } catch {
      // ignore quota errors
    }
  }, [
    draftKey,
    initialDraft.questionIds,
    initialDraft.endTimeMs,
    responses,
    markedIds,
    visitedIds,
    currentIndex,
    questions.length,
  ]);

  const finalizeAndSubmit = useCallback(
    (autoSubmitted: boolean) => {
      if (submittedRef.current || questions.length === 0) return;
      submittedRef.current = true;
      setIsSubmitting(true);

      try {
        sessionStorage.removeItem(draftKey);
      } catch {
        // ignore
      }

      const timeTakenSec = Math.max(1, Math.min(totalLimitSec, totalLimitSec - remainingSec));
      const subMap = new Map<string, MockSubjectBreakdown>();
      const topMap = new Map<string, MockTopicBreakdown>();
      let correct = 0;
      let incorrect = 0;
      let unattempted = 0;

      questions.forEach((q) => {
        const ans = responses[q.id];
        const sb = subMap.get(q.subjectId) ?? {
          subjectId: q.subjectId,
          total: 0,
          attempted: 0,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
          marks: 0,
          maxMarks: 0,
          accuracy: 0,
        };
        sb.total += 1;
        sb.maxMarks += 1;

        const tb = topMap.get(q.topicId) ?? {
          topicId: q.topicId,
          subjectId: q.subjectId,
          total: 0,
          correct: 0,
          incorrect: 0,
          unattempted: 0,
          accuracy: 0,
        };
        tb.total += 1;

        if (!ans) {
          unattempted += 1;
          sb.unattempted += 1;
          tb.unattempted += 1;
        } else if (ans === q.correctOption) {
          correct += 1;
          sb.attempted += 1;
          sb.correct += 1;
          sb.marks += 1;
          tb.correct += 1;
          recordAttempt(q, ans, Math.max(5, Math.round(timeTakenSec / questions.length)), 'exam');
        } else {
          incorrect += 1;
          sb.attempted += 1;
          sb.incorrect += 1;
          sb.marks -= negativeMark;
          tb.incorrect += 1;
          recordAttempt(q, ans, Math.max(5, Math.round(timeTakenSec / questions.length)), 'exam');
        }

        subMap.set(q.subjectId, sb);
        topMap.set(q.topicId, tb);
      });

      const score = computeMockScore({
        correct,
        incorrect,
        unattempted,
        marksPerCorrect: 1,
        negativeMark,
      });

      const saved = saveMockResult({
        configId: `${type}_${Date.now()}`,
        type,
        title,
        subjectId: subjectParam,
        totalQuestions: score.totalQuestions,
        attempted: score.attempted,
        correct,
        incorrect,
        unattempted,
        marksPerCorrect: 1,
        negativeMark,
        negativeDeducted: score.negativeDeducted,
        totalMarks: score.totalMarks,
        maxMarks: score.maxMarks,
        percentage: score.percentage,
        accuracy: score.accuracy,
        durationLimitSec: totalLimitSec,
        timeTakenSec,
        autoSubmitted,
        questionIds: questions.map((q) => q.id),
        responses,
        subjectBreakdown: Array.from(subMap.values()).map((s) => ({
          ...s,
          marks: roundScore(s.marks),
          accuracy: safePercent(s.correct, s.attempted, 0),
        })),
        topicBreakdown: Array.from(topMap.values()).map((t) => ({
          ...t,
          accuracy: safePercent(t.correct, t.correct + t.incorrect, 0),
        })),
      });

      if (title.startsWith('Daily Challenge')) {
        recordDailyChallenge({
          date: todayKey(),
          correct,
          total: questions.length,
          accuracy: score.accuracy,
          durationSec: timeTakenSec,
        });
      }

      navigate(`/mock-tests/result/${saved.id}`, { replace: true });
    },
    [
      questions,
      draftKey,
      totalLimitSec,
      remainingSec,
      responses,
      negativeMark,
      recordAttempt,
      recordDailyChallenge,
      saveMockResult,
      type,
      title,
      subjectParam,
      navigate,
    ]
  );

  // Wall-clock accurate countdown tick (pure state update; never navigates inside updater!)
  useEffect(() => {
    if (questions.length === 0 || isSubmitting) return;
    const timer = window.setInterval(() => {
      const next = Math.max(0, Math.round((initialDraft.endTimeMs - Date.now()) / 1000));
      setRemainingSec(next);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [questions.length, isSubmitting, initialDraft.endTimeMs]);

  // Dedicated auto-submit effect when timer hits 0 (safe under React StrictMode)
  useEffect(() => {
    if (remainingSec === 0 && questions.length > 0 && !submittedRef.current) {
      finalizeAndSubmit(true);
    }
  }, [remainingSec, questions.length, finalizeAndSubmit]);

  const currentQ = questions[currentIndex];
  const goTo = (idx: number) => {
    const q = questions[idx];
    if (!q) return;
    setCurrentIndex(idx);
    setVisitedIds((prev) => ({ ...prev, [q.id]: true }));
  };

  if (!currentQ) {
    return (
      <div className="pz-card mx-auto max-w-md p-10 text-center">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          No questions available for this mock configuration.
        </p>
      </div>
    );
  }

  const selectedOpt = responses[currentQ.id];
  const isMarked = Boolean(markedIds[currentQ.id]);
  const answeredCount = Object.keys(responses).length;
  const markedCount = Object.values(markedIds).filter(Boolean).length;
  const isLowTime = remainingSec <= 300;

  return (
    <div className="space-y-4">
      {/* Exam Top Bar */}
      <div className="pz-card sticky top-16 z-20 flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div className="min-w-0">
          <h1 className="truncate text-sm font-extrabold text-[#0F2547] dark:text-white sm:text-base">
            {title}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <span>
              {lang === 'hi' ? 'सही: +1' : 'Correct: +1'} •{' '}
              {lang === 'hi' ? 'गलत:' : 'Wrong:'} {computeNegativeLabel(negativeMark)}
            </span>
            <span>•</span>
            <span>
              {answeredCount}/{questions.length} {lang === 'hi' ? 'उत्तरित' : 'answered'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleBilingualQuestion}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold ${
              prefs.showBilingualQuestion
                ? 'border-[#1E3A6E] bg-[#EBF2FA] text-[#0F2547] dark:border-[#E86C1A] dark:bg-[#E86C1A]/20 dark:text-[#F28838]'
                : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <Languages className="h-3.5 w-3.5" />
            EN/HI
          </button>

          <div
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-mono text-sm font-extrabold ${
              isLowTime
                ? 'animate-pulse border-rose-400 bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                : 'border-slate-200 bg-slate-50 text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-blue-200'
            }`}
          >
            <Clock className="h-4 w-4" />
            {formatClock(remainingSec)}
          </div>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
          >
            <Send className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'सबमिट करें' : 'Submit Test'}
          </button>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="pz-card p-5 sm:p-6 lg:col-span-8 xl:col-span-9">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-lg bg-[#0F2547] px-2.5 py-1 text-xs font-extrabold text-white dark:bg-[#E86C1A]">
                Q{currentIndex + 1} / {questions.length}
              </span>
              <DifficultyBadge difficulty={currentQ.difficulty} lang={lang} />
              <QuestionTypeBadge type={currentQ.questionType} lang={lang} />
            </div>
            <span className="text-[11px] font-medium text-slate-400">{currentQ.id}</span>
          </div>

          <div className="mb-5 space-y-2.5">
            <p className={`whitespace-pre-line text-base font-semibold leading-relaxed text-[#0B1B33] dark:text-slate-100 sm:text-[17px] ${lang === 'hi' ? 'font-hi' : ''}`}>
              {currentQ.questionText[lang]}
            </p>
            {prefs.showBilingualQuestion && (
              <p className={`whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 ${lang === 'en' ? 'font-hi' : ''}`}>
                {currentQ.questionText[lang === 'en' ? 'hi' : 'en']}
              </p>
            )}
          </div>

          <div className="space-y-3">
            {OPTION_KEYS.map((key) => {
              const chosen = selectedOpt === key;
              return (
                <button
                  key={key}
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setResponses((prev) => ({ ...prev, [currentQ.id]: key }))}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                    chosen
                      ? 'border-[#0F2547] bg-[#EBF2FA] text-[#0F2547] ring-2 ring-[#0F2547]/20 dark:border-[#E86C1A] dark:bg-[#E86C1A]/15 dark:text-white'
                      : 'border-slate-200 bg-white text-[#0B1B33] hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                      chosen
                        ? 'bg-[#0F2547] text-white dark:bg-[#E86C1A]'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {key}
                  </span>
                  <div className="flex-1">
                    <div className={`text-sm font-medium sm:text-[15px] ${lang === 'hi' ? 'font-hi' : ''}`}>
                      {currentQ.options[key][lang]}
                    </div>
                    {prefs.showBilingualQuestion && (
                      <div className={`mt-0.5 text-xs opacity-75 ${lang === 'en' ? 'font-hi' : ''}`}>
                        {currentQ.options[key][lang === 'en' ? 'hi' : 'en']}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setMarkedIds((p) => ({ ...p, [currentQ.id]: !p[currentQ.id] }))}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold ${
                  isMarked
                    ? 'border-purple-400 bg-purple-50 text-purple-800 dark:border-purple-600 dark:bg-purple-950/60 dark:text-purple-200'
                    : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                <Flag className="h-3.5 w-3.5" />
                {isMarked ? (lang === 'hi' ? 'चिह्नित' : 'Marked') : lang === 'hi' ? 'समीक्षा हेतु' : 'Mark for Review'}
              </button>
              <button
                type="button"
                disabled={!selectedOpt}
                onClick={() =>
                  setResponses((prev) => {
                    const next = { ...prev };
                    delete next[currentQ.id];
                    return next;
                  })
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300"
              >
                <Eraser className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'उत्तर हटाएँ' : 'Clear'}
              </button>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => goTo(currentIndex - 1)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-[#0F2547] disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'पिछला' : 'Previous'}
              </button>
              {currentIndex < questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => goTo(currentIndex + 1)}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0F2547] px-5 py-2 text-xs font-bold text-white hover:bg-[#1E3A6E] dark:bg-[#E86C1A]"
                >
                  {lang === 'hi' ? 'सहेजें व अगला' : 'Save & Next'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => setConfirmOpen(true)}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'सबमिट' : 'Submit'}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 5-state Exam Palette */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="pz-card sticky top-36 p-4 sm:p-5">
            <h2 className="text-sm font-bold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? 'प्रश्न पैलेट' : 'Exam Palette'}
            </h2>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const ans = Boolean(responses[q.id]);
                const mark = Boolean(markedIds[q.id]);
                const vis = Boolean(visitedIds[q.id]);
                const cur = idx === currentIndex;

                let cls = 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400';
                if (ans && mark) {
                  cls = 'bg-purple-600 text-white border-purple-700 ring-inset';
                } else if (mark) {
                  cls = 'bg-amber-400 text-amber-950 border-amber-500';
                } else if (ans) {
                  cls = 'bg-emerald-500 text-white border-emerald-600';
                } else if (vis) {
                  cls = 'bg-rose-100 text-rose-700 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => goTo(idx)}
                    className={`flex h-9 items-center justify-center rounded-lg border text-xs font-bold ${cls} ${
                      cur ? 'ring-2 ring-[#E86C1A] ring-offset-2 dark:ring-offset-[#0D1E38]' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 space-y-1.5 border-t border-slate-100 pt-3 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <Row color="bg-emerald-500" text={lang === 'hi' ? `उत्तरित (${answeredCount})` : `Answered (${answeredCount})`} />
              <Row color="bg-rose-200 border border-rose-300" text={lang === 'hi' ? 'देखा गया / अनुत्तरित' : 'Visited & Unanswered'} />
              <Row color="bg-amber-400" text={lang === 'hi' ? `समीक्षा हेतु (${markedCount})` : `Marked for Review (${markedCount})`} />
              <Row color="bg-purple-600" text={lang === 'hi' ? 'उत्तरित व चिह्नित' : 'Answered & Marked'} />
              <Row color="bg-slate-200 dark:bg-slate-700" text={lang === 'hi' ? 'अभी नहीं देखा' : 'Not Visited'} />
            </div>
          </div>
        </aside>
      </div>

      {/* Submit Confirmation Modal */}
      {confirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071224]/65 p-4 backdrop-blur-sm">
          <div className="pz-card w-full max-w-md p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0F2547] dark:text-white">
                  {lang === 'hi' ? 'क्या आप टेस्ट सबमिट करना चाहते हैं?' : 'Submit Mock Test?'}
                </h3>
                <p className="text-xs text-slate-500">
                  {lang === 'hi'
                    ? `समय शेष: ${formatClock(remainingSec)}`
                    : `Time remaining: ${formatClock(remainingSec)}`}
                </p>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-3 text-center text-xs dark:bg-slate-900">
              <div>
                <div className="text-lg font-extrabold text-emerald-600">{answeredCount}</div>
                <div className="text-slate-500">{lang === 'hi' ? 'उत्तरित' : 'Answered'}</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-rose-600">
                  {questions.length - answeredCount}
                </div>
                <div className="text-slate-500">{lang === 'hi' ? 'अनुत्तरित' : 'Unanswered'}</div>
              </div>
              <div>
                <div className="text-lg font-extrabold text-amber-600">{markedCount}</div>
                <div className="text-slate-500">{lang === 'hi' ? 'चिह्नित' : 'Marked'}</div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setConfirmOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                {lang === 'hi' ? 'वापस जाएँ' : 'Keep Attempting'}
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => finalizeAndSubmit(false)}
                className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : lang === 'hi' ? 'हाँ, सबमिट करें' : 'Yes, Submit'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const Row: React.FC<{ color: string; text: string }> = ({ color, text }) => (
  <div className="flex items-center gap-2">
    <span className={`h-3 w-3 rounded ${color}`} />
    <span>{text}</span>
  </div>
);
