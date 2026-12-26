import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  CheckCircle2,
  Flame,
  Play,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getDailyChallengeSet, getDailyPracticeSet } from '@/data/mockTemplates';
import { buildDailySeries, formatDuration, todayKey } from '@/utils/format';

export const DailyPracticePage: React.FC = () => {
  const { prefs, userState, todayAttemptCount, updateDailyTarget } = useApp();
  const lang = prefs.language;
  const navigate = useNavigate();

  const today = todayKey();
  const dailySet = useMemo(
    () => getDailyPracticeSet(today, Math.min(userState.dailyTarget, 50)),
    [today, userState.dailyTarget]
  );
  const challengeSet = useMemo(() => getDailyChallengeSet(today), [today]);

  const heatmap = useMemo(() => buildDailySeries(userState.attempts, 14), [userState.attempts]);
  const pct = Math.min(100, Math.round((todayAttemptCount / userState.dailyTarget) * 100));
  const todayChallengeDone = userState.dailyChallenges.find((c) => c.date === today);

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2547] via-[#1E3A6E] to-[#E86C1A] p-6 text-white shadow-md sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Flame className="h-3.5 w-3.5 fill-current text-amber-300" />
              {userState.streakDays} {lang === 'hi' ? 'दिन की स्ट्रीक' : 'Day Practice Streak'}
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {lang === 'hi' ? 'दैनिक अभ्यास प्रणाली' : 'Daily Practice System'}
            </h1>
            <p className="mt-1 text-sm text-white/90">
              {lang === 'hi'
                ? 'अपना प्रतिदिन का लक्ष्य तय करें (20, 30, 50 या 100 प्रश्न), आज का सेट हल करें और डेली चैलेंज लें।'
                : 'Set a daily target (20, 30, 50, or 100 questions), finish today’s curated set, and attempt the timed Daily Challenge.'}
            </p>
          </div>
          <div className="rounded-2xl bg-white/15 px-5 py-3 text-center backdrop-blur-sm">
            <div className="text-3xl font-extrabold">
              {todayAttemptCount}
              <span className="text-lg font-medium opacity-80">/{userState.dailyTarget}</span>
            </div>
            <div className="text-xs font-semibold text-amber-200">{pct}% {lang === 'hi' ? 'पूर्ण' : 'Complete'}</div>
          </div>
        </div>
      </div>

      {/* Target Selector + Daily Challenge */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="pz-card flex flex-col justify-between p-6">
          <div>
            <div className="flex items-center gap-2 text-[#0F2547] dark:text-white">
              <Target className="h-5 w-5 text-[#E86C1A]" />
              <h2 className="text-base font-bold">
                {lang === 'hi' ? 'दैनिक प्रश्न लक्ष्य' : 'Choose Your Daily Target'}
              </h2>
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {lang === 'hi' ? 'डैशबोर्ड पर भी तुरंत सिंक होता है।' : 'Synced automatically with your Dashboard target ring.'}
            </p>

            <div className="mt-4 grid grid-cols-4 gap-2.5">
              {[20, 30, 50, 100].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => updateDailyTarget(val)}
                  className={`rounded-xl border py-3 text-sm font-extrabold transition ${
                    userState.dailyTarget === val
                      ? 'border-[#E86C1A] bg-[#E86C1A] text-white shadow-md'
                      : 'border-slate-200 bg-slate-50 text-[#0F2547] hover:border-[#1E3A6E]/40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  {val}
                  <div className="text-[10px] font-medium opacity-80">Qs/day</div>
                </button>
              ))}
            </div>

            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs font-semibold">
                <span className="text-slate-600 dark:text-slate-300">
                  {lang === 'hi' ? 'आज की प्रगति' : 'Today’s Progress'}
                </span>
                <span className="text-[#E86C1A]">{pct}%</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#1E3A6E] to-[#E86C1A] transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/practice?ids=${dailySet.map((q) => q.id).join(',')}&title=${encodeURIComponent(
                  `Daily Practice Set (${today})`
                )}&mode=instant`
              )
            }
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2547] py-3 text-sm font-bold text-white hover:bg-[#1E3A6E] dark:bg-[#E86C1A]"
          >
            <Play className="h-4 w-4 fill-current" />
            {lang === 'hi'
              ? `आज का प्रश्न सेट शुरू करें (${dailySet.length} प्रश्न)`
              : `Start Today’s Curated Set (${dailySet.length} Qs)`}
          </button>
        </div>

        {/* Daily Challenge Card */}
        <div className="pz-card flex flex-col justify-between border-[#E86C1A]/30 bg-gradient-to-br from-[#FFF5ED] to-white p-6 dark:from-[#E86C1A]/10 dark:to-[#0D1E38]">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E86C1A] px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-white">
                <Zap className="h-3 w-3" /> Daily Challenge
              </span>
              <span className="text-xs font-semibold text-slate-500">{today}</span>
            </div>
            <h2 className="mt-3 text-xl font-extrabold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? '10 प्रश्नों का त्वरित चैलेंज' : '10-Question Timed Sprint'}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
              {lang === 'hi'
                ? 'मध्यम और कठिन स्तर के 10 मिश्रित प्रश्नों को 8 मिनट में नकारात्मक अंकन (-1/3) के साथ हल करें।'
                : 'Tackle 10 Intermediate & Advanced mixed questions in 8 minutes with official -1/3 negative marking.'}
            </p>

            {todayChallengeDone && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                <CheckCircle2 className="h-4 w-4" />
                {lang === 'hi'
                  ? `आज पूर्ण: ${todayChallengeDone.correct}/${todayChallengeDone.total} (${todayChallengeDone.accuracy}%)`
                  : `Completed today: ${todayChallengeDone.correct}/${todayChallengeDone.total} (${todayChallengeDone.accuracy}%)`}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() =>
              navigate(
                `/mock-tests/take?type=mini&title=${encodeURIComponent(
                  `Daily Challenge (${today})`
                )}&ids=${challengeSet.map((q) => q.id).join(',')}&duration=8&negative=0.3333`
              )
            }
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E86C1A] py-3 text-sm font-bold text-white shadow-md hover:bg-[#D65B12]"
          >
            <Sparkles className="h-4 w-4" />
            {lang === 'hi' ? 'डेली चैलेंज शुरू करें' : 'Launch Daily Challenge (8 min)'}
          </button>
        </div>
      </div>

      {/* 14-Day Streak Activity Heatmap */}
      <div className="pz-card p-6">
        <div className="mb-4 flex items-center gap-2">
          <CalendarCheck className="h-5 w-5 text-[#1E3A6E] dark:text-blue-400" />
          <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'पिछले 14 दिनों की अभ्यास निरंतरता' : '14-Day Target & Activity Tracker'}
          </h2>
        </div>

        <div className="grid grid-cols-7 gap-2.5 sm:grid-cols-14">
          {heatmap.map((d) => {
            const hit = d.attempted >= userState.dailyTarget;
            const active = d.attempted > 0;
            return (
              <div
                key={d.date}
                title={`${d.date}: ${d.attempted} attempted, ${d.correct} correct`}
                className={`flex flex-col items-center justify-center rounded-xl border py-2.5 text-center transition ${
                  hit
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : active
                    ? 'border-[#E86C1A]/40 bg-[#FFF5ED] text-[#B84A0B] dark:bg-[#E86C1A]/20 dark:text-[#F28838]'
                    : 'border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <span className="text-[10px] font-semibold">{d.label}</span>
                <span className="mt-0.5 text-sm font-extrabold">{d.attempted}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Completed Daily Challenge History */}
      <div className="pz-card p-5">
        <h2 className="mb-3 text-base font-bold text-[#0F2547] dark:text-white">
          {lang === 'hi' ? 'पूर्ण डेली चैलेंज इतिहास' : 'Recent Daily Challenge History'}
        </h2>
        {userState.dailyChallenges.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Complete your first Daily Challenge above to track your history!
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {userState.dailyChallenges.map((c) => (
              <div
                key={c.date}
                className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50"
              >
                <div>
                  <div className="text-sm font-bold text-[#0F2547] dark:text-white">{c.date}</div>
                  <div className="text-xs text-slate-500">
                    {c.correct}/{c.total} • {formatDuration(c.durationSec, lang)}
                  </div>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {c.accuracy}%
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
