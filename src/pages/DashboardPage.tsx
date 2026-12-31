import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flame,
  Play,
  RotateCcw,
  Target,
  Trash2,
  TrendingUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { SUBJECTS, getTopicPath } from '@/data/syllabus';
import { getQuestionById, getQuestionsBySubject } from '@/data/questions';
import {
  buildDailySeries,
  buildWeeklySeries,
  computeOverallStats,
  formatDuration,
  relativeDateLabel,
} from '@/utils/format';
import { QuestionOfTheDay } from '@/components/QuestionOfTheDay';
import { SubjectIcon } from '@/components/SubjectIcon';
import { SyllabusDisclaimer } from '@/components/SyllabusDisclaimer';
import { ExamSwitchCards } from '@/components/ExamSwitchCards';

export const DashboardPage: React.FC = () => {
  const {
    prefs,
    userState,
    todayAttemptCount,
    getSubjectStats,
    updateDailyTarget,
    resetToDemoData,
    clearAllProgress,
  } = useApp();
  const navigate = useNavigate();
  const lang = prefs.language;

  const [chartView, setChartView] = useState<'daily' | 'weekly'>('daily');

  const overall = useMemo(() => computeOverallStats(userState.attempts), [userState.attempts]);
  const dailyData = useMemo(() => buildDailySeries(userState.attempts, 7), [userState.attempts]);
  const weeklyData = useMemo(() => buildWeeklySeries(userState.attempts), [userState.attempts]);
  const activeChartData = chartView === 'daily' ? dailyData : weeklyData;

  const targetPct = Math.min(100, Math.round((todayAttemptCount / userState.dailyTarget) * 100));

  // Derive weak topics dynamically from attempts (lowest accuracy with at least 1 attempt)
  const weakTopics = useMemo(() => {
    const map = new Map<string, { attempted: number; correct: number }>();
    for (const a of userState.attempts) {
      const cur = map.get(a.topicId) ?? { attempted: 0, correct: 0 };
      cur.attempted += 1;
      if (a.isCorrect) cur.correct += 1;
      map.set(a.topicId, cur);
    }
    return Array.from(map.entries())
      .map(([topicId, stat]) => {
        const ref = getTopicPath(topicId);
        const accuracy = Math.round((stat.correct / stat.attempted) * 100);
        return ref ? { topicId, ref, ...stat, accuracy } : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null && x.accuracy < 70)
      .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
      .slice(0, 5);
  }, [userState.attempts]);

  const recentAttempts = userState.attempts.slice(0, 6);
  const recentSessions = userState.sessions.slice(0, 4);

  const handleContinuePractice = () => {
    const lp = userState.lastPractice;
    if (lp) {
      const params = new URLSearchParams();
      params.set('subject', lp.subjectId);
      if (lp.sectionId) params.set('section', lp.sectionId);
      if (lp.chapterId) params.set('chapter', lp.chapterId);
      if (lp.topicId) params.set('topic', lp.topicId);
      if (lp.difficulty) params.set('difficulty', lp.difficulty);
      if (lp.mode) params.set('mode', lp.mode);
      params.set('scope', lp.topicId ? 'chapter' : 'subject');
      navigate(`/practice?${params.toString()}`);
      return;
    }
    navigate('/subjects');
  };

  return (
    <div className="space-y-6">
      {/* Multi-Examination Hub Selector */}
      <ExamSwitchCards />

      {/* Hero Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0F2547] via-[#163361] to-[#1E3A6E] p-6 text-white shadow-lg sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full bg-[#E86C1A]/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-40 w-40 rounded-full bg-blue-400/15 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-blue-100 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[#F28838]" />
              {userState.targetExam}
              {userState.isDemoSeeded && (
                <span className="ml-1 rounded bg-white/15 px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-amber-200">
                  {lang === 'hi' ? 'सैंपल डेटा' : 'Demo Data'}
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {lang === 'hi'
                ? `स्वागत है, ${userState.studentName}! 🎯`
                : `Welcome back, ${userState.studentName}! 🎯`}
            </h1>
            <p className={`mt-1.5 text-sm text-blue-100/90 sm:text-[15px] ${lang === 'hi' ? 'font-hi' : ''}`}>
              {lang === 'hi'
                ? 'निरंतर अभ्यास ही सफलता की कुंजी है। आज के अपने लक्ष्य को पूरा करने के लिए नीचे से अभ्यास जारी रखें।'
                : 'Consistent, syllabus-aligned practice builds exam confidence. Pick up right where you left off or tackle your weak areas today.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleContinuePractice}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E86C1A] px-5 py-3 text-sm font-bold text-white shadow-lg shadow-[#E86C1A]/30 transition hover:-translate-y-0.5 hover:bg-[#D65B12]"
            >
              <Play className="h-4 w-4 fill-current" />
              {lang === 'hi' ? 'अभ्यास जारी रखें' : 'Continue Practising'}
            </button>
            <Link
              to="/subjects"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              {lang === 'hi' ? 'सभी 12 विषय' : 'Browse 12 Subjects'}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Last practiced & data controls strip (always visible even when cleared) */}
        <div className="relative mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3.5 text-xs text-blue-100/85">
          <span>
            {userState.lastPractice ? (
              <>
                {lang === 'hi' ? 'अंतिम अभ्यास सत्र:' : 'Last practised:'}{' '}
                <strong className="text-white">{userState.lastPractice.label[lang]}</strong>
              </>
            ) : (
              <span>
                {lang === 'hi'
                  ? 'शुरू करने के लिए कोई भी विषय चुनें या सैंपल डेटा लोड करें।'
                  : 'Pick any subject to start fresh, or load sample demo data.'}
              </span>
            )}
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={resetToDemoData}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-blue-100 transition hover:bg-white/20"
              title="Reload sample demo metrics"
            >
              <RotateCcw className="h-3 w-3" />
              {lang === 'hi' ? 'सैंपल डेटा' : 'Load Demo Data'}
            </button>
            <button
              type="button"
              onClick={clearAllProgress}
              className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-medium text-blue-100 transition hover:bg-rose-500/40"
              title="Start fresh with zero attempts"
            >
              <Trash2 className="h-3 w-3" />
              {lang === 'hi' ? 'रीसेट करें' : 'Clear Progress'}
            </button>
          </div>
        </div>
      </section>

      {/* Primary KPI Grid */}
      <section className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        <KpiCard
          label={lang === 'hi' ? 'कुल प्रयास' : 'Attempted'}
          value={overall.total.toString()}
          icon={TrendingUp}
          iconBg="bg-[#EBF2FA] text-[#1E3A6E] dark:bg-blue-950/70 dark:text-blue-300"
        />
        <KpiCard
          label={lang === 'hi' ? 'सही उत्तर' : 'Correct'}
          value={overall.correct.toString()}
          icon={CheckCircle2}
          iconBg="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
        />
        <KpiCard
          label={lang === 'hi' ? 'गलत उत्तर' : 'Incorrect'}
          value={overall.incorrect.toString()}
          icon={XCircle}
          iconBg="bg-rose-50 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300"
        />
        <KpiCard
          label={lang === 'hi' ? 'सटीकता' : 'Accuracy'}
          value={`${overall.accuracy}%`}
          icon={Trophy}
          iconBg="bg-indigo-50 text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300"
        />
        <KpiCard
          label={lang === 'hi' ? 'अभ्यास स्ट्रीक' : 'Daily Streak'}
          value={`${userState.streakDays} ${lang === 'hi' ? 'दिन' : 'days'}`}
          icon={Flame}
          iconBg="bg-[#FFF5ED] text-[#E86C1A] dark:bg-[#E86C1A]/20 dark:text-[#F28838]"
        />
        <KpiCard
          label={lang === 'hi' ? 'कुल अध्ययन समय' : 'Study Time'}
          value={formatDuration(userState.totalStudySeconds, lang)}
          icon={Clock}
          iconBg="bg-cyan-50 text-cyan-700 dark:bg-cyan-950/70 dark:text-cyan-300"
        />
      </section>

      {/* Performance Chart + Daily Target Card */}
      <section className="grid gap-5 lg:grid-cols-3">
        {/* Chart */}
        <div className="pz-card p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
                {lang === 'hi' ? 'प्रदर्शन प्रगति चार्ट' : 'Performance Progress'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {chartView === 'daily'
                  ? lang === 'hi'
                    ? 'पिछले 7 दिनों में हल किए गए प्रश्न और सही उत्तर'
                    : 'Questions attempted and correct answers over the last 7 days'
                  : lang === 'hi'
                  ? 'पिछले 6 सप्ताहों की साप्ताहिक प्रगति'
                  : 'Weekly practice volume and accuracy over the last 6 weeks'}
              </p>
            </div>
            <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setChartView('daily')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  chartView === 'daily'
                    ? 'bg-[#0F2547] text-white dark:bg-[#E86C1A]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'hi' ? 'दैनिक' : 'Daily'}
              </button>
              <button
                type="button"
                onClick={() => setChartView('weekly')}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  chartView === 'weekly'
                    ? 'bg-[#0F2547] text-white dark:bg-[#E86C1A]'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                {lang === 'hi' ? 'साप्ताहिक' : 'Weekly'}
              </button>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'daily' ? (
                <BarChart data={activeChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 25px rgba(15,37,71,0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Bar
                    dataKey="attempted"
                    name={lang === 'hi' ? 'प्रयास' : 'Attempted'}
                    fill="#1E3A6E"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                  <Bar
                    dataKey="correct"
                    name={lang === 'hi' ? 'सही' : 'Correct'}
                    fill="#E86C1A"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={32}
                  />
                </BarChart>
              ) : (
                <AreaChart data={activeChartData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="attemptGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1E3A6E" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#1E3A6E" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="correctGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E86C1A" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#E86C1A" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" strokeOpacity={0.2} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      boxShadow: '0 10px 25px rgba(15,37,71,0.1)',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="attempted"
                    name={lang === 'hi' ? 'प्रयास' : 'Attempted'}
                    stroke="#1E3A6E"
                    strokeWidth={2.5}
                    fill="url(#attemptGrad)"
                  />
                  <Area
                    type="monotone"
                    dataKey="correct"
                    name={lang === 'hi' ? 'सही' : 'Correct'}
                    stroke="#E86C1A"
                    strokeWidth={2.5}
                    fill="url(#correctGrad)"
                  />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daily Practice Target Widget */}
        <div className="pz-card flex flex-col justify-between p-5">
          <div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF5ED] text-[#E86C1A] dark:bg-[#E86C1A]/20">
                  <Target className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
                    {lang === 'hi' ? 'दैनिक अभ्यास लक्ष्य' : 'Daily Practice Target'}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {lang === 'hi' ? 'अपना प्रतिदिन का लक्ष्य चुनें' : 'Adjust your daily goal'}
                  </p>
                </div>
              </div>
            </div>

            <div className="my-6 flex flex-col items-center">
              <div className="relative flex h-32 w-32 items-center justify-center rounded-full border-8 border-slate-100 dark:border-slate-800">
                <svg className="absolute inset-0 -rotate-90" viewBox="0 0 120 120">
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="currentColor"
                    className="text-transparent"
                    strokeWidth="10"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    stroke="#E86C1A"
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={`${(targetPct / 100) * 326.7} 326.7`}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="text-center">
                  <div className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
                    {todayAttemptCount}
                    <span className="text-sm font-medium text-slate-400">/{userState.dailyTarget}</span>
                  </div>
                  <div className="text-[11px] font-semibold text-[#E86C1A]">{targetPct}%</div>
                </div>
              </div>
              <p className="mt-3 text-center text-xs text-slate-500 dark:text-slate-400">
                {targetPct >= 100
                  ? lang === 'hi'
                    ? 'बधाई हो! आज का लक्ष्य पूरा हुआ।'
                    : 'Target completed for today! Keep going.'
                  : lang === 'hi'
                  ? `लक्ष्य पूरा करने के लिए ${userState.dailyTarget - todayAttemptCount} प्रश्न और हल करें।`
                  : `${userState.dailyTarget - todayAttemptCount} more questions to hit today’s goal.`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {[20, 30, 50, 100].map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => updateDailyTarget(val)}
                className={`rounded-lg py-1.5 text-xs font-bold transition ${
                  userState.dailyTarget === val
                    ? 'bg-[#0F2547] text-white dark:bg-[#E86C1A]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {val}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Daily Question of the Day */}
      <section>
        <QuestionOfTheDay />
      </section>

      {/* Subject-wise Progress + Weak Topics */}
      <section className="grid gap-5 lg:grid-cols-3">
        {/* All 12 subjects */}
        <div className="pz-card p-5 lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
                {lang === 'hi' ? 'विषय-वार प्रगति (12 विषय)' : 'Subject-wise Progress (12 Subjects)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? 'किसी भी विषय पर क्लिक करके अध्याय व उप-विषय खोलें'
                  : 'Click any subject to explore sections, chapters, and topics'}
              </p>
            </div>
            <Link
              to="/subjects"
              className="text-xs font-semibold text-[#E86C1A] hover:underline"
            >
              {lang === 'hi' ? 'सभी देखें' : 'View All'}
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {SUBJECTS.map((sub) => {
              const stat = getSubjectStats(sub.id);
              const totalQ = getQuestionsBySubject(sub.id).length;
              const pct = totalQ > 0 ? Math.min(100, Math.round((stat.attempted / totalQ) * 100)) : 0;
              return (
                <Link
                  key={sub.id}
                  to={sub.isCurrentAffairs ? '/current-affairs' : `/subjects/${sub.id}`}
                  className="group rounded-xl border border-slate-200/80 bg-slate-50/50 p-3.5 transition hover:border-[#2B5094]/40 hover:bg-white hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/40 dark:hover:border-[#E86C1A]/40 dark:hover:bg-slate-900"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white"
                        style={{ backgroundColor: sub.accentColor }}
                      >
                        <SubjectIcon name={sub.icon} className="h-4.5 w-4.5" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-bold text-[#0F2547] group-hover:text-[#E86C1A] dark:text-slate-100">
                          {sub.shortTitle[lang]}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400">
                          {stat.attempted}/{totalQ} {lang === 'hi' ? 'प्रश्न' : 'Qs'}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        stat.attempted === 0
                          ? 'bg-slate-200/70 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                          : stat.accuracy >= 75
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : stat.accuracy >= 50
                          ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                          : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {stat.attempted > 0 ? `${stat.accuracy}%` : '—'}
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: sub.accentColor }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Weak Topics */}
        <div className="pz-card flex flex-col p-5">
          <div className="mb-4 flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
                {lang === 'hi' ? 'कमजोर विषय (Weak Topics)' : 'Weak Topics'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'hi' ? 'सटीकता < 70% वाले उप-विषय' : 'Topics below 70% accuracy'}
              </p>
            </div>
          </div>

          {weakTopics.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-700">
              <CheckCircle2 className="mb-2 h-8 w-8 text-emerald-500" />
              <p className="text-sm font-semibold text-[#0F2547] dark:text-slate-200">
                {userState.attempts.length === 0
                  ? lang === 'hi'
                    ? 'अभी कोई डेटा नहीं'
                    : 'No attempts yet'
                  : lang === 'hi'
                  ? 'शानदार प्रदर्शन!'
                  : 'Great accuracy!'}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {userState.attempts.length === 0
                  ? lang === 'hi'
                    ? 'कमजोर उप-विषय खोजने के लिए अभ्यास शुरू करें।'
                    : 'Start practising to surface topics needing focus.'
                  : lang === 'hi'
                  ? 'आपके सभी हल किए गए उप-विषय 70% से ऊपर हैं।'
                  : 'All attempted topics are currently at 70% or above.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {weakTopics.map(({ topicId, ref, attempted, accuracy }) => (
                <div
                  key={topicId}
                  className="rounded-xl border border-rose-100 bg-rose-50/40 p-3 dark:border-rose-900/50 dark:bg-rose-950/20"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-[#0B1B33] dark:text-slate-100">
                        {ref.topic.title[lang]}
                      </div>
                      <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {ref.subject.shortTitle[lang]} • {attempted}{' '}
                        {lang === 'hi' ? 'प्रयास' : 'attempted'}
                      </div>
                    </div>
                    <span className="rounded-full bg-rose-100 px-2 py-0.5 text-xs font-bold text-rose-700 dark:bg-rose-900/60 dark:text-rose-300">
                      {accuracy}%
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-rose-200/70 dark:bg-rose-950">
                      <div
                        className="h-full rounded-full bg-rose-500"
                        style={{ width: `${Math.max(8, accuracy)}%` }}
                      />
                    </div>
                    <Link
                      to={`/subjects/${ref.subject.id}/${ref.section.id}/${ref.chapter.id}/${ref.topic.id}`}
                      className="ml-3 shrink-0 text-[11px] font-bold text-[#0F2547] hover:text-[#E86C1A] dark:text-blue-300"
                    >
                      {lang === 'hi' ? 'अभ्यास →' : 'Practice →'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Recently Attempted Questions + Recent Test History */}
      <section className="grid gap-5 lg:grid-cols-2">
        {/* Recently Attempted */}
        <div className="pz-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? 'हाल ही में हल किए गए प्रश्न' : 'Recently Attempted Questions'}
            </h2>
            <Link to="/history" className="text-xs font-semibold text-[#E86C1A] hover:underline">
              {lang === 'hi' ? 'पूरा इतिहास' : 'Full History'}
            </Link>
          </div>
          {recentAttempts.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? 'अभी तक कोई प्रश्न हल नहीं किया गया।' : 'No questions attempted yet.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentAttempts.map((att) => {
                const q = getQuestionById(att.questionId);
                if (!q) return null;
                return (
                  <div
                    key={att.id}
                    className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-900/50"
                  >
                    {att.isCorrect ? (
                      <CheckCircle2 className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <XCircle className="mt-0.5 h-4.5 w-4.5 shrink-0 text-rose-600 dark:text-rose-400" />
                    )}
                    <div className="min-w-0 flex-1">
                      <p className={`line-clamp-2 text-xs font-medium text-[#0B1B33] dark:text-slate-200 sm:text-sm ${lang === 'hi' ? 'font-hi' : ''}`}>
                        {q.questionText[lang]}
                      </p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-[#1E3A6E] dark:text-blue-300">{q.id}</span>
                        <span>•</span>
                        <span>{relativeDateLabel(att.attemptedAt, lang)}</span>
                        <span>•</span>
                        <span className="capitalize">{att.difficulty}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Recent Practice Sessions */}
        <div className="pz-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? 'हाल के अभ्यास सत्र' : 'Recent Practice History'}
            </h2>
            <Link to="/history" className="text-xs font-semibold text-[#E86C1A] hover:underline">
              {lang === 'hi' ? 'सभी सत्र' : 'All Sessions'}
            </Link>
          </div>
          {recentSessions.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? 'अभी तक कोई अभ्यास सत्र पूरा नहीं हुआ।' : 'No completed practice sessions yet.'}
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentSessions.map((ses) => (
                <div
                  key={ses.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
                >
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-[#0F2547] dark:text-slate-100">
                      {ses.title}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span>
                        {ses.correct}/{ses.totalQuestions} {lang === 'hi' ? 'सही' : 'correct'}
                      </span>
                      <span>•</span>
                      <span className="uppercase">{ses.mode}</span>
                      <span>•</span>
                      <span>{formatDuration(ses.durationSec, lang)}</span>
                      <span>•</span>
                      <span>{relativeDateLabel(ses.completedAt, lang)}</span>
                    </div>
                  </div>
                  <div
                    className={`shrink-0 rounded-xl px-2.5 py-1.5 text-center text-xs font-extrabold ${
                      ses.accuracy >= 75
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                        : ses.accuracy >= 50
                        ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                        : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                    }`}
                  >
                    {ses.accuracy}%
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <SyllabusDisclaimer lang={lang} />
    </div>
  );
};

interface KpiCardProps {
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
}

const KpiCard: React.FC<KpiCardProps> = ({ label, value, icon: Icon, iconBg }) => (
  <div className="pz-card flex flex-col gap-2.5 p-4">
    <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${iconBg}`}>
      <Icon className="h-4.5 w-4.5" />
    </div>
    <div>
      <div className="text-xl font-extrabold tracking-tight text-[#0F2547] dark:text-white">
        {value}
      </div>
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  </div>
);
