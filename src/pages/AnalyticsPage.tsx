import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Clock,
  Search,
  Target,
  TrendingUp,
  Trophy,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SUBJECTS, getTopicPath } from '@/data/syllabus';
import {
  buildDailySeries,
  buildMonthlySeries,
  buildWeeklySeries,
  computeOverallStats,
  formatDuration,
} from '@/utils/format';

export const AnalyticsPage: React.FC = () => {
  const { prefs, userState } = useApp();
  const lang = prefs.language;

  const [granularity, setGranularity] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [topicSearch, setTopicSearch] = useState('');

  const overall = useMemo(() => computeOverallStats(userState.attempts), [userState.attempts]);

  const progressData = useMemo(() => {
    if (granularity === 'daily') return buildDailySeries(userState.attempts, 14);
    if (granularity === 'weekly') return buildWeeklySeries(userState.attempts);
    return buildMonthlySeries(userState.attempts, 6);
  }, [userState.attempts, granularity]);

  const subjectPerf = useMemo(() => {
    return SUBJECTS.map((sub) => {
      const list = userState.attempts.filter((a) => a.subjectId === sub.id);
      const attempted = list.length;
      const correct = list.filter((a) => a.isCorrect).length;
      const minutes = Math.round(list.reduce((acc, a) => acc + a.timeSpentSec, 0) / 60);
      const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
      return {
        id: sub.id,
        name: sub.shortTitle[lang],
        fullTitle: sub.title[lang],
        accent: sub.accentColor,
        attempted,
        correct,
        incorrect: attempted - correct,
        accuracy,
        minutes,
      };
    });
  }, [userState.attempts, lang]);

  const attemptedSubjects = subjectPerf.filter((s) => s.attempted > 0);
  const strongSubjects = [...attemptedSubjects]
    .filter((s) => s.accuracy >= 70)
    .sort((a, b) => b.accuracy - a.accuracy);
  const weakSubjects = [...attemptedSubjects]
    .filter((s) => s.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy);

  const mockHistoryData = useMemo(() => {
    return [...userState.mockResults]
      .reverse()
      .map((r, i) => ({
        label: `#${i + 1}`,
        title: r.title,
        percentage: Math.max(0, r.percentage),
        accuracy: r.accuracy,
      }));
  }, [userState.mockResults]);

  const topicRows = useMemo(() => {
    const map = new Map<string, { attempted: number; correct: number; seconds: number }>();
    for (const a of userState.attempts) {
      const cur = map.get(a.topicId) ?? { attempted: 0, correct: 0, seconds: 0 };
      cur.attempted += 1;
      if (a.isCorrect) cur.correct += 1;
      cur.seconds += a.timeSpentSec;
      map.set(a.topicId, cur);
    }
    const q = topicSearch.trim().toLowerCase();
    return Array.from(map.entries())
      .map(([topicId, st]) => {
        const ref = getTopicPath(topicId);
        const accuracy = Math.round((st.correct / st.attempted) * 100);
        return {
          topicId,
          ref,
          topicName: ref?.topic.title[lang] ?? topicId,
          subjectName: ref?.subject.shortTitle[lang] ?? '',
          ...st,
          accuracy,
        };
      })
      .filter(
        (r) =>
          !q ||
          r.topicName.toLowerCase().includes(q) ||
          r.subjectName.toLowerCase().includes(q)
      )
      .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);
  }, [userState.attempts, topicSearch, lang]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FA] px-3 py-1 text-xs font-semibold text-[#1E3A6E] dark:bg-blue-950/60 dark:text-blue-300">
          <BarChart3 className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'विस्तृत डेटा विश्लेषण' : 'Interactive Recharts Insights'}
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F2547] dark:text-white sm:text-3xl">
          {lang === 'hi' ? 'प्रदर्शन विश्लेषण (Analytics)' : 'Performance Analytics'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {lang === 'hi'
            ? 'दैनिक, साप्ताहिक एवं मासिक प्रगति, विषय-वार ताकत-कमजोरी और मॉक स्कोर इतिहास।'
            : 'Track daily, weekly, and monthly trends, identify weak and strong subjects, and monitor mock exam progression.'}
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <Kpi icon={TrendingUp} label={lang === 'hi' ? 'कुल हल प्रश्न' : 'Total Attempted'} value={String(overall.total)} bg="bg-[#EBF2FA] text-[#1E3A6E] dark:bg-blue-950 dark:text-blue-300" />
        <Kpi icon={Target} label={lang === 'hi' ? 'समग्र सटीकता' : 'Overall Accuracy'} value={`${overall.accuracy}%`} bg="bg-[#FFF5ED] text-[#E86C1A] dark:bg-[#E86C1A]/20 dark:text-[#F28838]" />
        <Kpi icon={Trophy} label={lang === 'hi' ? 'पूर्ण मॉक टेस्ट' : 'Mock Tests Taken'} value={String(userState.mockResults.length)} bg="bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" />
        <Kpi icon={Clock} label={lang === 'hi' ? 'कुल अध्ययन समय' : 'Total Study Time'} value={formatDuration(userState.totalStudySeconds, lang)} bg="bg-purple-50 text-purple-700 dark:bg-purple-950 dark:text-purple-300" />
      </div>

      {/* Daily / Weekly / Monthly Progress Chart */}
      <div className="pz-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? 'प्रगति प्रवृत्ति (Progress Trend)' : 'Practice Progress Trend'}
            </h2>
            <p className="text-xs text-slate-500">
              {granularity === 'daily'
                ? 'Last 14 days'
                : granularity === 'weekly'
                ? 'Last 6 weeks'
                : 'Last 6 months'}
            </p>
          </div>
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
            {(['daily', 'weekly', 'monthly'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => setGranularity(g)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold capitalize transition ${
                  granularity === g
                    ? 'bg-[#0F2547] text-white dark:bg-[#E86C1A]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {g === 'daily'
                  ? lang === 'hi' ? 'दैनिक' : 'Daily'
                  : g === 'weekly'
                  ? lang === 'hi' ? 'साप्ताहिक' : 'Weekly'
                  : lang === 'hi' ? 'मासिक' : 'Monthly'}
              </button>
            ))}
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={progressData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="anaAtt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1E3A6E" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#1E3A6E" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="anaCor" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#E86C1A" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#E86C1A" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
              <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
              <Tooltip />
              <Area type="monotone" dataKey="attempted" name="Attempted" stroke="#1E3A6E" strokeWidth={2.5} fill="url(#anaAtt)" />
              <Area type="monotone" dataKey="correct" name="Correct" stroke="#E86C1A" strokeWidth={2.5} fill="url(#anaCor)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Subject-wise Accuracy + Study Time */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="pz-card p-5">
          <h2 className="mb-1 text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'विषय-वार सटीकता (%)' : 'Subject-wise Accuracy (%)'}
          </h2>
          <p className="mb-4 text-xs text-slate-500">All 12 BPSC subjects</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerf} margin={{ top: 5, right: 8, left: -16, bottom: 38 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} angle={-32} textAnchor="end" interval={0} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                <Tooltip />
                <Bar dataKey="accuracy" name="Accuracy %" radius={[6, 6, 0, 0]} maxBarSize={28}>
                  {subjectPerf.map((s) => (
                    <Cell key={s.id} fill={s.attempted === 0 ? '#cbd5e1' : s.accent} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="pz-card p-5">
          <h2 className="mb-1 text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'विषय-वार अध्ययन समय (मिनट)' : 'Study Time by Subject (Minutes)'}
          </h2>
          <p className="mb-4 text-xs text-slate-500">Recorded across practice & mock attempts</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectPerf} margin={{ top: 5, right: 8, left: -16, bottom: 38 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} angle={-32} textAnchor="end" interval={0} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="minutes" name="Minutes" fill="#0E7490" radius={[6, 6, 0, 0]} maxBarSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Strong vs Weak Subjects + Mock Score History */}
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="pz-card p-5">
          <div className="mb-3 flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
            <Award className="h-5 w-5" />
            <h2 className="text-base font-bold">
              {lang === 'hi' ? 'मजबूत विषय (Strong)' : 'Strong Subjects'}
            </h2>
          </div>
          {strongSubjects.length === 0 ? (
            <p className="py-6 text-xs text-slate-500">No subjects above 70% yet.</p>
          ) : (
            <div className="space-y-2.5">
              {strongSubjects.map((s) => (
                <Link
                  key={s.id}
                  to={`/subjects/${s.id}`}
                  className="flex items-center justify-between rounded-xl border border-emerald-100 bg-emerald-50/50 px-3.5 py-2.5 text-sm transition hover:bg-emerald-50 dark:border-emerald-900/50 dark:bg-emerald-950/25"
                >
                  <div>
                    <div className="font-bold text-[#0F2547] dark:text-slate-100">{s.name}</div>
                    <div className="text-[11px] text-slate-500">{s.attempted} attempted</div>
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800 dark:bg-emerald-900 dark:text-emerald-200">
                    {s.accuracy}%
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="pz-card p-5">
          <div className="mb-3 flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="text-base font-bold">
              {lang === 'hi' ? 'कमजोर विषय (Weak)' : 'Weak Subjects'}
            </h2>
          </div>
          {weakSubjects.length === 0 ? (
            <p className="py-6 text-xs text-slate-500">All attempted subjects are ≥ 70% accuracy!</p>
          ) : (
            <div className="space-y-2.5">
              {weakSubjects.map((s) => (
                <Link
                  key={s.id}
                  to={`/subjects/${s.id}`}
                  className="flex items-center justify-between rounded-xl border border-rose-100 bg-rose-50/50 px-3.5 py-2.5 text-sm transition hover:bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/25"
                >
                  <div>
                    <div className="font-bold text-[#0F2547] dark:text-slate-100">{s.name}</div>
                    <div className="text-[11px] text-slate-500">{s.attempted} attempted</div>
                  </div>
                  <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-800 dark:bg-rose-900 dark:text-rose-200">
                    {s.accuracy}%
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="pz-card p-5">
          <h2 className="mb-1 text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'मॉक स्कोर इतिहास' : 'Mock Score History'}
          </h2>
          <p className="mb-3 text-xs text-slate-500">Score % & Accuracy %</p>
          {mockHistoryData.length === 0 ? (
            <p className="py-10 text-center text-xs text-slate-500">Take a mock test to plot your trend.</p>
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockHistoryData} margin={{ top: 5, right: 8, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="percentage" name="Score %" stroke="#E86C1A" strokeWidth={2.5} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="accuracy" name="Accuracy %" stroke="#1E3A6E" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Topic-wise Performance Table */}
      <div className="pz-card p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'उप-विषय-वार प्रदर्शन तालिका' : 'Topic-wise Performance Breakdown'}
          </h2>
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={topicSearch}
              onChange={(e) => setTopicSearch(e.target.value)}
              placeholder={lang === 'hi' ? 'टॉपिक खोजें...' : 'Search topics...'}
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="max-h-96 overflow-auto">
          <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
            <thead className="sticky top-0 bg-white dark:bg-[#0D1E38]">
              <tr className="border-b border-slate-100 text-[11px] uppercase text-slate-500 dark:border-slate-800">
                <th className="py-2.5 pr-3">{lang === 'hi' ? 'उप-विषय' : 'Topic'}</th>
                <th className="px-3 py-2.5">{lang === 'hi' ? 'विषय' : 'Subject'}</th>
                <th className="px-3 py-2.5 text-center">{lang === 'hi' ? 'सही/प्रयास' : 'Correct/Att.'}</th>
                <th className="px-3 py-2.5 text-center">{lang === 'hi' ? 'समय' : 'Time'}</th>
                <th className="py-2.5 pl-3 text-right">{lang === 'hi' ? 'सटीकता' : 'Accuracy'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {topicRows.map((row) => (
                <tr key={row.topicId} className="hover:bg-slate-50/60 dark:hover:bg-slate-900/40">
                  <td className="py-2.5 pr-3 font-semibold text-[#0F2547] dark:text-slate-100">
                    {row.topicName}
                  </td>
                  <td className="px-3 py-2.5 text-slate-500">{row.subjectName}</td>
                  <td className="px-3 py-2.5 text-center">
                    {row.correct}/{row.attempted}
                  </td>
                  <td className="px-3 py-2.5 text-center text-slate-500">
                    {formatDuration(row.seconds, lang)}
                  </td>
                  <td className="py-2.5 pl-3 text-right">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        row.accuracy >= 75
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : row.accuracy >= 50
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {row.accuracy}%
                    </span>
                  </td>
                </tr>
              ))}
              {topicRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No matching topic attempts found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

const Kpi: React.FC<{
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  bg: string;
}> = ({ icon: Icon, label, value, bg }) => (
  <div className="pz-card flex items-center gap-3.5 p-4">
    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${bg}`}>
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <div className="text-xl font-extrabold text-[#0F2547] dark:text-white">{value}</div>
      <div className="text-xs font-medium text-slate-500">{label}</div>
    </div>
  </div>
);
