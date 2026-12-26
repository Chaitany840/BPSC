import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lightbulb,
  Play,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getQuestionById } from '@/data/questions';
import { getSubjectById } from '@/data/syllabus';
import { Question } from '@/types';
import { BookmarkButton } from '@/components/BookmarkButton';
import { DifficultyBadge } from '@/components/Badge';

export const RevisionModePage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { prefs, userState, getIncorrectQuestionIds, setRevisionStatus } = useApp();
  const lang = prefs.language;

  const listIdParam = searchParams.get('listId');

  const [sourceMode, setSourceMode] = useState<'bookmarked' | 'incorrect' | 'list' | 'all_topics'>(
    listIdParam ? 'list' : 'bookmarked'
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const incorrectIds = useMemo(() => getIncorrectQuestionIds(), [getIncorrectQuestionIds]);

  const deck: Question[] = useMemo(() => {
    let ids: string[] = [];
    if (sourceMode === 'bookmarked') {
      ids = userState.bookmarkedIds;
    } else if (sourceMode === 'incorrect') {
      ids = incorrectIds;
    } else if (sourceMode === 'list' && listIdParam) {
      ids = userState.customLists.find((l) => l.id === listIdParam)?.questionIds ?? [];
    } else {
      ids = Array.from(new Set([...userState.bookmarkedIds, ...incorrectIds]));
    }
    return ids.map((id) => getQuestionById(id)).filter((q): q is Question => Boolean(q));
  }, [sourceMode, userState.bookmarkedIds, incorrectIds, listIdParam, userState.customLists]);

  const currentCard = deck[cardIndex];
  const masteredCount = deck.filter((q) => userState.revisionStatuses[q.id] === 'mastered').length;

  const switchMode = (m: typeof sourceMode) => {
    setSourceMode(m);
    setCardIndex(0);
    setRevealed(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FA] px-3 py-1 text-xs font-semibold text-[#1E3A6E] dark:bg-blue-950/60 dark:text-blue-300">
            <RefreshCw className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'सक्रिय स्मरण (Active Recall)' : 'Active Recall Flashcards'}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F2547] dark:text-white sm:text-3xl">
            {lang === 'hi' ? 'रिवीजन मोड' : 'Revision Mode'}
          </h1>
        </div>

        {deck.length > 0 && (
          <button
            type="button"
            onClick={() =>
              navigate(
                `/practice?ids=${deck.map((q) => q.id).join(',')}&title=Revision+MCQ+Reattempt&mode=instant`
              )
            }
            className="inline-flex items-center gap-2 rounded-xl bg-[#E86C1A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#D65B12]"
          >
            <Play className="h-4 w-4 fill-current" />
            {lang === 'hi' ? 'MCQ पुनः परीक्षा मोड' : 'Reattempt as MCQs'}
          </button>
        )}
      </div>

      {/* Deck Source Selector */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'bookmarked', label: { en: `Bookmarked (${userState.bookmarkedIds.length})`, hi: `बुकमार्क (${userState.bookmarkedIds.length})` } },
            { id: 'incorrect', label: { en: `Incorrect (${incorrectIds.length})`, hi: `गलत (${incorrectIds.length})` } },
            { id: 'all_topics', label: { en: 'Combined Revision', hi: 'संयुक्त रिवीजन' } },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => switchMode(opt.id)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold sm:text-sm ${
              sourceMode === opt.id
                ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {opt.label[lang]}
          </button>
        ))}
        {listIdParam && (
          <button
            type="button"
            onClick={() => switchMode('list')}
            className={`rounded-xl border px-4 py-2 text-xs font-bold sm:text-sm ${
              sourceMode === 'list'
                ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {userState.customLists.find((l) => l.id === listIdParam)?.name ?? 'Custom List'}
          </button>
        )}
      </div>

      {/* Mastery Progress */}
      {deck.length > 0 && (
        <div className="pz-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
          <div className="text-xs font-semibold text-slate-600 dark:text-slate-300">
            {lang === 'hi'
              ? `कार्ड ${cardIndex + 1} / ${deck.length} • ${masteredCount} याद हो चुके (Mastered)`
              : `Card ${cardIndex + 1} of ${deck.length} • ${masteredCount} marked as Mastered`}
          </div>
          <div className="h-2 w-48 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${Math.round((masteredCount / deck.length) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Flashcard */}
      {!currentCard ? (
        <div className="pz-card py-16 text-center">
          <RotateCcw className="mx-auto mb-3 h-8 w-8 text-slate-400" />
          <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'इस रिवीजन डेक में कोई प्रश्न नहीं है' : 'No Questions in This Revision Deck'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'hi'
              ? 'बुकमार्क जोड़ें या अभ्यास सत्र पूरा करके गलत प्रश्नों का संग्रह बनाएँ।'
              : 'Bookmark questions while practising or pick Combined Revision to begin.'}
          </p>
        </div>
      ) : (
        <div className="pz-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-5 py-3 dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-[#0F2547] px-2 py-0.5 text-[11px] font-bold text-white">
                {getSubjectById(currentCard.subjectId)?.shortTitle[lang]}
              </span>
              <DifficultyBadge difficulty={currentCard.difficulty} lang={lang} />
              {userState.revisionStatuses[currentCard.id] === 'mastered' && (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  <CheckCircle2 className="h-3 w-3" /> Mastered
                </span>
              )}
              {userState.revisionStatuses[currentCard.id] === 'reviewing' && (
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  Still Reviewing
                </span>
              )}
            </div>
            <BookmarkButton questionId={currentCard.id} />
          </div>

          <div className="space-y-5 p-6">
            <p className={`whitespace-pre-line text-lg font-bold leading-relaxed text-[#0F2547] dark:text-white ${lang === 'hi' ? 'font-hi' : ''}`}>
              {currentCard.questionText[lang]}
            </p>

            {/* Recall toggle */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => setRevealed((v) => !v)}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-dashed border-[#1E3A6E]/40 bg-[#EBF2FA]/50 px-6 py-3 text-sm font-bold text-[#0F2547] transition hover:bg-[#EBF2FA] dark:border-[#E86C1A]/50 dark:bg-[#E86C1A]/10 dark:text-white"
              >
                {revealed ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                {revealed
                  ? lang === 'hi'
                    ? 'उत्तर छिपाएँ'
                    : 'Hide Answer & Explanation'
                  : lang === 'hi'
                  ? 'उत्तर व व्याख्या देखें (Flip)'
                  : 'Reveal Answer & Explanation'}
              </button>
            </div>

            {revealed && (
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 dark:border-emerald-900/60 dark:bg-emerald-950/25">
                <div className="text-sm font-extrabold text-emerald-800 dark:text-emerald-300">
                  {lang === 'hi' ? 'सही उत्तर: ' : 'Correct Answer: '}
                  {currentCard.correctOption}. {currentCard.options[currentCard.correctOption][lang]}
                </div>
                <p className={`text-sm leading-relaxed text-slate-700 dark:text-slate-200 ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {currentCard.explanation[lang]}
                </p>
                <div className="flex items-start gap-2 rounded-xl bg-white/80 p-3 text-xs text-[#0F2547] dark:bg-slate-900/70 dark:text-blue-100">
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#E86C1A]" />
                  <span>{currentCard.additionalFacts[lang]}</span>
                </div>
              </div>
            )}

            {/* Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRevisionStatus(currentCard.id, 'reviewing');
                    setRevealed(false);
                    setCardIndex((i) => Math.min(deck.length - 1, i + 1));
                  }}
                  className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-800 hover:bg-amber-100 dark:border-amber-700 dark:bg-amber-950/50 dark:text-amber-300"
                >
                  {lang === 'hi' ? 'पुनः समीक्षा करें' : 'Still Reviewing'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRevisionStatus(currentCard.id, 'mastered');
                    setRevealed(false);
                    setCardIndex((i) => Math.min(deck.length - 1, i + 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'याद हो गया (Mastered)' : 'Mark Mastered'}
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={cardIndex === 0}
                  onClick={() => {
                    setRevealed(false);
                    setCardIndex((i) => Math.max(0, i - 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-bold text-[#0F2547] disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Prev
                </button>
                <button
                  type="button"
                  disabled={cardIndex >= deck.length - 1}
                  onClick={() => {
                    setRevealed(false);
                    setCardIndex((i) => Math.min(deck.length - 1, i + 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-[#0F2547] px-3 py-2 text-xs font-bold text-white disabled:opacity-40 dark:bg-blue-700"
                >
                  Next <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
