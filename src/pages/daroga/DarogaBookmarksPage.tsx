import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle2, PlayCircle, RotateCcw, Trash2, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_QUESTION_BANK } from '@/data/daroga';
import { DAROGA_SYLLABUS } from '@/data/daroga/syllabus';

export const DarogaBookmarksPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, toggleBookmark } = useDaroga();
  const lang = prefs.language;

  const [tab, setTab] = useState<'bookmarked' | 'incorrect'>('bookmarked');
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const bookmarkedQuestions = useMemo(
    () => DAROGA_QUESTION_BANK.filter((q) => state.bookmarkedIds.includes(q.id)),
    [state.bookmarkedIds]
  );

  const incorrectQuestions = useMemo(() => {
    const latestById = new Map<string, boolean>();
    for (const a of state.attempts) {
      if (!latestById.has(a.questionId)) {
        latestById.set(a.questionId, a.isCorrect);
      }
    }
    return DAROGA_QUESTION_BANK.filter((q) => latestById.get(q.id) === false);
  }, [state.attempts]);

  const activeList = tab === 'bookmarked' ? bookmarkedQuestions : incorrectQuestions;

  const toggleReveal = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'बिहार दरोगा बुकमार्क और पुनरावृत्ति' : 'Bihar Daroga Bookmarks & Revision'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi'
              ? 'BPSC से पूर्णतः पृथक — केवल बिहार दरोगा सहेजे गए व गलत प्रश्न'
              : 'Isolated from BPSC — your saved Daroga questions and incorrect revision queue'}
          </p>
        </div>
        <Link
          to="/daroga/practice"
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-violet-700"
        >
          <PlayCircle className="h-4 w-4" />
          {lang === 'hi' ? 'नया अभ्यास शुरू करें' : 'Practice More MCQs'}
        </Link>
      </div>

      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setTab('bookmarked')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            tab === 'bookmarked'
              ? 'bg-violet-600 text-white shadow'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-violet-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <Bookmark className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'बुकमार्क प्रश्न' : 'Bookmarked'} ({bookmarkedQuestions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('incorrect')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
            tab === 'incorrect'
              ? 'bg-rose-600 text-white shadow'
              : 'border border-slate-200 bg-white text-slate-600 hover:border-rose-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
          }`}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'गलत प्रश्न रिवीज़न' : 'Incorrect Queue'} ({incorrectQuestions.length})
        </button>
      </div>

      {activeList.length === 0 ? (
        <div className="pz-card p-10 text-center">
          {tab === 'bookmarked' ? (
            <Bookmark className="mx-auto h-10 w-10 text-slate-300 dark:text-slate-600" />
          ) : (
            <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
          )}
          <h2 className="mt-3 text-base font-bold text-[#0F2547] dark:text-white">
            {tab === 'bookmarked'
              ? lang === 'hi'
                ? 'अभी कोई प्रश्न बुकमार्क नहीं है'
                : 'No Daroga bookmarks saved yet'
              : lang === 'hi'
              ? 'गलत प्रश्न सूची खाली है'
              : 'Your incorrect revision queue is clear'}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === 'hi'
              ? 'MCQ अभ्यास के दौरान किसी भी प्रश्न को सहेजकर यहाँ कभी भी पुनरावृत्ति करें।'
              : 'Bookmark questions during Daroga MCQ practice or revisit missed ones here.'}
          </p>
          <Link
            to="/daroga/practice"
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700"
          >
            {lang === 'hi' ? 'अभ्यास पर जाएँ' : 'Go to Daroga Practice'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((q) => {
            const sub = DAROGA_SYLLABUS.find((s) => s.id === q.subjectId);
            const revealed = revealedIds.includes(q.id);
            const isSaved = state.bookmarkedIds.includes(q.id);
            return (
              <article key={q.id} className="pz-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold">
                    <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                      {sub?.shortTitle[lang] || q.subjectId}
                    </span>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 uppercase text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      {q.difficulty}
                    </span>
                    {tab === 'incorrect' && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300">
                        <XCircle className="h-3 w-3" /> Needs Revision
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleBookmark(q.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:border-rose-300 hover:text-rose-600 dark:border-slate-700 dark:text-slate-300"
                    >
                      {isSaved ? <Trash2 className="h-3 w-3" /> : <Bookmark className="h-3 w-3" />}
                      {isSaved ? (lang === 'hi' ? 'हटाएँ' : 'Remove') : lang === 'hi' ? 'सहेजें' : 'Save'}
                    </button>
                    <Link
                      to={`/daroga/practice?subject=${q.subjectId}`}
                      className="rounded-lg bg-violet-50 px-2.5 py-1 text-[11px] font-bold text-violet-700 hover:bg-violet-100 dark:bg-violet-950/50 dark:text-violet-300"
                    >
                      {lang === 'hi' ? 'विषय अभ्यास' : 'Practice Subject'}
                    </Link>
                  </div>
                </div>

                <h3 className={`mt-3 text-sm font-bold text-[#0F2547] dark:text-white ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {q.questionText[lang]}
                </h3>

                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                    const isCorrectOpt = revealed && opt === q.correctOption;
                    return (
                      <div
                        key={opt}
                        className={`rounded-xl border px-3 py-2 text-xs ${
                          isCorrectOpt
                            ? 'border-emerald-500 bg-emerald-50 font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200'
                        }`}
                      >
                        <span className="mr-1.5 font-extrabold">{opt}.</span>
                        {q.options[opt][lang]}
                      </div>
                    );
                  })}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => toggleReveal(q.id)}
                    className="rounded-lg bg-[#0F2547] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1E3A6E] dark:bg-violet-600 dark:hover:bg-violet-700"
                  >
                    {revealed
                      ? lang === 'hi'
                        ? 'उत्तर छिपाएँ'
                        : 'Hide Answer'
                      : lang === 'hi'
                      ? 'उत्तर व व्याख्या देखें'
                      : 'Show Answer & Explanation'}
                  </button>
                  <span className="text-[10px] text-slate-400">Source: {q.sourceRef}</span>
                </div>

                {revealed && (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                    <strong>{lang === 'hi' ? 'सही उत्तर:' : 'Correct:'} {q.correctOption}</strong> — {q.explanation[lang]}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
