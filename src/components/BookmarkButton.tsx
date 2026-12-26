import React from 'react';
import { Bookmark } from 'lucide-react';
import { useApp } from '@/context/AppContext';

interface BookmarkButtonProps {
  questionId: string;
  compact?: boolean;
  className?: string;
}

export const BookmarkButton: React.FC<BookmarkButtonProps> = ({
  questionId,
  compact = false,
  className = '',
}) => {
  const { prefs, isBookmarked, toggleBookmark } = useApp();
  const saved = isBookmarked(questionId);
  const lang = prefs.language;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        toggleBookmark(questionId);
      }}
      title={
        saved
          ? lang === 'hi'
            ? 'बुकमार्क हटाएँ'
            : 'Remove bookmark'
          : lang === 'hi'
          ? 'प्रश्न बुकमार्क करें'
          : 'Bookmark question'
      }
      className={`inline-flex items-center gap-1 rounded-lg border transition ${
        compact ? 'p-1.5' : 'px-2.5 py-1 text-[11px] font-semibold'
      } ${
        saved
          ? 'border-[#E86C1A]/40 bg-[#FFF5ED] text-[#E86C1A] dark:border-[#E86C1A]/50 dark:bg-[#E86C1A]/20 dark:text-[#F28838]'
          : 'border-slate-200 text-slate-500 hover:border-[#1E3A6E]/40 hover:bg-slate-50 hover:text-[#0F2547] dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'
      } ${className}`}
    >
      <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current' : ''}`} />
      {!compact && (saved ? (lang === 'hi' ? 'सहेजा गया' : 'Saved') : lang === 'hi' ? 'बुकमार्क' : 'Save')}
    </button>
  );
};
