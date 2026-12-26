import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
} from 'recharts';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  MinusCircle,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getQuestionById } from '@/data/questions';
import { getSubjectById, getTopicPath } from '@/data/syllabus';
import {
  computeNegativeLabel,
  formatDuration,
  OPTION_KEYS,
  relativeDateLabel,
} from '@/utils/format';
import { BookmarkButton } from '@/components/BookmarkButton';
import { DifficultyBadge } from '@/components/Badge';

export const MockTestResultPage: React.FC = () => {
  const { resultId } = useParams<{ resultId: string }>();
  const { prefs, userState, getMockResultById } = useApp();
  const lang = prefs.language;

  const [solutionFilter, setSolutionFilter] = useState<'all' | 'correct' | 'incorrect' | 'unattempted'>('all');

  const result = resultId ? getMockResultById(resultId) : undefined;

  const comparisonData = useMemo(() => {
    return [...userState.mockResults]
      .reverse()
      .slice(-8)
      .map((r, i) => ({
        label: `#${i + 1}`,
        title: r.title,
        percentage: Math.max(0, r.percentage),
        accuracy: r.accuracy,
      }));
  }, [userState.mockResults]);

  const previousResult = useMemo(() => {
    if (!result) return undefined;
    const idx = userState.mockResults.findIndex((r) => r.id === result.id);
    return idx >= 0 ? userState.mockResults[idx + 1] : undefined;
  }, [userState.mockResults, result]);

  if (!result) {
    return (
      <div className="pz-card mx-auto max-w-md p-10 text-center">
        <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">Result Not Found</h2>
        <Link to="/mock-tests" className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F2547] px-4 py-2 text-sm font-semibold text-white">
          <ArrowLeft className="h-4 w-4" />
          Back to Mock Tests
        </Link>
      </div>
    );
  }

  const subjectChartData = result.subjectBreakdown.map((sb) => ({
    name: getSubjectById(sb.subjectId)?.shortTitle[lang] ?? sb.subjectId,
    marks: sb.marks,
    max: sb.maxMarks,
    accuracy: sb.accuracy,
  }));

  const deltaMarks = previousResult ? result.percentage - previousResult.percentage : null;

  const detailedQuestions = result.questionIds
    .map((id, idx) => {
      const q = getQuestionById(id);
      if (!q) return null;
      const ans = result.responses[id];
      const status: 'correct' | 'incorrect' | 'unattempted' = !ans
        ? 'unattempted'
        : ans === q.correctOption
        ? 'correct'
        : 'incorrect';
      return { q, idx, ans, status };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .filter((x) => solutionFilter === 'all' || x.status === solutionFilter);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2547] via-[#163361] to-[#1E3A6E] p-6 text-white shadow-lg">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E86C1A]">
              <Trophy className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-blue-200">
                <span>{result.type.toUpperCase()} MOCK</span>
                <span>•</span>
                <span>{relativeDateLabel(result.completedAt, lang)}</span>
                {result.autoSubmitted && (
                  <span className="rounded bg-amber-500/30 px-2 py-0.5 text-[10px] font-bold text-amber-200">
                    AUTO-SUBMITTED
                  </span>
                )}
              </div>
              <h1 className="mt-1 text-2xl font-extrabold">{result.title}</h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              to="/mock-tests"
              className="rounded-xl border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold text-white hover:bg-white/20"
            >
              {lang === 'hi' ? 'अन्य मॉक दें' : 'Take Another Mock'}
            </Link>
            <Link
              to="/analytics"
              className="rounded-xl bg-[#E86C1A] px-4 py-2 text-xs font-bold text-white hover:bg-[#D65B12]"
            >
              {lang === 'hi' ? 'प्रदर्शन विश्लेषण' : 'Full Analytics'}
            </Link>
          </div>
        </div>
      </div>

      {/* Score Summary KPI Grid */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        <ScoreBox label={lang === 'hi' ? 'कुल अंक' : 'Total Marks'} value={`${result.totalMarks}/${result.maxMarks}`} sub={`${result.percentage}%`} accent="text-[#0F2547] dark:text-white" />
        <ScoreBox label={lang === 'hi' ? 'सही उत्तर' : 'Correct'} value={String(result.correct)} sub={`+${result.correct}`} accent="text-emerald-600 dark:text-emerald-400" />
        <ScoreBox label={lang === 'hi' ? 'गलत उत्तर' : 'Incorrect'} value={String(result.incorrect)} sub={`-${result.negativeDeducted} (${computeNegativeLabel(result.negativeMark)})`} accent="text-rose-600 dark:text-rose-400" />
        <ScoreBox label={lang === 'hi' ? 'अनुत्तरित' : 'Unattempted'} value={String(result.unattempted)} sub="0 marks" accent="text-slate-600 dark:text-slate-300" />
        <ScoreBox label={lang === 'hi' ? 'सटीकता' : 'Accuracy'} value={`${result.accuracy}%`} sub={`${result.attempted}/${result.totalQuestions} att.`} accent="text-[#E86C1A]" />
        <ScoreBox label={lang === 'hi' ? 'लिया गया समय' : 'Time Taken'} value={formatDuration(result.timeTakenSec, lang)} sub={`of ${Math.round(result.durationLimitSec / 60)}m`} accent="text-blue-600 dark:text-blue-400" />
      </div>

      {/* Charts: Subject-wise Score + Previous Attempts Comparison */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="pz-card p-5">
          <h2 className="mb-1 text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'विषय-वार सटीकता (%)' : 'Subject-wise Accuracy (%)'}
          </h2>
          <p className="mb-4 text-xs text-slate-500">
            {lang === 'hi' ? 'इस मॉक टेस्ट में प्रत्येक विषय का प्रदर्शन' : 'Performance across subjects included in this attempt'}
          </p>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChartData} margin={{ top: 5, right: 5, left: -18, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} angle={-25} textAnchor="end" interval={0} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Accuracy %" fill="#1E3A6E" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="pz-card p-5">
          <div className="mb-4 flex items-start justify-between gap-2">
            <div>
              <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
                {lang === 'hi' ? 'पिछले प्रयासों से तुलना' : 'Comparison with Previous Attempts'}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'hi' ? 'हाल के मॉक टेस्ट में स्कोर व सटीकता प्रवृत्ति' : 'Score percentage & accuracy trend across your mock history'}
              </p>
            </div>
            {deltaMarks !== null && (
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                  deltaMarks >= 0
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                }`}
              >
                <TrendingUp className="h-3.5 w-3.5" />
                {deltaMarks >= 0 ? '+' : ''}
                {deltaMarks.toFixed(1)}%
              </span>
            )}
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={comparisonData} margin={{ top: 5, right: 10, left: -18, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Line type="monotone" dataKey="percentage" name="Score %" stroke="#E86C1A" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#1E3A6E" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Subject-wise & Topic-wise Tables */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="pz-card p-5">
          <h2 className="mb-3 text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'विषय-वार स्कोर तालिका' : 'Subject-wise Score Breakdown'}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 uppercase text-slate-500 dark:border-slate-800">
                  <th className="py-2">{lang === 'hi' ? 'विषय' : 'Subject'}</th>
                  <th className="py-2 text-center">✓ / ✗ / –</th>
                  <th className="py-2 text-right">{lang === 'hi' ? 'अंक' : 'Marks'}</th>
                  <th className="py-2 text-right">{lang === 'hi' ? 'सटीकता' : 'Acc.'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.subjectBreakdown.map((sb) => (
                  <tr key={sb.subjectId}>
                    <td className="py-2.5 font-semibold text-[#0F2547] dark:text-slate-200">
                      {getSubjectById(sb.subjectId)?.shortTitle[lang] ?? sb.subjectId}
                    </td>
                    <td className="py-2.5 text-center">
                      <span className="text-emerald-600">{sb.correct}</span> /{' '}
                      <span className="text-rose-600">{sb.incorrect}</span> /{' '}
                      <span className="text-slate-400">{sb.unattempted}</span>
                    </td>
                    <td className="py-2.5 text-right font-bold">
                      {sb.marks}/{sb.maxMarks}
                    </td>
                    <td className="py-2.5 text-right font-bold text-[#E86C1A]">{sb.accuracy}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="pz-card p-5">
          <h2 className="mb-3 text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'उप-विषय-वार प्रदर्शन' : 'Topic-wise Score Breakdown'}
          </h2>
          <div className="max-h-72 overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-white dark:bg-[#0D1E38]">
                <tr className="border-b border-slate-100 uppercase text-slate-500 dark:border-slate-800">
                  <th className="py-2">{lang === 'hi' ? 'उप-विषय' : 'Topic'}</th>
                  <th className="py-2 text-center">✓ / ✗</th>
                  <th className="py-2 text-right">{lang === 'hi' ? 'सटीकता' : 'Acc.'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {result.topicBreakdown.map((tb) => {
                  const ref = getTopicPath(tb.topicId);
                  return (
                    <tr key={tb.topicId}>
                      <td className="py-2.5 pr-2 font-medium text-[#0B1B33] dark:text-slate-200">
                        {ref?.topic.title[lang] ?? tb.topicId}
                      </td>
                      <td className="py-2.5 text-center">
                        <span className="text-emerald-600">{tb.correct}</span> /{' '}
                        <span className="text-rose-600">{tb.incorrect}</span>
                      </td>
                      <td className="py-2.5 text-right font-bold">{tb.accuracy}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Detailed Solutions */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'विस्तृत हल एवं व्याख्याएँ' : 'Detailed Question-by-Question Solutions'}
          </h2>
          <div className="flex flex-wrap gap-2">
            {(['all', 'correct', 'incorrect', 'unattempted'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setSolutionFilter(f)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-bold capitalize transition ${
                  solutionFilter === f
                    ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                    : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {detailedQuestions.map(({ q, idx, ans, status }) => (
            <div key={q.id} className="pz-card space-y-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-[#0F2547] px-2.5 py-0.5 text-xs font-bold text-white">
                    Q{idx + 1}
                  </span>
                  {status === 'correct' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Correct (+1)
                    </span>
                  )}
                  {status === 'incorrect' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                      <XCircle className="h-3.5 w-3.5" /> Incorrect ({computeNegativeLabel(result.negativeMark)})
                    </span>
                  )}
                  {status === 'unattempted' && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                      <MinusCircle className="h-3.5 w-3.5" /> Unattempted (0)
                    </span>
                  )}
                  <DifficultyBadge difficulty={q.difficulty} lang={lang} />
                </div>
                <BookmarkButton questionId={q.id} />
              </div>

              <p className={`whitespace-pre-line text-sm font-semibold text-[#0B1B33] dark:text-slate-100 sm:text-[15px] ${lang === 'hi' ? 'font-hi' : ''}`}>
                {q.questionText[lang]}
              </p>

              <div className="grid gap-2 sm:grid-cols-2">
                {OPTION_KEYS.map((key) => {
                  const isAns = key === q.correctOption;
                  const isChosen = key === ans;
                  return (
                    <div
                      key={key}
                      className={`rounded-xl border px-3 py-2 text-xs sm:text-sm ${
                        isAns
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-200'
                          : isChosen && !isAns
                          ? 'border-rose-500 bg-rose-50 text-rose-900 dark:bg-rose-950/50 dark:text-rose-200'
                          : 'border-slate-200/70 bg-slate-50/40 text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400'
                      }`}
                    >
                      <strong>{key}.</strong> {q.options[key][lang]}
                    </div>
                  );
                })}
              </div>

              <div className="space-y-2 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-700 dark:bg-slate-900/70 dark:text-slate-300 sm:text-sm">
                <p className={lang === 'hi' ? 'font-hi' : ''}>
                  <strong>{lang === 'hi' ? 'व्याख्या: ' : 'Explanation: '}</strong>
                  {q.explanation[lang]}
                </p>
                <div className="flex items-start gap-1.5 text-xs text-[#0F2547] dark:text-blue-200">
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E86C1A]" />
                  <span>{q.additionalFacts[lang]}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                  <BookOpen className="h-3 w-3" /> {q.sourceRef}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const ScoreBox: React.FC<{ label: string; value: string; sub: string; accent: string }> = ({
  label,
  value,
  sub,
  accent,
}) => (
  <div className="pz-card p-4 text-center">
    <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">{label}</div>
    <div className={`mt-1 text-xl font-extrabold ${accent}`}>{value}</div>
    <div className="mt-0.5 text-[11px] text-slate-400">{sub}</div>
  </div>
);
