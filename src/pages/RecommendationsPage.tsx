import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  Play,
  RefreshCw,
  Sparkles,
  Target,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { computeRecommendations } from '@/services/recommendationEngine';
import { getSubjectById, getTopicPath } from '@/data/syllabus';

export const RecommendationsPage: React.FC = () => {
  const { prefs, userState } = useApp();
  const lang = prefs.language;
  const navigate = useNavigate();

  const report = useMemo(
    () =>
      computeRecommendations({
        attempts: userState.attempts,
        mockResults: userState.mockResults,
        bookmarkedIds: userState.bookmarkedIds,
      }),
    [userState.attempts, userState.mockResults, userState.bookmarkedIds]
  );

  return (
    <div className="space-y-6">
      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2547] via-[#1E3A6E] to-[#7C3AED] p-6 text-white shadow-md sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
              <Brain className="h-3.5 w-3.5 text-amber-300" />
              {report.engine === 'hybrid_llm_ready'
                ? 'Hybrid AI Engine (LLM Ready)'
                : 'Rule-Based AI Engine • No Paid API Required'}
            </span>
            <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
              {lang === 'hi'
                ? 'AI-आधारित व्यक्तिगत अनुशंसाएँ'
                : 'AI Performance Recommendations'}
            </h1>
            <p className={`mt-1.5 text-sm text-white/90 ${lang === 'hi' ? 'font-hi' : ''}`}>
              {lang === 'hi'
                ? 'आपके हल किए गए प्रश्नों, मॉक टेस्ट स्कोर और कमजोर उप-विषयों के आधार पर स्वचालित अध्ययन योजना।'
                : 'Analyzes your practice accuracy and mock test breakdowns to prioritize weak subjects, suggest next topics, and curate targeted sessions.'}
            </p>
          </div>
          {report.recommendedQuestionIds.length > 0 && (
            <button
              type="button"
              onClick={() =>
                navigate(
                  `/practice?ids=${report.recommendedQuestionIds.join(
                    ','
                  )}&title=AI+Recommended+Practice+Set&mode=instant`
                )
              }
              className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#E86C1A] px-5 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#D65B12]"
            >
              <Play className="h-4 w-4 fill-current" />
              {lang === 'hi'
                ? `अनुशंसित अभ्यास (${report.recommendedQuestionIds.length})`
                : `Start Recommended Set (${report.recommendedQuestionIds.length} Qs)`}
            </button>
          )}
        </div>
      </div>

      {/* Personalized Action Plan */}
      <div className="pz-card p-5">
        <div className="mb-3 flex items-center gap-2 text-[#0F2547] dark:text-white">
          <Sparkles className="h-5 w-5 text-[#E86C1A]" />
          <h2 className="text-base font-bold">
            {lang === 'hi' ? 'आपकी आज की अध्ययन कार्य-योजना' : 'Your Personalized Action Plan'}
          </h2>
        </div>
        {report.actionPlan.length === 0 ? (
          <p className="text-sm text-slate-500">
            Attempt a few practice sets or a mock test so the engine can generate your personalized roadmap.
          </p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {report.actionPlan.map((step, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-blue-100 bg-[#EBF2FA]/60 p-3.5 text-sm text-[#0F2547] dark:border-blue-900/50 dark:bg-blue-950/25 dark:text-blue-100"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#0F2547] text-xs font-extrabold text-white dark:bg-[#E86C1A]">
                  {idx + 1}
                </span>
                <p className={`leading-relaxed ${lang === 'hi' ? 'font-hi' : ''}`}>{step[lang]}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Weak Subjects Priority + Strong Subjects */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="pz-card p-5">
          <div className="mb-4 flex items-center gap-2 text-rose-600 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
            <h2 className="text-base font-bold">
              {lang === 'hi' ? 'प्राथमिक कमजोर विषय (अधिक अभ्यास करें)' : 'Priority Weak Subjects'}
            </h2>
          </div>
          {report.weakSubjects.length === 0 ? (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5" />
              All attempted subjects are currently above 70% accuracy!
            </div>
          ) : (
            <div className="space-y-3">
              {report.weakSubjects.map((ws) => {
                const sub = getSubjectById(ws.subjectId);
                return (
                  <div
                    key={ws.subjectId}
                    className="rounded-xl border border-rose-100 bg-rose-50/40 p-4 dark:border-rose-900/50 dark:bg-rose-950/20"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-bold text-[#0F2547] dark:text-white">
                        {sub?.title[lang] ?? ws.subjectId}
                      </div>
                      <span className="rounded-full bg-rose-100 px-2.5 py-0.5 text-xs font-extrabold text-rose-700 dark:bg-rose-900 dark:text-rose-200">
                        {ws.accuracy}% accuracy
                      </span>
                    </div>
                    <p className={`mt-1.5 text-xs text-slate-600 dark:text-slate-300 ${lang === 'hi' ? 'font-hi' : ''}`}>
                      {ws.reason[lang]}
                    </p>
                    <div className="mt-3 flex justify-end">
                      <Link
                        to={`/subjects/${ws.subjectId}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#E86C1A] hover:underline"
                      >
                        {lang === 'hi' ? 'अभी अभ्यास करें' : 'Practice Subject'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Weak Topics + Revision Suggestion */}
        <div className="space-y-5">
          <div className="pz-card p-5">
            <div className="mb-3 flex items-center gap-2 text-[#0F2547] dark:text-white">
              <Target className="h-5 w-5 text-[#E86C1A]" />
              <h2 className="text-base font-bold">
                {lang === 'hi' ? 'सुझाए गए कमजोर उप-विषय' : 'Suggested Weak Topics'}
              </h2>
            </div>
            {report.weakTopics.length === 0 ? (
              <p className="text-xs text-slate-500">No weak topics detected yet.</p>
            ) : (
              <div className="space-y-2.5">
                {report.weakTopics.slice(0, 5).map((wt) => {
                  const ref = getTopicPath(wt.topicId);
                  return (
                    <Link
                      key={wt.topicId}
                      to={`/subjects/${wt.subjectId}/${wt.sectionId}/${wt.chapterId}/${wt.topicId}`}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-sm transition hover:border-[#E86C1A]/50 dark:border-slate-800 dark:bg-slate-900/50"
                    >
                      <div className="min-w-0">
                        <div className="truncate font-semibold text-[#0F2547] dark:text-slate-100">
                          {ref?.topic.title[lang] ?? wt.topicId}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {ref?.subject.shortTitle[lang]} • {wt.correct}/{wt.attempted}
                        </div>
                      </div>
                      <span className="ml-2 shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {wt.accuracy}%
                      </span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pz-card flex flex-wrap items-center justify-between gap-3 p-5">
            <div>
              <div className="flex items-center gap-2 text-sm font-bold text-[#0F2547] dark:text-white">
                <RefreshCw className="h-4 w-4 text-[#E86C1A]" />
                {lang === 'hi' ? 'अनुशंसित रिवीजन सत्र' : 'Recommended Revision Session'}
              </div>
              <p className="mt-0.5 text-xs text-slate-500">
                {report.recommendedRevisionIds.length} incorrect + bookmarked items queued
              </p>
            </div>
            <Link
              to="/revision"
              className="rounded-xl bg-[#0F2547] px-4 py-2 text-xs font-bold text-white hover:bg-[#1E3A6E] dark:bg-[#E86C1A]"
            >
              {lang === 'hi' ? 'रिवीजन शुरू करें' : 'Start Revision'}
            </Link>
          </div>
        </div>
      </div>

      {/* Untouched Syllabus Coverage */}
      {report.untouchedSubjects.length > 0 && (
        <div className="pz-card p-5">
          <div className="mb-3 flex items-center gap-2 text-[#0F2547] dark:text-white">
            <Compass className="h-5 w-5 text-[#1E3A6E] dark:text-blue-400" />
            <h2 className="text-base font-bold">
              {lang === 'hi' ? 'अन्वेषित नहीं किए गए विषय' : 'Untouched Syllabus Areas'}
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {report.untouchedSubjects.map((sid) => {
              const s = getSubjectById(sid);
              return (
                <Link
                  key={sid}
                  to={`/subjects/${sid}`}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-[#0F2547] transition hover:border-[#E86C1A] hover:text-[#E86C1A] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {s?.title[lang] ?? sid} →
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* LLM Readiness Architecture Note */}
      <div className="rounded-xl border border-slate-200 bg-slate-100/80 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
        <strong>Architecture Note:</strong> Currently powered by a deterministic, zero-cost{' '}
        <code>rule_based_v1</code> recommendation engine. To plug in an LLM API later, set{' '}
        <code>LLM_ENABLED=true</code> and <code>LLM_API_KEY</code> in <code>server/.env</code>.
      </div>
    </div>
  );
};
