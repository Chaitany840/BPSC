import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Layers, Search } from 'lucide-react';
import { SUBJECTS, countSubjectStructure } from '@/data/syllabus';
import { getQuestionsBySubject } from '@/data/questions';
import { useApp } from '@/context/AppContext';
import { SubjectIcon } from '@/components/SubjectIcon';
import { SyllabusDisclaimer } from '@/components/SyllabusDisclaimer';

export const SubjectsPage: React.FC = () => {
  const { prefs, getSubjectStats } = useApp();
  const lang = prefs.language;
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUBJECTS;
    return SUBJECTS.filter(
      (s) =>
        s.title.en.toLowerCase().includes(q) ||
        s.title.hi.toLowerCase().includes(q) ||
        s.description.en.toLowerCase().includes(q) ||
        s.code.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FA] px-3 py-1 text-xs font-semibold text-[#1E3A6E] dark:bg-blue-950/60 dark:text-blue-300">
            <Layers className="h-3.5 w-3.5" />
            {lang === 'hi' ? 'संपूर्ण 12-विषय पाठ्यक्रम' : 'Complete 12-Subject Structure'}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F2547] dark:text-white sm:text-3xl">
            {lang === 'hi' ? 'विषय-वार अभ्यास' : 'Subject-wise Practice'}
          </h1>
          <p className={`mt-1 text-sm text-slate-600 dark:text-slate-400 ${lang === 'hi' ? 'font-hi' : ''}`}>
            {lang === 'hi'
              ? 'विषय → अनुभाग → अध्याय → उप-विषय → अभ्यास प्रश्न।'
              : 'Subject → Section → Chapter → Topic → Practice Questions.'}
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === 'hi' ? 'विषय खोजें...' : 'Search subjects...'}
            className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-3 text-sm text-[#0B1B33] shadow-sm focus:border-[#1E3A6E] focus:outline-none focus:ring-2 focus:ring-[#1E3A6E]/15 dark:border-slate-700 dark:bg-[#0D1E38] dark:text-white"
          />
        </div>
      </div>

      {/* Subject Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((sub) => {
          const counts = countSubjectStructure(sub);
          const qCount = getQuestionsBySubject(sub.id).length;
          const stat = getSubjectStats(sub.id);
          const progressPct = qCount > 0 ? Math.min(100, Math.round((stat.attempted / qCount) * 100)) : 0;

          return (
            <Link
              key={sub.id}
              to={sub.isCurrentAffairs ? '/current-affairs' : `/subjects/${sub.id}`}
              className="pz-card pz-card-hover group flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div
                    className="flex h-12 w-12 items-center justify-center rounded-2xl text-white shadow-sm"
                    style={{ backgroundColor: sub.accentColor }}
                  >
                    <SubjectIcon name={sub.icon} className="h-6 w-6" />
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {sub.code}
                    </span>
                    {stat.attempted > 0 && (
                      <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                        {stat.accuracy}% {lang === 'hi' ? 'सटीकता' : 'acc.'}
                      </span>
                    )}
                  </div>
                </div>

                <h2 className={`mt-4 text-lg font-bold text-[#0F2547] group-hover:text-[#E86C1A] dark:text-white ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {sub.title[lang]}
                </h2>
                <p className={`mt-1.5 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400 ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {sub.description[lang]}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                  <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                    {counts.sections} {lang === 'hi' ? 'अनुभाग' : counts.sections === 1 ? 'Section' : 'Sections'}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                    {counts.chapters} {lang === 'hi' ? 'अध्याय' : counts.chapters === 1 ? 'Chapter' : 'Chapters'}
                  </span>
                  <span className="rounded-lg bg-slate-100 px-2 py-1 dark:bg-slate-800">
                    {counts.topics} {lang === 'hi' ? 'टॉपिक' : 'Topics'}
                  </span>
                </div>
              </div>

              <div className="mt-5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                <div className="mb-1.5 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 font-semibold text-slate-600 dark:text-slate-300">
                    <BookOpen className="h-3.5 w-3.5 text-[#E86C1A]" />
                    {qCount} {lang === 'hi' ? 'अभ्यास प्रश्न' : 'Questions'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#1E3A6E] group-hover:text-[#E86C1A] dark:text-[#F28838]">
                    {lang === 'hi' ? 'खोलें' : 'Explore'}
                    <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${progressPct}%`, backgroundColor: sub.accentColor }}
                  />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="pz-card py-12 text-center text-sm text-slate-500">
          {lang === 'hi' ? 'आपकी खोज से मेल खाने वाला कोई विषय नहीं मिला।' : 'No subjects matched your search.'}
        </div>
      )}

      <SyllabusDisclaimer lang={lang} />
    </div>
  );
};
