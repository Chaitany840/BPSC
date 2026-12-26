import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Clock, History, ShieldAlert, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getQuestionById } from '@/data/questions';
import { getSubjectById, SUBJECTS } from '@/data/syllabus';
import { formatDuration, relativeDateLabel } from '@/utils/format';
import { DifficultyBadge } from '@/components/Badge';

export const HistoryPage: React.FC = () => {
  const { prefs, userState } = useApp();
  const lang = prefs.language;

  const [tab, setTab] = useState<'attempts' | 'sessions' | 'reports'>('attempts');
  const [statusFilter, setStatusFilter] = useState<'all' | 'correct' | 'incorrect'>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');

  const filteredAttempts = useMemo(() => {
    return userState.attempts.filter((a) => {
      if (statusFilter === 'correct' && !a.isCorrect) return false;
      if (statusFilter === 'incorrect' && a.isCorrect) return false;
      if (subjectFilter !== 'all' && a.subjectId !== subjectFilter) return false;
      return true;
    });
  }, [userState.attempts, statusFilter, subjectFilter]);

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FA] px-3 py-1 text-xs font-semibold text-[#1E3A6E] dark:bg-blue-950/60 dark:text-blue-300">
          <History className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'स्थानीय रूप से सहेजा गया डेटा' : 'Locally Persisted History'}
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F2547] dark:text-white sm:text-3xl">
          {lang === 'hi' ? 'अभ्यास इतिहास' : 'Practice History'}
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            {
              id: 'attempts',
              label: {
                en: `Attempted Questions (${userState.attempts.length})`,
                hi: `हल किए गए प्रश्न (${userState.attempts.length})`,
              },
            },
            {
              id: 'sessions',
              label: {
                en: `Practice Sessions (${userState.sessions.length})`,
                hi: `अभ्यास सत्र (${userState.sessions.length})`,
              },
            },
            {
              id: 'reports',
              label: {
                en: `Reported Issues (${userState.reports.length})`,
                hi: `दर्ज रिपोर्ट (${userState.reports.length})`,
              },
            },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold transition sm:text-sm ${
              tab === t.id
                ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-[#0D1E38] dark:text-slate-300'
            }`}
          >
            {t.label[lang]}
          </button>
        ))}
      </div>

      {tab === 'attempts' && (
        <div className="space-y-4">
          <div className="pz-card flex flex-wrap items-center gap-3 p-4">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'correct' | 'incorrect')}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">{lang === 'hi' ? 'सभी उत्तर' : 'All Status'}</option>
              <option value="correct">{lang === 'hi' ? 'केवल सही' : 'Correct Only'}</option>
              <option value="incorrect">{lang === 'hi' ? 'केवल गलत' : 'Incorrect Only'}</option>
            </select>

            <select
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">{lang === 'hi' ? 'सभी विषय' : 'All Subjects'}</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortTitle[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-3">
            {filteredAttempts.length === 0 ? (
              <div className="pz-card py-12 text-center text-sm text-slate-500">
                {lang === 'hi' ? 'कोई रिकॉर्ड नहीं मिला।' : 'No matching attempts found.'}
              </div>
            ) : (
              filteredAttempts.map((a) => {
                const q = getQuestionById(a.questionId);
                const sub = getSubjectById(a.subjectId);
                if (!q) return null;
                return (
                  <div key={a.id} className="pz-card flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                    <div className="shrink-0">
                      {a.isCorrect ? (
                        <CheckCircle2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <XCircle className="h-5 w-5 text-rose-600 dark:text-rose-400" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold text-[#1E3A6E] dark:text-blue-300">
                          {q.id}
                        </span>
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {sub?.shortTitle[lang]}
                        </span>
                        <DifficultyBadge difficulty={a.difficulty} lang={lang} />
                        <span className="text-[11px] text-slate-400">
                          {relativeDateLabel(a.attemptedAt, lang)}
                        </span>
                      </div>
                      <p className={`text-sm font-medium text-[#0B1B33] dark:text-slate-100 ${lang === 'hi' ? 'font-hi' : ''}`}>
                        {q.questionText[lang]}
                      </p>
                      <div className="flex flex-wrap gap-3 text-xs">
                        <span>
                          {lang === 'hi' ? 'आपका विकल्प:' : 'Your answer:'}{' '}
                          <strong
                            className={
                              a.isCorrect
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-rose-600 dark:text-rose-400'
                            }
                          >
                            {a.selectedOption}
                          </strong>
                        </span>
                        <span>
                          {lang === 'hi' ? 'सही उत्तर:' : 'Correct:'}{' '}
                          <strong className="text-emerald-600 dark:text-emerald-400">
                            {a.correctOption}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1 text-slate-500">
                          <Clock className="h-3 w-3" />
                          {formatDuration(a.timeSpentSec, lang)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {tab === 'sessions' && (
        <div className="grid gap-3 md:grid-cols-2">
          {userState.sessions.length === 0 ? (
            <div className="pz-card col-span-full py-12 text-center text-sm text-slate-500">
              {lang === 'hi' ? 'अभी तक कोई सत्र पूरा नहीं हुआ।' : 'No completed practice sessions yet.'}
            </div>
          ) : (
            userState.sessions.map((s) => (
              <div key={s.id} className="pz-card flex flex-col justify-between gap-3 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-bold text-[#0F2547] dark:text-white">{s.title}</h3>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {relativeDateLabel(s.completedAt, lang)} • {s.mode.toUpperCase()} •{' '}
                      {formatDuration(s.durationSec, lang)}
                    </p>
                  </div>
                  <span
                    className={`rounded-xl px-3 py-1.5 text-sm font-extrabold ${
                      s.accuracy >= 75
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : s.accuracy >= 50
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {s.accuracy}%
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  <span>
                    {lang === 'hi'
                      ? `${s.correct} सही • ${s.incorrect} गलत • ${s.totalQuestions} कुल`
                      : `${s.correct} correct • ${s.incorrect} incorrect • ${s.totalQuestions} total`}
                  </span>
                  <Link
                    to={`/subjects/${s.subjectId}`}
                    className="font-semibold text-[#E86C1A] hover:underline"
                  >
                    {lang === 'hi' ? 'विषय खोलें →' : 'Open Subject →'}
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {userState.reports.length === 0 ? (
            <div className="pz-card py-12 text-center text-sm text-slate-500">
              {lang === 'hi'
                ? 'आपने अभी तक किसी प्रश्न की रिपोर्ट नहीं की है।'
                : 'No question issues reported yet.'}
            </div>
          ) : (
            userState.reports.map((r) => (
              <div key={r.id} className="pz-card flex items-start gap-3 p-4">
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <strong className="text-[#0F2547] dark:text-white">{r.questionId}</strong>
                    <span className="rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                      {r.reason.replace('_', ' ')}
                    </span>
                    <span className="text-slate-400">{relativeDateLabel(r.reportedAt, lang)}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.details}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
