import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  Sparkles,
  BookOpen,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getQuestionOfTheDay } from '@/data/questions';
import { getSubjectById } from '@/data/syllabus';
import { OPTION_KEYS, todayKey } from '@/utils/format';
import { OptionKey } from '@/types';
import { CategoryBadge, DifficultyBadge } from './Badge';
import { BookmarkButton } from './BookmarkButton';
import { Link } from 'react-router-dom';

export const QuestionOfTheDay: React.FC = () => {
  const { prefs, userState, answerQotd } = useApp();
  const lang = prefs.language;
  const today = todayKey();
  const q = getQuestionOfTheDay(today);
  const subject = getSubjectById(q.subjectId);

  const alreadyAnswered = userState.qotdAnsweredDate === today && userState.qotdSelectedOption;
  const [selected, setSelected] = useState<OptionKey | null>(
    alreadyAnswered ? userState.qotdSelectedOption : null
  );

  const submitted = Boolean(alreadyAnswered);
  const chosenOption = submitted ? userState.qotdSelectedOption! : selected;
  const isCorrect = submitted && chosenOption === q.correctOption;

  const handleSubmit = () => {
    if (!selected || submitted) return;
    answerQotd(q, selected);
  };

  return (
    <div className="pz-card overflow-hidden">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-[#0F2547] to-[#1E3A6E] px-5 py-3.5 text-white dark:border-slate-800">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E86C1A]">
            <Sparkles className="h-4 w-4 text-white" />
          </div>
          <div>
            <h2 className="text-sm font-bold leading-tight">
              {lang === 'hi' ? 'आज का प्रश्न (Question of the Day)' : 'Daily Question of the Day'}
            </h2>
            <p className="text-[11px] text-blue-200">
              {subject?.title[lang]} • {today}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <DifficultyBadge difficulty={q.difficulty} lang={lang} />
          <BookmarkButton questionId={q.id} compact className="border-white/25 bg-white/10 text-white hover:bg-white/20 hover:text-white" />
        </div>
      </div>

      {/* Body */}
      <div className="p-5">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <CategoryBadge category={q.category} lang={lang} />
          <span className="text-[11px] font-medium text-slate-400">ID: {q.id}</span>
        </div>

        <p
          className={`mb-4 whitespace-pre-line text-sm font-semibold leading-relaxed text-[#0B1B33] dark:text-slate-100 sm:text-[15px] ${
            lang === 'hi' ? 'font-hi' : ''
          }`}
        >
          {q.questionText[lang]}
        </p>

        <div className="grid gap-2.5 sm:grid-cols-2">
          {OPTION_KEYS.map((key) => {
            const isSelected = chosenOption === key;
            const isAnswer = q.correctOption === key;

            let classes =
              'border-slate-200 bg-slate-50/70 text-[#0B1B33] hover:border-[#2B5094]/50 hover:bg-[#EBF2FA]/50 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-200 dark:hover:border-slate-500';
            if (!submitted && isSelected) {
              classes =
                'border-[#1E3A6E] bg-[#EBF2FA] text-[#0F2547] ring-2 ring-[#1E3A6E]/15 dark:border-[#E86C1A] dark:bg-[#E86C1A]/15 dark:text-white';
            } else if (submitted) {
              if (isAnswer) {
                classes =
                  'border-emerald-500 bg-emerald-50 text-emerald-900 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200';
              } else if (isSelected && !isAnswer) {
                classes =
                  'border-rose-500 bg-rose-50 text-rose-900 dark:border-rose-500 dark:bg-rose-950/50 dark:text-rose-200';
              } else {
                classes =
                  'border-slate-200/70 bg-white text-slate-500 opacity-75 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-500';
              }
            }

            return (
              <button
                key={key}
                type="button"
                disabled={submitted}
                onClick={() => setSelected(key)}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition ${classes} ${
                  submitted ? 'cursor-default' : 'cursor-pointer'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-bold ${
                    submitted && isAnswer
                      ? 'bg-emerald-600 text-white'
                      : submitted && isSelected && !isAnswer
                      ? 'bg-rose-600 text-white'
                      : isSelected
                      ? 'bg-[#0F2547] text-white dark:bg-[#E86C1A]'
                      : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'
                  }`}
                >
                  {key}
                </span>
                <span className={`flex-1 ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {q.options[key][lang]}
                </span>
                {submitted && isAnswer && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                )}
                {submitted && isSelected && !isAnswer && (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                )}
              </button>
            );
          })}
        </div>

        {/* Action Row */}
        {!submitted ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? 'उत्तर सबमिट करने से पहले सही विकल्प प्रकट नहीं होगा।'
                : 'Correct answer stays hidden until you submit.'}
            </span>
            <button
              type="button"
              disabled={!selected}
              onClick={handleSubmit}
              className="rounded-xl bg-[#E86C1A] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#D65B12] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {lang === 'hi' ? 'उत्तर सबमिट करें' : 'Submit Answer'}
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50/90 p-4 dark:border-slate-700/80 dark:bg-slate-900/70">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                className={`flex items-center gap-2 text-sm font-bold ${
                  isCorrect
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {isCorrect ? (
                  <>
                    <CheckCircle2 className="h-4.5 w-4.5" />
                    {lang === 'hi' ? 'सही उत्तर! शानदार।' : 'Correct Answer! Well done.'}
                  </>
                ) : (
                  <>
                    <XCircle className="h-4.5 w-4.5" />
                    {lang === 'hi'
                      ? `गलत। सही विकल्प ${q.correctOption} है।`
                      : `Incorrect. The right option is ${q.correctOption}.`}
                  </>
                )}
              </div>
              <Link
                to={`/subjects/${q.subjectId}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A6E] hover:underline dark:text-[#F28838]"
              >
                {lang === 'hi' ? 'इस विषय का अभ्यास करें' : 'Practice this subject'}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <p className={`text-xs leading-relaxed text-slate-700 dark:text-slate-300 sm:text-sm ${lang === 'hi' ? 'font-hi' : ''}`}>
              {q.explanation[lang]}
            </p>
            <div className="flex items-start gap-2 rounded-lg bg-[#EBF2FA] px-3 py-2 text-xs text-[#0F2547] dark:bg-blue-950/40 dark:text-blue-200">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E86C1A]" />
              <span className={lang === 'hi' ? 'font-hi' : ''}>{q.additionalFacts[lang]}</span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
              <BookOpen className="h-3 w-3" />
              <span>
                {lang === 'hi' ? 'स्रोत:' : 'Source:'} {q.sourceRef}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
