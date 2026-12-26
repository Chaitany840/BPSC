import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Eraser,
  Flag,
  Languages,
  Lightbulb,
  RotateCcw,
  Send,
  ShieldAlert,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import {
  filterByDifficulty,
  getQuestionById,
  getQuestionsByChapter,
  getQuestionsBySection,
  getQuestionsBySubject,
  getQuestionsByTopic,
  QUESTION_BANK,
} from '@/data/questions';
import {
  getChapterById,
  getSectionById,
  getSubjectById,
  getTopicById,
} from '@/data/syllabus';
import { Difficulty, OptionKey, PracticeMode, Question } from '@/types';
import {
  difficultyLabel,
  formatClock,
  formatDuration,
  OPTION_KEYS,
} from '@/utils/format';
import { CategoryBadge, DifficultyBadge, QuestionTypeBadge } from '@/components/Badge';
import { ReportQuestionModal } from '@/components/ReportQuestionModal';
import { BookmarkButton } from '@/components/BookmarkButton';

export const PracticeEnginePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { prefs, recordAttempt, recordSession, setLastPractice, setLanguage, toggleBilingualQuestion } =
    useApp();
  const lang = prefs.language;

  const subjectId = searchParams.get('subject') ?? '';
  const sectionId = searchParams.get('section') ?? '';
  const chapterId = searchParams.get('chapter') ?? '';
  const topicId = searchParams.get('topic') ?? '';
  const explicitIdsParam = searchParams.get('ids') ?? '';
  const customTitleParam = searchParams.get('title') ?? '';
  const limitParam = Number(searchParams.get('limit') ?? 0);
  const shuffleParam = searchParams.get('shuffle') === '1';
  const scope = (searchParams.get('scope') ?? (topicId ? 'topic' : sectionId ? 'section' : 'subject')) as
    | 'topic'
    | 'chapter'
    | 'section'
    | 'subject';
  const difficulty = (searchParams.get('difficulty') ?? 'all') as Difficulty | 'all';
  const initialMode = (searchParams.get('mode') === 'exam' ? 'exam' : 'instant') as PracticeMode;

  const [mode] = useState<PracticeMode>(initialMode);

  const subject = subjectId ? getSubjectById(subjectId) : undefined;
  const section = subject && sectionId ? getSectionById(subject, sectionId) : undefined;
  const chapter =
    subject && sectionId && chapterId
      ? getChapterById(subject, sectionId, chapterId)
      : undefined;
  const topic =
    subject && sectionId && chapterId && topicId
      ? getTopicById(subject, sectionId, chapterId, topicId)
      : undefined;

  const questions: Question[] = useMemo(() => {
    let pool: Question[] = [];
    if (explicitIdsParam) {
      const ids = Array.from(new Set(explicitIdsParam.split(',').filter(Boolean)));
      pool = ids.map((id) => getQuestionById(id)).filter((q): q is Question => Boolean(q));
    } else {
      let base: Question[] = [];
      if (scope === 'topic' && topicId) {
        base = getQuestionsByTopic(topicId);
      } else if (scope === 'chapter' && subjectId && sectionId && chapterId) {
        base = getQuestionsByChapter(subjectId, sectionId, chapterId);
      } else if (scope === 'section' && subjectId && sectionId) {
        base = getQuestionsBySection(subjectId, sectionId);
      } else if (subjectId) {
        base = getQuestionsBySubject(subjectId);
      } else {
        base = QUESTION_BANK;
      }
      if (base.length === 0 && subjectId) {
        base = getQuestionsBySubject(subjectId);
      }
      pool = filterByDifficulty(base, difficulty);
    }

    // Deduplicate strictly by question ID inside any practice session
    const seen = new Set<string>();
    const unique = pool.filter((q) => {
      if (seen.has(q.id)) return false;
      seen.add(q.id);
      return true;
    });

    // Optional deterministic-per-mount random shuffle (Fisher-Yates)
    const ordered = shuffleParam ? [...unique] : unique;
    if (shuffleParam) {
      for (let i = ordered.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
      }
    }

    if (limitParam > 0 && Number.isFinite(limitParam)) {
      return ordered.slice(0, limitParam);
    }
    return ordered;
  }, [explicitIdsParam, scope, subjectId, sectionId, chapterId, topicId, difficulty, limitParam, shuffleParam]);

  const sessionTitle = useMemo(() => {
    if (customTitleParam) return customTitleParam;
    if (topic && scope === 'topic') return `${subject?.shortTitle.en ?? ''} — ${topic.title.en}`;
    if (chapter && scope === 'chapter') return `${subject?.shortTitle.en ?? ''} — ${chapter.title.en}`;
    if (section && scope === 'section') return `${subject?.shortTitle.en ?? ''} — ${section.title.en}`;
    if (subject) return subject.title.en;
    return 'Mixed BPSC Practice';
  }, [customTitleParam, subject, section, chapter, topic, scope]);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, OptionKey>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});
  const [markedIds, setMarkedIds] = useState<Record<string, boolean>>({});
  const [sessionFinished, setSessionFinished] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const qStartTimeRef = useRef<number>(Date.now());
  const sessionLoggedRef = useRef(false);

  // Reset session state cleanly when query parameters change (prevents stale state across topic switches)
  const queryKey = searchParams.toString();
  useEffect(() => {
    setCurrentIndex(0);
    setResponses({});
    setSubmittedIds({});
    setMarkedIds({});
    setSessionFinished(false);
    setElapsedSec(0);
    sessionLoggedRef.current = false;
    qStartTimeRef.current = Date.now();
  }, [queryKey]);

  // Record last practiced pointer on mount
  useEffect(() => {
    if (!subject) return;
    setLastPractice({
      subjectId: subject.id,
      sectionId: section?.id,
      chapterId: chapter?.id,
      topicId: topic?.id,
      difficulty,
      mode,
      label: topic
        ? { en: `${topic.title.en} (${subject.shortTitle.en})`, hi: `${topic.title.hi} (${subject.shortTitle.hi})` }
        : section
        ? { en: `${section.title.en}`, hi: `${section.title.hi}` }
        : subject.title,
    });
  }, [subject, section, chapter, topic, difficulty, mode, setLastPractice]);

  // Timer tick while session is active
  useEffect(() => {
    if (sessionFinished || questions.length === 0) return;
    const id = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [sessionFinished, questions.length]);

  useEffect(() => {
    qStartTimeRef.current = Date.now();
  }, [currentIndex]);

  const currentQ = questions[currentIndex];
  const selectedOpt = currentQ ? responses[currentQ.id] : undefined;
  const isCurrentSubmitted = currentQ
    ? mode === 'instant'
      ? Boolean(submittedIds[currentQ.id])
      : sessionFinished
    : false;
  const isCurrentMarked = currentQ ? Boolean(markedIds[currentQ.id]) : false;

  const handleSelectOption = (opt: OptionKey) => {
    if (!currentQ || isCurrentSubmitted || sessionFinished) return;
    setResponses((prev) => ({ ...prev, [currentQ.id]: opt }));
  };

  const handleSubmitCurrentInstant = () => {
    if (!currentQ || !selectedOpt || submittedIds[currentQ.id]) return;
    const timeSpent = Math.max(1, Math.round((Date.now() - qStartTimeRef.current) / 1000));
    setSubmittedIds((prev) => ({ ...prev, [currentQ.id]: true }));
    recordAttempt(currentQ, selectedOpt, timeSpent, 'instant');
  };

  const handleClearResponse = () => {
    if (!currentQ || isCurrentSubmitted) return;
    setResponses((prev) => {
      const next = { ...prev };
      delete next[currentQ.id];
      return next;
    });
  };

  const handleToggleMark = () => {
    if (!currentQ) return;
    setMarkedIds((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
  };

  const handleFinishSession = () => {
    if (sessionLoggedRef.current) {
      setSessionFinished(true);
      return;
    }
    sessionLoggedRef.current = true;

    let attempted = 0;
    let correct = 0;

    questions.forEach((q) => {
      const ans = responses[q.id];
      if (ans) {
        attempted += 1;
        if (ans === q.correctOption) correct += 1;
        // In exam mode, record all answered questions upon final submission
        if (mode === 'exam' && !submittedIds[q.id]) {
          recordAttempt(q, ans, Math.max(5, Math.round(elapsedSec / Math.max(1, Object.keys(responses).length))), 'exam');
        }
      }
    });

    const incorrect = attempted - correct;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;

    recordSession({
      title: sessionTitle,
      subjectId: subject?.id ?? 'mixed',
      sectionId: section?.id,
      chapterId: chapter?.id,
      topicId: topic?.id,
      difficulty,
      mode,
      totalQuestions: questions.length,
      attempted,
      correct,
      incorrect,
      accuracy,
      durationSec: Math.max(1, elapsedSec),
    });

    setSessionFinished(true);
  };

  const handleRestart = () => {
    setResponses({});
    setSubmittedIds({});
    setMarkedIds({});
    setCurrentIndex(0);
    setElapsedSec(0);
    setSessionFinished(false);
    sessionLoggedRef.current = false;
    qStartTimeRef.current = Date.now();
  };

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (reportOpen || sessionFinished || !currentQ) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const key = e.key.toUpperCase();
      if (['A', 'B', 'C', 'D'].includes(key)) {
        handleSelectOption(key as OptionKey);
      } else if (['1', '2', '3', '4'].includes(key)) {
        handleSelectOption(OPTION_KEYS[Number(key) - 1]);
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (questions.length === 0) {
    return (
      <div className="pz-card mx-auto max-w-lg p-10 text-center">
        <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">
          {lang === 'hi' ? 'चयनित फ़िल्टर के लिए कोई प्रश्न नहीं मिला' : 'No Questions Found for Filter'}
        </h2>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'hi'
            ? 'कृपया "सभी स्तर" या व्यापक विषय दायरा चुनकर पुनः प्रयास करें।'
            : 'Try selecting All Levels or a broader chapter/subject scope.'}
        </p>
        <Link
          to={subject ? `/subjects/${subject.id}` : '/subjects'}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0F2547] px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'वापस जाएँ' : 'Go Back'}
        </Link>
      </div>
    );
  }

  // Summary calculation
  const stats = questions.reduce(
    (acc, q) => {
      const ans = responses[q.id];
      if (!ans) {
        acc.unattempted += 1;
      } else if (mode === 'instant' && !submittedIds[q.id] && !sessionFinished) {
        acc.pending += 1;
      } else if (ans === q.correctOption) {
        acc.correct += 1;
      } else {
        acc.incorrect += 1;
      }
      return acc;
    },
    { correct: 0, incorrect: 0, unattempted: 0, pending: 0 }
  );
  const totalAnswered = Object.keys(responses).length;
  const accuracy =
    stats.correct + stats.incorrect > 0
      ? Math.round((stats.correct / (stats.correct + stats.incorrect)) * 100)
      : 0;

  return (
    <div className="space-y-5">
      {/* Top Practice Header Bar */}
      <div className="pz-card flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to={subject ? `/subjects/${subject.id}` : '/subjects'}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            title="Exit practice"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-[#0F2547] dark:text-white sm:text-base">
              {sessionTitle}
            </h1>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-500 dark:text-slate-400">
              <span className="rounded bg-[#EBF2FA] px-1.5 py-0.5 font-bold uppercase text-[#1E3A6E] dark:bg-blue-950 dark:text-blue-300">
                {mode === 'instant'
                  ? lang === 'hi'
                    ? 'इंस्टेंट मोड'
                    : 'Instant Mode'
                  : lang === 'hi'
                  ? 'एग्जाम मोड'
                  : 'Exam Mode'}
              </span>
              <span>•</span>
              <span>{difficultyLabel(difficulty, lang)}</span>
              <span>•</span>
              <span>
                {currentIndex + 1}/{questions.length}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Bilingual Question Toggle */}
          <button
            type="button"
            onClick={toggleBilingualQuestion}
            className={`inline-flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
              prefs.showBilingualQuestion
                ? 'border-[#1E3A6E] bg-[#EBF2FA] text-[#0F2547] dark:border-[#E86C1A] dark:bg-[#E86C1A]/20 dark:text-[#F28838]'
                : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300'
            }`}
            title="Show English and Hindi simultaneously"
          >
            <Languages className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'द्विभाषी' : 'Both EN/HI'}
          </button>

          {/* Timer */}
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 font-mono text-xs font-bold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-blue-200">
            <Clock className="h-3.5 w-3.5 text-[#E86C1A]" />
            {formatClock(elapsedSec)}
          </div>

          {!sessionFinished && (
            <button
              type="button"
              onClick={handleFinishSession}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2547] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#1E3A6E] dark:bg-[#E86C1A] dark:hover:bg-[#D65B12]"
            >
              <Send className="h-3.5 w-3.5" />
              {mode === 'exam'
                ? lang === 'hi'
                  ? 'टेस्ट समाप्त करें'
                  : 'Finish Test'
                : lang === 'hi'
                ? 'सारांश देखें'
                : 'Finish Session'}
            </button>
          )}
        </div>
      </div>

      {/* Session Completed Summary Banner */}
      {sessionFinished && (
        <div className="pz-card overflow-hidden border-[#E86C1A]/30">
          <div className="bg-gradient-to-r from-[#0F2547] to-[#1E3A6E] px-6 py-5 text-white">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E86C1A]">
                  <Trophy className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-extrabold">
                    {lang === 'hi' ? 'अभ्यास सत्र पूर्ण!' : 'Practice Session Complete!'}
                  </h2>
                  <p className="text-xs text-blue-200">
                    {lang === 'hi'
                      ? 'नीचे प्रत्येक प्रश्न की विस्तृत व्याख्या की समीक्षा करें।'
                      : 'Review every question and detailed explanation below using the palette.'}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold text-white hover:bg-white/25"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'पुनः अभ्यास करें' : 'Retry Session'}
                </button>
                <Link
                  to={subject ? `/subjects/${subject.id}` : '/subjects'}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E86C1A] px-4 py-2 text-xs font-bold text-white hover:bg-[#D65B12]"
                >
                  {lang === 'hi' ? 'अगला विषय' : 'Choose Another Topic'}
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-slate-100 dark:divide-slate-800 sm:grid-cols-5">
            <SummaryStat label={lang === 'hi' ? 'कुल प्रश्न' : 'Total'} value={String(questions.length)} color="text-[#0F2547] dark:text-white" />
            <SummaryStat label={lang === 'hi' ? 'सही' : 'Correct'} value={String(stats.correct)} color="text-emerald-600 dark:text-emerald-400" />
            <SummaryStat label={lang === 'hi' ? 'गलत' : 'Incorrect'} value={String(stats.incorrect)} color="text-rose-600 dark:text-rose-400" />
            <SummaryStat label={lang === 'hi' ? 'सटीकता' : 'Accuracy'} value={`${accuracy}%`} color="text-[#E86C1A]" />
            <SummaryStat label={lang === 'hi' ? 'समय' : 'Time Taken'} value={formatDuration(elapsedSec, lang)} color="text-blue-600 dark:text-blue-400" />
          </div>
        </div>
      )}

      {/* Progress Bar */}
      <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#1E3A6E] to-[#E86C1A] transition-all duration-300"
          style={{ width: `${Math.round(((currentIndex + 1) / questions.length) * 100)}%` }}
        />
      </div>

      {/* Main Split Grid: Question Card + Navigation Palette */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Question Area */}
        <div className="space-y-4 lg:col-span-8 xl:col-span-9">
          <div className="pz-card p-5 sm:p-6">
            {/* Meta row */}
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-[#0F2547] px-2.5 py-1 text-xs font-extrabold text-white dark:bg-[#E86C1A]">
                  Q{currentIndex + 1}
                </span>
                <DifficultyBadge difficulty={currentQ.difficulty} lang={lang} />
                <QuestionTypeBadge type={currentQ.questionType} lang={lang} />
                <CategoryBadge category={currentQ.category} lang={lang} />
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden text-[11px] font-medium text-slate-400 sm:inline">{currentQ.id}</span>
                <BookmarkButton questionId={currentQ.id} />
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-500 transition hover:border-amber-300 hover:bg-amber-50 hover:text-amber-700 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-amber-950/40"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'रिपोर्ट' : 'Report'}
                </button>
              </div>
            </div>

            {/* Question Text */}
            <div className="mb-5 space-y-2.5">
              <p
                className={`whitespace-pre-line text-base font-semibold leading-relaxed text-[#0B1B33] dark:text-slate-100 sm:text-[17px] ${
                  lang === 'hi' ? 'font-hi' : ''
                }`}
              >
                {currentQ.questionText[lang]}
              </p>
              {prefs.showBilingualQuestion && (
                <p
                  className={`whitespace-pre-line rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300 ${
                    lang === 'en' ? 'font-hi' : ''
                  }`}
                >
                  {currentQ.questionText[lang === 'en' ? 'hi' : 'en']}
                </p>
              )}
            </div>

            {/* Options A-D */}
            <div className="space-y-3">
              {OPTION_KEYS.map((key) => {
                const isSelected = selectedOpt === key;
                const isAnswer = currentQ.correctOption === key;

                let style =
                  'border-slate-200 bg-white text-[#0B1B33] hover:border-[#1E3A6E]/50 hover:bg-[#EBF2FA]/40 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-500';
                if (!isCurrentSubmitted && isSelected) {
                  style =
                    'border-[#1E3A6E] bg-[#EBF2FA] text-[#0F2547] ring-2 ring-[#1E3A6E]/20 dark:border-[#E86C1A] dark:bg-[#E86C1A]/15 dark:text-white';
                } else if (isCurrentSubmitted) {
                  if (isAnswer) {
                    style =
                      'border-emerald-500 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-500/30 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-100';
                  } else if (isSelected && !isAnswer) {
                    style =
                      'border-rose-500 bg-rose-50 text-rose-950 ring-1 ring-rose-500/30 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-100';
                  } else {
                    style =
                      'border-slate-200/70 bg-slate-50/40 text-slate-500 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400';
                  }
                }

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isCurrentSubmitted}
                    onClick={() => handleSelectOption(key)}
                    className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition ${style} ${
                      isCurrentSubmitted ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span
                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-extrabold ${
                        isCurrentSubmitted && isAnswer
                          ? 'bg-emerald-600 text-white'
                          : isCurrentSubmitted && isSelected && !isAnswer
                          ? 'bg-rose-600 text-white'
                          : isSelected
                          ? 'bg-[#0F2547] text-white dark:bg-[#E86C1A]'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {key}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className={`text-sm font-medium sm:text-[15px] ${lang === 'hi' ? 'font-hi' : ''}`}>
                        {currentQ.options[key][lang]}
                      </div>
                      {prefs.showBilingualQuestion && (
                        <div className={`mt-0.5 text-xs opacity-75 ${lang === 'en' ? 'font-hi' : ''}`}>
                          {currentQ.options[key][lang === 'en' ? 'hi' : 'en']}
                        </div>
                      )}
                    </div>
                    {isCurrentSubmitted && isAnswer && (
                      <CheckCircle2 className="mt-1 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    )}
                    {isCurrentSubmitted && isSelected && !isAnswer && (
                      <XCircle className="mt-1 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Action Buttons Row */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleMark}
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                    isCurrentMarked
                      ? 'border-amber-400 bg-amber-50 text-amber-800 dark:border-amber-600 dark:bg-amber-950/60 dark:text-amber-300'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  <Flag className="h-3.5 w-3.5" />
                  {isCurrentMarked
                    ? lang === 'hi'
                      ? 'समीक्षा हेतु चिह्नित'
                      : 'Marked'
                    : lang === 'hi'
                    ? 'समीक्षा हेतु चिह्नित करें'
                    : 'Mark for Review'}
                </button>
                <button
                  type="button"
                  disabled={!selectedOpt || isCurrentSubmitted}
                  onClick={handleClearResponse}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <Eraser className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'उत्तर हटाएँ' : 'Clear Response'}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#0F2547] transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'पिछला' : 'Previous'}
                </button>

                {mode === 'instant' && !isCurrentSubmitted && (
                  <button
                    type="button"
                    disabled={!selectedOpt}
                    onClick={handleSubmitCurrentInstant}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#E86C1A] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#D65B12] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'उत्तर सबमिट करें' : 'Submit Answer'}
                  </button>
                )}

                {currentIndex < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2547] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E3A6E] dark:bg-blue-700 dark:hover:bg-blue-600"
                  >
                    {lang === 'hi' ? 'अगला प्रश्न' : 'Next Question'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  !sessionFinished && (
                    <button
                      type="button"
                      onClick={handleFinishSession}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-700"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {lang === 'hi' ? 'सत्र पूरा करें' : 'Complete Session'}
                    </button>
                  )
                )}
              </div>
            </div>

            {/* Subtle keyboard shortcut tip */}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
              <span>
                {lang === 'hi'
                  ? 'शॉर्टकट: विकल्प के लिए A–D (या 1–4) • नेविगेशन के लिए ← →'
                  : 'Shortcuts: A–D (or 1–4) to pick option • ← → to navigate'}
              </span>
              <button
                type="button"
                onClick={() => setLanguage(lang === 'en' ? 'hi' : 'en')}
                className="font-semibold text-[#1E3A6E] hover:underline dark:text-[#F28838]"
              >
                {lang === 'en' ? 'हिंदी में देखें' : 'Switch to English'}
              </button>
            </div>
          </div>

          {/* Detailed Explanation Panel (strictly hidden before submission!) */}
          {isCurrentSubmitted && (
            <div className="pz-card space-y-4 border-slate-200 p-5 sm:p-6">
              {/* Verdict Header */}
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl px-4 py-3 ${
                  !selectedOpt
                    ? 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                    : selectedOpt === currentQ.correctOption
                    ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                    : 'bg-rose-50 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  {!selectedOpt ? (
                    <>
                      <span>
                        {lang === 'hi'
                          ? `प्रयास नहीं किया गया • सही उत्तर: ${currentQ.correctOption}`
                          : `Unattempted • Correct Answer: ${currentQ.correctOption}`}
                      </span>
                    </>
                  ) : selectedOpt === currentQ.correctOption ? (
                    <>
                      <CheckCircle2 className="h-5 w-5" />
                      <span>{lang === 'hi' ? 'सही उत्तर!' : 'Correct Answer!'}</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="h-5 w-5" />
                      <span>
                        {lang === 'hi'
                          ? `गलत उत्तर (आपने ${selectedOpt} चुना) • सही उत्तर: ${currentQ.correctOption}`
                          : `Incorrect (You selected ${selectedOpt}) • Correct Answer: ${currentQ.correctOption}`}
                      </span>
                    </>
                  )}
                </div>
                <DifficultyBadge difficulty={currentQ.difficulty} lang={lang} />
              </div>

              {/* Detailed explanation */}
              <div>
                <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? 'विस्तृत व्याख्या' : 'Detailed Explanation'}
                </h3>
                <p
                  className={`text-sm leading-relaxed text-slate-700 dark:text-slate-200 ${
                    lang === 'hi' ? 'font-hi' : ''
                  }`}
                >
                  {currentQ.explanation[lang]}
                </p>
              </div>

              {/* Option-by-option breakdown */}
              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lang === 'hi'
                    ? 'प्रत्येक विकल्प का विश्लेषण'
                    : 'Option-by-Option Analysis (Why Others Are Incorrect)'}
                </h3>
                <div className="space-y-2">
                  {OPTION_KEYS.map((key) => {
                    const isAns = key === currentQ.correctOption;
                    return (
                      <div
                        key={key}
                        className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed sm:text-sm ${
                          isAns
                            ? 'border-emerald-200 bg-emerald-50/70 text-emerald-950 dark:border-emerald-800/70 dark:bg-emerald-950/30 dark:text-emerald-200'
                            : 'border-slate-200/80 bg-slate-50/70 text-slate-600 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded font-bold text-[11px] ${
                            isAns
                              ? 'bg-emerald-600 text-white'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {key}
                        </span>
                        <span className={lang === 'hi' ? 'font-hi' : ''}>
                          {currentQ.optionExplanations[key][lang]}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Additional Facts */}
              <div className="flex items-start gap-2.5 rounded-xl border border-blue-200/70 bg-[#EBF2FA] p-3.5 text-xs leading-relaxed text-[#0F2547] dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-100 sm:text-sm">
                <Lightbulb className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#E86C1A]" />
                <div>
                  <span className="font-bold">
                    {lang === 'hi' ? 'अतिरिक्त महत्वपूर्ण तथ्य: ' : 'Important Additional Fact: '}
                  </span>
                  <span className={lang === 'hi' ? 'font-hi' : ''}>
                    {currentQ.additionalFacts[lang]}
                  </span>
                </div>
              </div>

              {/* Source & Reference */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen className="h-3.5 w-3.5 text-[#1E3A6E] dark:text-blue-400" />
                  <strong>{lang === 'hi' ? 'स्रोत / संदर्भ:' : 'Source / Reference:'}</strong>{' '}
                  {currentQ.sourceRef}
                </span>
                <CategoryBadge category={currentQ.category} lang={lang} />
              </div>
            </div>
          )}
        </div>

        {/* Question Navigation Palette */}
        <aside className="lg:col-span-4 xl:col-span-3">
          <div className="pz-card sticky top-20 p-4 sm:p-5">
            <h2 className="text-sm font-bold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? 'प्रश्न नेविगेशन पैलेट' : 'Question Palette'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {totalAnswered}/{questions.length} {lang === 'hi' ? 'चयनित' : 'answered'}
            </p>

            <div className="mt-4 grid grid-cols-5 gap-2 sm:grid-cols-6 lg:grid-cols-5">
              {questions.map((q, idx) => {
                const isCur = idx === currentIndex;
                const ans = responses[q.id];
                const isSub = mode === 'instant' ? Boolean(submittedIds[q.id]) : sessionFinished;
                const isMark = Boolean(markedIds[q.id]);

                let cls =
                  'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
                if (isSub && ans) {
                  cls =
                    ans === q.correctOption
                      ? 'bg-emerald-500 text-white border-emerald-600'
                      : 'bg-rose-500 text-white border-rose-600';
                } else if (isMark) {
                  cls = 'bg-amber-400 text-amber-950 border-amber-500';
                } else if (ans) {
                  cls = 'bg-[#1E3A6E] text-white border-[#0F2547]';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIndex(idx)}
                    className={`flex h-9 w-full items-center justify-center rounded-lg border text-xs font-bold transition ${cls} ${
                      isCur ? 'ring-2 ring-[#E86C1A] ring-offset-2 dark:ring-offset-[#0D1E38]' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="mt-5 space-y-2 border-t border-slate-100 pt-4 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <LegendDot color="bg-[#1E3A6E]" label={lang === 'hi' ? 'चयनित / उत्तरित' : 'Answered'} />
              <LegendDot color="bg-emerald-500" label={lang === 'hi' ? 'सही' : 'Correct'} />
              <LegendDot color="bg-rose-500" label={lang === 'hi' ? 'गलत' : 'Incorrect'} />
              <LegendDot color="bg-amber-400" label={lang === 'hi' ? 'समीक्षा हेतु चिह्नित' : 'Marked for Review'} />
              <LegendDot color="bg-slate-200 dark:bg-slate-700" label={lang === 'hi' ? 'अनुत्तरित' : 'Not Answered'} />
            </div>

            {!sessionFinished && (
              <button
                type="button"
                onClick={handleFinishSession}
                className="mt-5 w-full rounded-xl bg-[#E86C1A] py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#D65B12]"
              >
                {mode === 'exam'
                  ? lang === 'hi'
                    ? 'अंतिम सबमिट करें'
                    : 'Submit Exam Session'
                  : lang === 'hi'
                  ? 'सत्र समाप्त व सारांश'
                  : 'End & View Summary'}
              </button>
            )}
          </div>
        </aside>
      </div>

      {/* Report Question Modal */}
      <ReportQuestionModal
        questionId={currentQ.id}
        open={reportOpen}
        onClose={() => setReportOpen(false)}
      />
    </div>
  );
};

const SummaryStat: React.FC<{ label: string; value: string; color: string }> = ({
  label,
  value,
  color,
}) => (
  <div className="p-4 text-center">
    <div className={`text-xl font-extrabold ${color}`}>{value}</div>
    <div className="mt-0.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</div>
  </div>
);

const LegendDot: React.FC<{ color: string; label: string }> = ({ color, label }) => (
  <div className="flex items-center gap-2">
    <span className={`h-3 w-3 rounded ${color}`} />
    <span>{label}</span>
  </div>
);
