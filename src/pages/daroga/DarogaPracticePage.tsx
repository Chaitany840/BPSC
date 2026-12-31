import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Bookmark, CheckCircle2, ChevronLeft, ChevronRight, Flag, RotateCcw, Shuffle, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_QUESTION_BANK } from '@/data/daroga';
import { DAROGA_SYLLABUS } from '@/data/daroga/syllabus';
import { Difficulty, OptionKey } from '@/types';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export const DarogaPracticePage: React.FC = () => {
  const { prefs } = useApp();
  const { state, recordAttempt, toggleBookmark, reportQuestion } = useDaroga();
  const [searchParams] = useSearchParams();
  const lang = prefs.language;

  const [subjectFilter, setSubjectFilter] = useState(searchParams.get('subject') || 'all');
  const [difficultyFilter, setDifficultyFilter] = useState<Difficulty | 'all'>('all');
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Record<string, OptionKey>>({});
  const [submitted, setSubmitted] = useState<Record<string, boolean>>({});
  const [qStart, setQStart] = useState(Date.now());
  const [reportOpen, setReportOpen] = useState(false);
  const [reportText, setReportText] = useState('');
  const [reportDone, setReportDone] = useState(false);

  const pool = useMemo(() => {
    const filtered = DAROGA_QUESTION_BANK.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
    if (shuffleSeed === 0) return filtered;
    const copy = [...filtered];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(((Math.sin(shuffleSeed * (i + 1) * 997) + 1) / 2) * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [subjectFilter, difficultyFilter, shuffleSeed]);

  useEffect(() => {
    setIndex(0);
    setQStart(Date.now());
  }, [subjectFilter, difficultyFilter, shuffleSeed]);

  const current = pool[index];
  const currentPick = current ? selected[current.id] : undefined;
  const isSubmitted = current ? Boolean(submitted[current.id]) : false;
  const isBookmarked = current ? state.bookmarkedIds.includes(current.id) : false;

  const handleSubmit = () => {
    if (!current || !currentPick || isSubmitted) return;
    const spent = Math.max(1, Math.round((Date.now() - qStart) / 1000));
    setSubmitted((prev) => ({ ...prev, [current.id]: true }));
    recordAttempt({
      questionId: current.id,
      subjectId: current.subjectId,
      chapterId: current.chapterId,
      topicId: current.topicId,
      selectedOption: currentPick,
      correctOption: current.correctOption,
      isCorrect: currentPick === current.correctOption,
      timeSpentSec: spent,
    });
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!current || reportText.trim().length < 5) return;
    reportQuestion(current.id, 'other', reportText.trim());
    setReportText('');
    setReportDone(true);
    setTimeout(() => {
      setReportOpen(false);
      setReportDone(false);
    }, 1000);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'बिहार दरोगा MCQ अभ्यास' : 'Bihar Daroga MCQ Practice'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {pool.length} {lang === 'hi' ? 'द्विभाषी प्रश्न • सबमिट करने से पहले उत्तर कभी नहीं दिखाया जाता' : 'bilingual questions • Correct answers never revealed before submission'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">{lang === 'hi' ? 'सभी विषय' : 'All Subjects'}</option>
            {DAROGA_SYLLABUS.map((s) => (
              <option key={s.id} value={s.id}>{s.shortTitle[lang]}</option>
            ))}
          </select>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as Difficulty | 'all')}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">{lang === 'hi' ? 'सभी स्तर' : 'All Levels'}</option>
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
          <button
            type="button"
            onClick={() => setShuffleSeed((s) => s + 1)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <Shuffle className="h-3.5 w-3.5" />
            Shuffle
          </button>
        </div>
      </div>

      {!current ? (
        <div className="pz-card p-10 text-center">
          <p className="text-sm text-slate-500">No questions match the selected filter.</p>
          <button type="button" onClick={() => { setSubjectFilter('all'); setDifficultyFilter('all'); }} className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white">
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          <div className="pz-card space-y-5 p-6 lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-lg bg-violet-100 px-2.5 py-1 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                  Q {index + 1} / {pool.length}
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">{current.id}</span>
                <span className="rounded-lg bg-amber-100 px-2.5 py-1 uppercase text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">{current.difficulty}</span>
                <span className="rounded-lg bg-emerald-100 px-2.5 py-1 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">Original Practice</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBookmark(current.id)}
                  className={`rounded-lg border p-2 transition ${isBookmarked ? 'border-amber-400 bg-amber-50 text-amber-600 dark:bg-amber-950/40' : 'border-slate-200 text-slate-500 dark:border-slate-700'}`}
                  aria-label="Bookmark question"
                >
                  <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen((v) => !v)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:text-rose-600 dark:border-slate-700"
                  aria-label="Report question"
                >
                  <Flag className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className={`whitespace-pre-line text-base font-bold leading-relaxed text-[#0F2547] dark:text-white ${lang === 'hi' ? 'font-hi' : ''}`}>
              {current.questionText[lang]}
            </div>

            <div className="space-y-2.5">
              {OPTION_KEYS.map((key) => {
                const picked = currentPick === key;
                const isRight = key === current.correctOption;
                let style = 'border-slate-200 hover:border-violet-400 dark:border-slate-700';
                if (isSubmitted) {
                  if (isRight) style = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200';
                  else if (picked) style = 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/40 dark:text-rose-200';
                } else if (picked) {
                  style = 'border-violet-600 bg-violet-50 text-violet-950 dark:bg-violet-950/40 dark:text-violet-100';
                }
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isSubmitted}
                    onClick={() => setSelected((prev) => ({ ...prev, [current.id]: key }))}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-medium transition ${style}`}
                  >
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                      {key}
                    </span>
                    <span className="flex-1">{current.options[key][lang]}</span>
                    {isSubmitted && isRight && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                    {isSubmitted && picked && !isRight && <XCircle className="h-5 w-5 text-rose-600" />}
                  </button>
                );
              })}
            </div>

            {isSubmitted && (
              <div className={`rounded-xl border p-4 text-sm ${currentPick === current.correctOption ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900 dark:bg-emerald-950/30' : 'border-rose-200 bg-rose-50/70 dark:border-rose-900 dark:bg-rose-950/30'}`}>
                <div className="font-extrabold">
                  {currentPick === current.correctOption
                    ? lang === 'hi' ? 'सही उत्तर!' : 'Correct Answer!'
                    : `${lang === 'hi' ? 'गलत उत्तर। सही विकल्प:' : 'Incorrect. Correct option:'} ${current.correctOption}`}
                </div>
                <p className="mt-2 leading-relaxed text-slate-700 dark:text-slate-200">{current.explanation[lang]}</p>
                <p className="mt-2 text-xs text-slate-500">Source: {current.sourceRef}</p>
              </div>
            )}

            {reportOpen && (
              <form onSubmit={handleReportSubmit} className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900 dark:bg-amber-950/20">
                <div className="text-xs font-bold text-amber-800 dark:text-amber-300">Report issue with {current.id}</div>
                <textarea
                  value={reportText}
                  onChange={(e) => setReportText(e.target.value)}
                  placeholder="Describe the error or typo..."
                  className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  rows={2}
                />
                <button type="submit" className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white">
                  {reportDone ? 'Reported!' : 'Submit Report'}
                </button>
              </form>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <div className="flex gap-2">
                <button type="button" disabled={index === 0} onClick={() => { setIndex((i) => i - 1); setQStart(Date.now()); }} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold disabled:opacity-40 dark:border-slate-700">
                  <ChevronLeft className="h-4 w-4" /> Prev
                </button>
                <button type="button" disabled={isSubmitted || !currentPick} onClick={() => setSelected((p) => { const c = { ...p }; delete c[current.id]; return c; })} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold disabled:opacity-40 dark:border-slate-700">
                  <RotateCcw className="h-3.5 w-3.5" /> Clear
                </button>
              </div>
              <div className="flex gap-2">
                {!isSubmitted ? (
                  <button type="button" disabled={!currentPick} onClick={handleSubmit} className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-40">
                    {lang === 'hi' ? 'उत्तर सबमिट करें' : 'Submit Answer'}
                  </button>
                ) : (
                  <button type="button" disabled={index >= pool.length - 1} onClick={() => { setIndex((i) => i + 1); setQStart(Date.now()); }} className="inline-flex items-center gap-1 rounded-xl bg-violet-600 px-5 py-2 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-40">
                    Next <ChevronRight className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          <aside className="pz-card h-fit p-4">
            <div className="mb-3 text-xs font-extrabold uppercase tracking-wider text-slate-500">Question Palette</div>
            <div className="grid grid-cols-5 gap-1.5">
              {pool.map((q, i) => {
                const sub = submitted[q.id];
                const ok = sub && selected[q.id] === q.correctOption;
                let cls = 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300';
                if (sub) cls = ok ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white';
                else if (selected[q.id]) cls = 'bg-violet-200 text-violet-900 dark:bg-violet-900 dark:text-violet-100';
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => { setIndex(i); setQStart(Date.now()); }}
                    className={`rounded-lg py-1.5 text-xs font-bold transition ${cls} ${i === index ? 'ring-2 ring-violet-600 ring-offset-1 dark:ring-offset-slate-900' : ''}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
