import React from 'react';
import { Difficulty, Language, QuestionCategory, QuestionType } from '@/types';
import { difficultyBadgeClass, difficultyLabel } from '@/utils/format';

export const DifficultyBadge: React.FC<{ difficulty: Difficulty; lang: Language }> = ({
  difficulty,
  lang,
}) => (
  <span
    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${difficultyBadgeClass(
      difficulty
    )}`}
  >
    {difficultyLabel(difficulty, lang)}
  </span>
);

export const CategoryBadge: React.FC<{ category: QuestionCategory; lang: Language }> = ({
  category,
  lang,
}) => {
  if (category === 'verified_pyq') {
    return (
      <span className="inline-flex items-center rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
        {lang === 'hi' ? 'सत्यापित PYQ' : 'Verified PYQ'}
      </span>
    );
  }
  if (category === 'model') {
    return (
      <span className="inline-flex items-center rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300">
        {lang === 'hi' ? 'मॉडल प्रश्न' : 'Model Question'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
      {lang === 'hi' ? 'मूल अभ्यास प्रश्न' : 'Original Practice Question'}
    </span>
  );
};

export const QuestionTypeBadge: React.FC<{ type: QuestionType; lang: Language }> = ({
  type,
  lang,
}) => {
  const labels: Record<QuestionType, { en: string; hi: string }> = {
    single_choice: { en: 'Single Choice', hi: 'एकल विकल्प' },
    statement: { en: 'Statement-Based', hi: 'कथन-आधारित' },
    assertion_reason: { en: 'Assertion & Reason', hi: 'कथन एवं कारण' },
    match_following: { en: 'Match the Following', hi: 'सुमेलित करें' },
    chronology: { en: 'Chronology', hi: 'कालक्रम' },
  };
  return (
    <span className="inline-flex items-center rounded-full border border-[#E86C1A]/25 bg-[#FFF5ED] px-2.5 py-0.5 text-[11px] font-medium text-[#B84A0B] dark:border-[#E86C1A]/40 dark:bg-[#E86C1A]/15 dark:text-[#F28838]">
      {labels[type][lang]}
    </span>
  );
};
