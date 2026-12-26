import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Calendar, Newspaper, Play, Filter } from 'lucide-react';
import { getQuestionsBySubject } from '@/data/questions';
import { getSubjectById } from '@/data/syllabus';
import { useApp } from '@/context/AppContext';
import { DifficultyBadge } from '@/components/Badge';
import { BookmarkButton } from '@/components/BookmarkButton';

export const CurrentAffairsPage: React.FC = () => {
  const { prefs } = useApp();
  const lang = prefs.language;
  const navigate = useNavigate();

  const caSubject = getSubjectById('current-affairs');
  const allCaQuestions = useMemo(() => getQuestionsBySubject('current-affairs'), []);

  const [selectedYear, setSelectedYear] = useState<string>('all');
  const [selectedMonth, setSelectedMonth] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const years = useMemo(
    () =>
      Array.from(
        new Set(allCaQuestions.map((q) => (q.date ? q.date.slice(0, 4) : 'Unknown')))
      ).sort((a, b) => b.localeCompare(a)),
    [allCaQuestions]
  );

  const months = [
    { val: '01', en: 'January', hi: 'जनवरी' },
    { val: '02', en: 'February', hi: 'फरवरी' },
    { val: '03', en: 'March', hi: 'मार्च' },
    { val: '04', en: 'April', hi: 'अप्रैल' },
    { val: '05', en: 'May', hi: 'मई' },
    { val: '06', en: 'June', hi: 'जून' },
    { val: '07', en: 'July', hi: 'जुलाई' },
    { val: '08', en: 'August', hi: 'अगस्त' },
    { val: '09', en: 'September', hi: 'सितंबर' },
    { val: '10', en: 'October', hi: 'अक्टूबर' },
    { val: '11', en: 'November', hi: 'नवंबर' },
    { val: '12', en: 'December', hi: 'दिसंबर' },
  ];

  const categories = useMemo(
    () =>
      Array.from(
        new Set(allCaQuestions.map((q) => q.caCategory ?? 'General'))
      ).sort(),
    [allCaQuestions]
  );

  const filtered = useMemo(
    () =>
      allCaQuestions
        .filter((q) => {
          if (selectedYear !== 'all' && q.date?.slice(0, 4) !== selectedYear) return false;
          if (selectedMonth !== 'all' && q.date?.slice(5, 7) !== selectedMonth) return false;
          if (selectedCategory !== 'all' && (q.caCategory ?? 'General') !== selectedCategory)
            return false;
          return true;
        })
        .sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')),
    [allCaQuestions, selectedYear, selectedMonth, selectedCategory]
  );

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2547] via-[#1E3A6E] to-[#991B1B] p-6 text-white shadow-md sm:p-7">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-50">
              <Newspaper className="h-3.5 w-3.5" />
              {lang === 'hi'
                ? 'स्टैटिक जीके से पूर्णतः पृथक'
                : 'Strictly Separate from Static GK'}
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {caSubject?.title[lang]}
            </h1>
            <p className={`mt-1.5 max-w-2xl text-sm text-white/85 ${lang === 'hi' ? 'font-hi' : ''}`}>
              {lang === 'hi'
                ? 'बिहार, राष्ट्रीय और अंतर्राष्ट्रीय समसामयिक प्रश्न—स्पष्ट तिथि और सत्यापित स्रोत संदर्भ (PIB, ISRO, UNESCO, RBI) सहित।'
                : 'Date-wise, monthly, and year-wise current affairs questions with explicit dates and verifiable source references (PIB, ISRO, UNESCO, RBI).'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/practice?subject=current-affairs&scope=subject&mode=instant')}
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E86C1A] px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-[#D65B12]"
          >
            <Play className="h-4 w-4 fill-current" />
            {lang === 'hi' ? 'सभी समसामयिकी अभ्यास' : 'Practice Current Affairs'}
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="pz-card flex flex-wrap items-center gap-3 p-4">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Filter className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'फ़िल्टर:' : 'Filters:'}
        </span>

        <select
          value={selectedYear}
          onChange={(e) => setSelectedYear(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2547] focus:border-[#1E3A6E] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">{lang === 'hi' ? 'सभी वर्ष' : 'All Years'}</option>
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>

        <select
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2547] focus:border-[#1E3A6E] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">{lang === 'hi' ? 'सभी माह' : 'All Months'}</option>
          {months.map((m) => (
            <option key={m.val} value={m.val}>
              {m[lang]}
            </option>
          ))}
        </select>

        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2547] focus:border-[#1E3A6E] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">{lang === 'hi' ? 'सभी श्रेणियाँ' : 'All Categories'}</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <span className="ml-auto text-xs font-semibold text-slate-500 dark:text-slate-400">
          {filtered.length} {lang === 'hi' ? 'प्रश्न उपलब्ध' : 'entries'}
        </span>
      </div>

      {/* Category Chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedCategory('all')}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            selectedCategory === 'all'
              ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
              : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          {lang === 'hi' ? 'सभी' : 'All'}
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedCategory === cat
                ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Entries List (No spoilers! Answer stays hidden until practiced) */}
      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((q) => (
          <div key={q.id} className="pz-card flex flex-col justify-between p-5">
            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[11px] font-bold text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                    <Calendar className="h-3 w-3" />
                    {q.date}
                  </span>
                  <span className="rounded-md bg-[#EBF2FA] px-2 py-0.5 text-[11px] font-semibold text-[#1E3A6E] dark:bg-blue-950/60 dark:text-blue-300">
                    {q.caCategory}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <DifficultyBadge difficulty={q.difficulty} lang={lang} />
                  <BookmarkButton questionId={q.id} compact />
                </div>
              </div>

              <p className={`text-sm font-semibold leading-relaxed text-[#0B1B33] dark:text-slate-100 ${lang === 'hi' ? 'font-hi' : ''}`}>
                {q.questionText[lang]}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                <BookOpen className="h-3 w-3 shrink-0" />
                <span className="truncate">{q.sourceRef}</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/practice?subject=current-affairs&section=${q.sectionId}&chapter=${q.chapterId}&topic=${q.topicId}&scope=topic&mode=instant`
                  )
                }
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[#E86C1A]/10 px-3 py-1.5 text-xs font-bold text-[#B84A0B] transition hover:bg-[#E86C1A] hover:text-white dark:text-[#F28838]"
              >
                <Play className="h-3 w-3 fill-current" />
                {lang === 'hi' ? 'हल करें' : 'Practise'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="pz-card py-12 text-center text-sm text-slate-500 dark:text-slate-400">
          {lang === 'hi'
            ? 'चयनित फ़िल्टर के लिए कोई समसामयिकी प्रश्न उपलब्ध नहीं है।'
            : 'No current affairs entries match the selected filters.'}
        </div>
      )}
    </div>
  );
};
