import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Flame,
  GraduationCap,
  PlayCircle,
  Shield,
  Target,
  Trophy,
  Video,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_SYLLABUS, countDarogaTopics } from '@/data/daroga/syllabus';
import { DAROGA_QUESTION_BANK } from '@/data/daroga';
import { DAROGA_LESSONS } from '@/data/daroga/lessons';
import { DAROGA_EXAM_STAGES, OFFICIAL_BPSSC_PORTAL } from '@/data/daroga/examPattern';
import { safePercent, toLocalDateKey, todayKey } from '@/utils/format';

export const DarogaDashboardPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, setDailyTarget } = useDaroga();
  const lang = prefs.language;

  const totalTopics = useMemo(() => countDarogaTopics(), []);
  const attempted = state.attempts.length;
  const correct = state.attempts.filter((a) => a.isCorrect).length;
  const accuracy = safePercent(correct, attempted);
  const today = todayKey();
  const todayCount = state.attempts.filter((a) => toLocalDateKey(a.attemptedAt) === today).length;
  const targetPct = Math.min(100, safePercent(todayCount, state.dailyTarget));
  const topicPct = safePercent(state.completedTopicIds.length, totalTopics);

  const subjectStats = useMemo(() => {
    const map = new Map<string, { attempted: number; correct: number }>();
    for (const a of state.attempts) {
      const cur = map.get(a.subjectId) ?? { attempted: 0, correct: 0 };
      cur.attempted += 1;
      if (a.isCorrect) cur.correct += 1;
      map.set(a.subjectId, cur);
    }
    return map;
  }, [state.attempts]);

  const weakSubjects = useMemo(
    () =>
      DAROGA_SYLLABUS.map((s) => {
        const st = subjectStats.get(s.id);
        if (!st || st.attempted === 0) return null;
        return { subject: s, accuracy: safePercent(st.correct, st.attempted), attempted: st.attempted };
      })
        .filter((x): x is NonNullable<typeof x> => x !== null && x.accuracy < 70)
        .sort((a, b) => a.accuracy - b.accuracy)
        .slice(0, 4),
    [subjectStats]
  );

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#2E1065] via-[#4C1D95] to-[#6D28D9] p-6 text-white shadow-lg sm:p-7">
        <div className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-violet-300/20 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-violet-100">
              <Shield className="h-3.5 w-3.5" />
              {lang === 'hi' ? 'बिहार दरोगा (BPSSC SI) अकादमी' : 'Bihar Daroga (BPSSC SI) Academy'}
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              {lang === 'hi'
                ? 'वर्दी के लक्ष्य की संपूर्ण तैयारी — प्रारंभिक, मुख्य, शारीरिक एवं AI कक्षा'
                : 'Complete Bihar Police SI Preparation — Prelims, Mains, PET & AI Classroom'}
            </h1>
            <p className="mt-2 text-sm text-violet-100/90">
              {lang === 'hi'
                ? 'सत्यापित +2 / -0.2 परीक्षा पैटर्न • अलग प्रगति ट्रैकिंग • BPSC डेटा पूर्णतः पृथक'
                : 'Verified +2 / -0.2 marking pattern • Isolated Daroga progress • Zero overlap with BPSC records'}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                to="/daroga/practice"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-[#4C1D95] shadow-md transition hover:bg-violet-50"
              >
                <PlayCircle className="h-4 w-4" />
                {lang === 'hi' ? 'MCQ अभ्यास शुरू करें' : 'Start MCQ Practice'}
              </Link>
              <Link
                to="/daroga/classroom"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
              >
                <Video className="h-4 w-4" />
                {lang === 'hi' ? 'AI क्लासरूम खोलें' : 'Open AI Classroom'}
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm sm:min-w-[260px]">
            <div>
              <div className="text-[11px] text-violet-200">{lang === 'hi' ? 'दैनिक लक्ष्य' : 'Daily Target'}</div>
              <div className="text-xl font-extrabold">{todayCount}/{state.dailyTarget}</div>
            </div>
            <div>
              <div className="text-[11px] text-violet-200">{lang === 'hi' ? 'अध्ययन स्ट्रीक' : 'Study Streak'}</div>
              <div className="flex items-center gap-1 text-xl font-extrabold text-amber-300">
                <Flame className="h-4 w-4 fill-current" />
                {state.streakDays}d
              </div>
            </div>
            <div className="col-span-2">
              <div className="h-2 overflow-hidden rounded-full bg-white/20">
                <div className="h-full rounded-full bg-amber-300 transition-all" style={{ width: `${targetPct}%` }} />
              </div>
              <div className="mt-2 flex items-center justify-between text-[11px] text-violet-100">
                <span>{lang === 'hi' ? 'लक्ष्य बदलें:' : 'Set target:'}</span>
                <div className="flex gap-1">
                  {[15, 25, 50].map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setDailyTarget(t)}
                      className={`rounded px-1.5 py-0.5 font-bold ${
                        state.dailyTarget === t ? 'bg-white text-[#4C1D95]' : 'bg-white/15 text-white hover:bg-white/25'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Cards (Strictly Real State — Zero Hardcoded Figures) */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="pz-card p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{lang === 'hi' ? 'हल किए गए MCQ' : 'MCQs Attempted'}</span>
            <Target className="h-4 w-4 text-violet-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#0F2547] dark:text-white">{attempted}</div>
          <div className="mt-1 text-[11px] text-slate-500">
            {DAROGA_QUESTION_BANK.length} {lang === 'hi' ? 'उपलब्ध प्रश्न' : 'questions in bank'}
          </div>
        </div>
        <div className="pz-card p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{lang === 'hi' ? 'सटीकता' : 'Accuracy'}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {attempted > 0 ? `${accuracy}%` : '—'}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {correct} {lang === 'hi' ? 'सही उत्तर' : 'correct answers'}
          </div>
        </div>
        <div className="pz-card p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{lang === 'hi' ? 'पूर्ण AI कक्षाएँ' : 'AI Classes Done'}</span>
            <GraduationCap className="h-4 w-4 text-violet-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {state.completedLessonIds.length}/{DAROGA_LESSONS.length}
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {lang === 'hi' ? 'वीडियो पाठ व नोट्स' : 'Video modules & notes'}
          </div>
        </div>
        <div className="pz-card p-4">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
            <span>{lang === 'hi' ? 'मॉक टेस्ट व पाठ्यक्रम' : 'Mocks & Syllabus'}</span>
            <Trophy className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {state.mockResults.length} / {topicPct}%
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {state.completedTopicIds.length}/{totalTopics} {lang === 'hi' ? 'टॉपिक पूर्ण' : 'topics completed'}
          </div>
        </div>
      </section>

      {/* Quick Module Launch Grid */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          { to: '/daroga/syllabus', icon: BookOpen, title: { en: 'Verified Syllabus', hi: 'सत्यापित पाठ्यक्रम' }, desc: { en: `${DAROGA_SYLLABUS.length} subjects • Official vs Supplementary`, hi: `${DAROGA_SYLLABUS.length} विषय • आधिकारिक व पूरक` }, color: 'bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300' },
          { to: '/daroga/classroom', icon: Video, title: { en: 'AI Classroom & Teacher', hi: 'AI क्लासरूम व शिक्षक' }, desc: { en: 'Recorded lessons + Gemini Hindi/EN teacher', hi: 'रिकॉर्डेड कक्षाएँ + Gemini हिंदी/अंग्रेज़ी शिक्षक' }, color: 'bg-fuchsia-100 text-fuchsia-700 dark:bg-fuchsia-950/60 dark:text-fuchsia-300' },
          { to: '/daroga/mock-tests', icon: ClipboardCheck, title: { en: 'Prelims & Mains Mocks', hi: 'प्रारंभिक एवं मुख्य मॉक' }, desc: { en: 'BPSSC +2 / -0.2 scoring, Hindi & GS papers', hi: 'BPSSC +2 / -0.2 पैटर्न, हिंदी व GS पेपर' }, color: 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300' },
          { to: '/daroga/pyq', icon: FileText, title: { en: 'Daroga PYQs', hi: 'पिछले वर्षों के प्रश्न' }, desc: { en: 'Verified metadata (2021–2025 cycles)', hi: 'सत्यापित मेटाडेटा (2021–2025 चक्र)' }, color: 'bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300' },
          { to: '/daroga/physical', icon: Activity, title: { en: 'PST & PET Physical Prep', hi: 'शारीरिक मानक व दक्षता तैयारी' }, desc: { en: 'Official height/chest/run targets + tracker', hi: 'आधिकारिक लंबाई/सीना/दौड़ मानक + ट्रैकर' }, color: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' },
          { to: '/daroga/analytics', icon: BarChart3, title: { en: 'Daroga Analytics', hi: 'प्रदर्शन विश्लेषण' }, desc: { en: 'Isolated SI accuracy, mocks & weak areas', hi: 'दरोगा सटीकता, मॉक व कमज़ोर विषय' }, color: 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300' },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.to} to={card.to} className="pz-card group flex items-start gap-4 p-5 transition hover:-translate-y-0.5 hover:border-violet-300 dark:hover:border-violet-700">
              <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between font-bold text-[#0F2547] dark:text-white">
                  <span className={lang === 'hi' ? 'font-hi' : ''}>{card.title[lang]}</span>
                  <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-violet-600" />
                </div>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{card.desc[lang]}</p>
              </div>
            </Link>
          );
        })}
      </section>

      {/* Quick Study Insights: Recommended Lesson, Recently Watched & Revision Reminders */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {(() => {
          const nextLesson = DAROGA_LESSONS.find((l) => !state.completedLessonIds.includes(l.id)) || DAROGA_LESSONS[0];
          const recentIds = Object.entries(state.lessonProgress)
            .sort((a, b) => (b[1].lastWatchedAt || '').localeCompare(a[1].lastWatchedAt || ''))
            .slice(0, 2)
            .map(([id]) => id);
          const recentLessons = recentIds
            .map((id) => DAROGA_LESSONS.find((l) => l.id === id))
            .filter((x): x is NonNullable<typeof x> => Boolean(x));
          const latestIncorrect = new Set<string>();
          const seen = new Set<string>();
          for (const a of state.attempts) {
            if (!seen.has(a.questionId)) {
              seen.add(a.questionId);
              if (!a.isCorrect) latestIncorrect.add(a.questionId);
            }
          }
          return (
            <>
              <div className="pz-card flex flex-col justify-between p-5">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    {lang === 'hi' ? 'अगला अनुशंसित पाठ' : 'Recommended Next Lesson'}
                  </div>
                  <div className="mt-1.5 text-sm font-bold text-[#0F2547] dark:text-white">
                    {nextLesson.title[lang]}
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {nextLesson.is3D ? 'Blender 3D • ' : ''}
                    {nextLesson.durationLabel}
                  </p>
                </div>
                <Link
                  to="/daroga/classroom"
                  className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-700"
                >
                  <Video className="h-3.5 w-3.5" />
                  {lang === 'hi' ? 'क्लासरूम में देखें' : 'Open in Classroom'}
                </Link>
              </div>

              <div className="pz-card p-5">
                <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
                  {lang === 'hi' ? 'हाल ही में देखी कक्षाएँ' : 'Recently Watched Classes'}
                </div>
                {recentLessons.length === 0 ? (
                  <p className="mt-2 text-xs text-slate-500">
                    {lang === 'hi'
                      ? 'अभी कोई वीडियो देखा नहीं गया है। प्रगति स्वतः यहाँ सहेजी जाएगी।'
                      : 'No video watched yet. Your watch progress resumes automatically here.'}
                  </p>
                ) : (
                  <div className="mt-2 space-y-2">
                    {recentLessons.map((rl) => (
                      <Link
                        key={rl.id}
                        to="/daroga/classroom"
                        className="block rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-[#0F2547] hover:border-violet-400 dark:border-slate-800 dark:text-white"
                      >
                        {rl.title[lang]}
                        <div className="mt-0.5 text-[10px] text-slate-500">
                          Paused at {Math.floor(state.lessonProgress[rl.id]?.lastPositionSec || 0)}s
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="pz-card flex flex-col justify-between p-5">
                <div>
                  <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    {lang === 'hi' ? 'रिवीज़न अनुस्मारक' : 'Revision Reminders'}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-amber-50 p-2.5 text-center dark:bg-amber-950/30">
                      <div className="text-lg font-extrabold text-amber-700 dark:text-amber-300">{state.bookmarkedIds.length}</div>
                      <div className="text-[10px] font-semibold text-slate-500">{lang === 'hi' ? 'बुकमार्क' : 'Bookmarked'}</div>
                    </div>
                    <div className="rounded-xl bg-rose-50 p-2.5 text-center dark:bg-rose-950/30">
                      <div className="text-lg font-extrabold text-rose-700 dark:text-rose-300">{latestIncorrect.size}</div>
                      <div className="text-[10px] font-semibold text-slate-500">{lang === 'hi' ? 'गलत प्रश्न' : 'To Revise'}</div>
                    </div>
                  </div>
                </div>
                <Link
                  to="/daroga/bookmarks"
                  className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-lg border border-violet-300 px-3 py-1.5 text-xs font-bold text-violet-700 hover:bg-violet-50 dark:border-violet-800 dark:text-violet-300"
                >
                  {lang === 'hi' ? 'रिवीज़न खोलें' : 'Open Revision Queue'}
                </Link>
              </div>
            </>
          );
        })()}
      </section>

      {/* Weak Subjects + Official Exam Pattern */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="pz-card p-5">
          <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'कमज़ोर विषय (सुधार आवश्यक)' : 'Weak Subjects (Focus Here)'}
          </h2>
          {weakSubjects.length === 0 ? (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              {attempted === 0
                ? lang === 'hi'
                  ? 'अभी कोई प्रश्न हल नहीं हुआ है। कमज़ोर विषयों का पता लगाने के लिए MCQ अभ्यास शुरू करें।'
                  : 'No attempts yet. Start practicing MCQs to detect your weak Daroga subjects automatically.'
                : lang === 'hi'
                ? 'शानदार! अभी कोई विषय 70% से कम सटीकता पर नहीं है।'
                : 'Great work! No attempted subject is currently below 70% accuracy.'}
            </p>
          ) : (
            <div className="mt-4 space-y-3">
              {weakSubjects.map((w) => (
                <div key={w.subject.id} className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/70 p-3 dark:border-rose-900/50 dark:bg-rose-950/30">
                  <div>
                    <div className="text-sm font-bold text-[#0F2547] dark:text-white">{w.subject.title[lang]}</div>
                    <div className="text-xs text-slate-500">{w.attempted} attempted • {w.accuracy}% accuracy</div>
                  </div>
                  <Link to={`/daroga/practice?subject=${w.subject.id}`} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-700">
                    {lang === 'hi' ? 'अभ्यास करें' : 'Practice'}
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="pz-card p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? 'आधिकारिक BPSSC SI पैटर्न' : 'Verified BPSSC SI Pattern'}
            </h2>
            <a href={OFFICIAL_BPSSC_PORTAL} target="_blank" rel="noopener noreferrer" className="text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400">
              bpssc.bihar.gov.in
            </a>
          </div>
          <div className="mt-3 space-y-2.5">
            {DAROGA_EXAM_STAGES.map((st) => (
              <div key={st.id} className="rounded-xl border border-slate-200/80 p-3 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-bold text-[#0F2547] dark:text-white">{st.title[lang]}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${st.countsInMerit ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                    {st.countsInMerit ? (lang === 'hi' ? 'मेरिट पेपर' : 'Merit Paper') : (lang === 'hi' ? 'अर्हक' : 'Qualifying')}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {st.questions} MCQs • {st.totalMarks} marks (+{st.marksPerCorrect} / -{st.negativeMark}) • {st.durationMinutes} min
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
