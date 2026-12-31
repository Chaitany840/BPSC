import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Flag, Play, RotateCcw, Trophy } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_QUESTION_BANK, getDarogaQuestionsByStage, getDarogaQuestionsBySubject } from '@/data/daroga';
import { DAROGA_SYLLABUS } from '@/data/daroga/syllabus';
import { computeMockScore, formatClock } from '@/utils/format';
import { DarogaMockResult, DarogaQuestion } from '@/types/daroga';
import { OptionKey } from '@/types';

const OPTION_KEYS: OptionKey[] = ['A', 'B', 'C', 'D'];

export const DarogaMockTestsPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, recordMockResult } = useDaroga();
  const [searchParams] = useSearchParams();
  const lang = prefs.language;

  const [active, setActive] = useState<{ title: string; type: DarogaMockResult['type']; subjectId?: string; questions: DarogaQuestion[]; limitSec: number } | null>(null);
  const [idx, setIdx] = useState(0);
  const [responses, setResponses] = useState<Record<string, OptionKey>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [remaining, setRemaining] = useState(0);
  const [result, setResult] = useState<DarogaMockResult | null>(null);
  const submittedRef = useRef(false);

  const launch = (title: string, type: DarogaMockResult['type'], questions: DarogaQuestion[], minutes: number, subjectId?: string) => {
    if (questions.length === 0) return;
    submittedRef.current = false;
    setResult(null);
    setResponses({});
    setMarked({});
    setIdx(0);
    setRemaining(minutes * 60);
    setActive({ title, type, subjectId, questions, limitSec: minutes * 60 });
  };

  const finishMock = useCallback(
    (auto = false) => {
      if (!active || submittedRef.current) return;
      submittedRef.current = true;
      let correct = 0;
      let incorrect = 0;
      let unattempted = 0;
      const subMap = new Map<string, { total: number; correct: number; incorrect: number }>();
      for (const q of active.questions) {
        const picked = responses[q.id];
        const s = subMap.get(q.subjectId) ?? { total: 0, correct: 0, incorrect: 0 };
        s.total += 1;
        if (!picked) unattempted += 1;
        else if (picked === q.correctOption) {
          correct += 1;
          s.correct += 1;
        } else {
          incorrect += 1;
          s.incorrect += 1;
        }
        subMap.set(q.subjectId, s);
      }
      const score = computeMockScore({
        correct,
        incorrect,
        unattempted,
        marksPerCorrect: 2,
        negativeMark: 0.2,
      });
      const saved = recordMockResult({
        title: active.title,
        type: active.type,
        subjectId: active.subjectId,
        totalQuestions: active.questions.length,
        attempted: score.attempted,
        correct,
        incorrect,
        unattempted,
        marksPerCorrect: 2,
        negativeMark: 0.2,
        negativeDeducted: score.negativeDeducted,
        totalMarks: score.totalMarks,
        maxMarks: score.maxMarks,
        accuracy: score.accuracy,
        timeTakenSec: Math.max(1, active.limitSec - remaining),
        autoSubmitted: auto,
        subjectBreakdown: Array.from(subMap.entries()).map(([subjectId, v]) => ({
          subjectId,
          ...v,
          accuracy: v.correct + v.incorrect > 0 ? Math.round((v.correct / (v.correct + v.incorrect)) * 100) : 0,
        })),
      });
      setResult(saved);
    },
    [active, responses, remaining, recordMockResult]
  );

  useEffect(() => {
    if (!active || result) return;
    const id = window.setInterval(() => {
      setRemaining((r) => (r <= 1 ? 0 : r - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [active, result]);

  useEffect(() => {
    if (active && !result && remaining === 0) {
      finishMock(true);
    }
  }, [active, result, remaining, finishMock]);

  const templates = useMemo(
    () => [
      {
        title: 'BPSSC SI Prelims Pattern Simulation (+2 / -0.2)',
        type: 'full_prelims' as const,
        questions: getDarogaQuestionsByStage('prelims'),
        minutes: 30,
        desc: 'General Knowledge, Current Affairs, History, Geography, Polity, Economy, Science & Bihar Special.',
      },
      {
        title: 'Mains Paper-II Merit Simulation (+2 / -0.2)',
        type: 'mains_gs' as const,
        questions: getDarogaQuestionsByStage('mains_gs'),
        minutes: 35,
        desc: 'GS + Mathematics & Logical Reasoning — models the final merit-deciding paper.',
      },
      {
        title: 'Mains Paper-I General Hindi Drill (+2 / -0.2)',
        type: 'mains_hindi' as const,
        questions: getDarogaQuestionsByStage('mains_hindi'),
        minutes: 10,
        desc: 'Sandhi, Samas, Vilom, Paryayvachi, Muhavare & Spelling (30% qualifying bar).',
      },
    ],
    []
  );

  // Auto-hint from query param
  const hintedStage = searchParams.get('stage');

  if (result && active) {
    return (
      <div className="space-y-6">
        <div className="pz-card p-6 text-center">
          <Trophy className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-2 text-2xl font-extrabold text-[#0F2547] dark:text-white">{result.title}</h1>
          <p className="mt-1 text-xs text-slate-500">{result.autoSubmitted ? 'Auto-submitted on timer expiry' : 'Submitted successfully'} • BPSSC +2 / -0.2 Marking</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl bg-violet-50 p-3 dark:bg-violet-950/40"><div className="text-xs text-slate-500">Score</div><div className="text-xl font-extrabold text-violet-700 dark:text-violet-300">{result.totalMarks}/{result.maxMarks}</div></div>
            <div className="rounded-xl bg-emerald-50 p-3 dark:bg-emerald-950/40"><div className="text-xs text-slate-500">Correct</div><div className="text-xl font-extrabold text-emerald-700 dark:text-emerald-300">{result.correct}</div></div>
            <div className="rounded-xl bg-rose-50 p-3 dark:bg-rose-950/40"><div className="text-xs text-slate-500">Incorrect (-{result.negativeDeducted})</div><div className="text-xl font-extrabold text-rose-700 dark:text-rose-300">{result.incorrect}</div></div>
            <div className="rounded-xl bg-slate-100 p-3 dark:bg-slate-800"><div className="text-xs text-slate-500">Accuracy</div><div className="text-xl font-extrabold text-[#0F2547] dark:text-white">{result.accuracy}%</div></div>
          </div>
          <div className="mt-5 flex justify-center gap-3">
            <button type="button" onClick={() => { setActive(null); setResult(null); }} className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white">
              <RotateCcw className="h-4 w-4" /> Back to Mock Tests
            </button>
          </div>
        </div>
        <div className="pz-card space-y-3 p-5">
          <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">Detailed Answer Review</h2>
          {active.questions.map((q, i) => {
            const pick = responses[q.id];
            const ok = pick === q.correctOption;
            return (
              <div key={q.id} className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#0F2547] dark:text-white">
                  <span>Q{i + 1}. {q.questionText[lang]}</span>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${!pick ? 'bg-slate-100 text-slate-600' : ok ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                    {!pick ? 'Unattempted' : ok ? 'Correct (+2)' : 'Incorrect (-0.2)'}
                  </span>
                </div>
                <div className="mt-1 text-xs text-slate-500">Your answer: <strong>{pick || '—'}</strong> • Correct: <strong>{q.correctOption}</strong></div>
                <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{q.explanation[lang]}</p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (active) {
    const q = active.questions[idx];
    const pick = responses[q.id];
    return (
      <div className="space-y-4">
        <div className="pz-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div>
            <div className="text-sm font-extrabold text-[#0F2547] dark:text-white">{active.title}</div>
            <div className="text-xs text-slate-500">Q {idx + 1}/{active.questions.length} • +2 correct / -0.2 wrong</div>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-sm font-extrabold ${remaining < 60 ? 'bg-rose-100 text-rose-700' : 'bg-violet-100 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'}`}>
              <Clock className="h-4 w-4" /> {formatClock(remaining)}
            </span>
            <button type="button" onClick={() => finishMock(false)} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700">
              Submit Test
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-4">
          <div className="pz-card space-y-4 p-6 lg:col-span-3">
            <div className="whitespace-pre-line text-base font-bold text-[#0F2547] dark:text-white">{q.questionText[lang]}</div>
            <div className="space-y-2">
              {OPTION_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setResponses((p) => ({ ...p, [q.id]: key }))}
                  className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm font-medium ${pick === key ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/40' : 'border-slate-200 hover:border-violet-300 dark:border-slate-700'}`}
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 text-xs font-bold dark:bg-slate-800">{key}</span>
                  <span>{q.options[key][lang]}</span>
                </button>
              ))}
            </div>
            <div className="flex flex-wrap justify-between gap-2 pt-3">
              <button type="button" onClick={() => setMarked((p) => ({ ...p, [q.id]: !p[q.id] }))} className={`inline-flex items-center gap-1 rounded-xl border px-3 py-2 text-xs font-bold ${marked[q.id] ? 'border-amber-400 bg-amber-50 text-amber-700' : 'border-slate-200 text-slate-600 dark:border-slate-700'}`}>
                <Flag className="h-3.5 w-3.5" /> {marked[q.id] ? 'Marked' : 'Mark Review'}
              </button>
              <div className="flex gap-2">
                <button type="button" disabled={idx === 0} onClick={() => setIdx((i) => i - 1)} className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold disabled:opacity-40 dark:border-slate-700">Previous</button>
                <button type="button" disabled={idx >= active.questions.length - 1} onClick={() => setIdx((i) => i + 1)} className="rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-40">Next</button>
              </div>
            </div>
          </div>
          <aside className="pz-card h-fit p-4">
            <div className="mb-2 text-xs font-bold uppercase text-slate-500">Palette</div>
            <div className="grid grid-cols-5 gap-1.5">
              {active.questions.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setIdx(i)}
                  className={`rounded-lg py-1.5 text-xs font-bold ${
                    marked[item.id]
                      ? 'bg-amber-400 text-amber-950'
                      : responses[item.id]
                      ? 'bg-emerald-500 text-white'
                      : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                  } ${i === idx ? 'ring-2 ring-violet-600' : ''}`}
                >
                  {i + 1}
                </button>
              ))}
            </div>
          </aside>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
          {lang === 'hi' ? 'बिहार दरोगा मॉक टेस्ट (+2 / -0.2)' : 'Bihar Daroga Mock Tests (+2 / -0.2)'}
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {lang === 'hi' ? 'प्रारंभिक, मुख्य हिंदी व मेरिट पेपर-II सिम्युलेशन — BPSC मॉक सिस्टम से पूर्णतः पृथक।' : 'Separate BPSSC SI marking engine (+2 correct, -0.2 wrong) without affecting BPSC tests.'}
          {hintedStage && ` • Highlighting ${hintedStage.replace('_', ' ')}`}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {templates.map((t) => (
          <div key={t.title} className="pz-card flex flex-col justify-between p-5">
            <div>
              <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                {t.questions.length} MCQs • {t.minutes} min
              </span>
              <h2 className="mt-3 text-base font-extrabold text-[#0F2547] dark:text-white">{t.title}</h2>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">{t.desc}</p>
            </div>
            <button type="button" onClick={() => launch(t.title, t.type, t.questions, t.minutes)} className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-violet-700">
              <Play className="h-4 w-4 fill-current" /> Start Mock Test
            </button>
          </div>
        ))}
      </div>

      <section className="pz-card p-5">
        <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">Subject-Wise Mini Mocks</h2>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {DAROGA_SYLLABUS.map((s) => {
            const qs = getDarogaQuestionsBySubject(s.id);
            return (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 dark:border-slate-800">
                <div>
                  <div className="text-sm font-bold text-[#0F2547] dark:text-white">{s.shortTitle[lang]}</div>
                  <div className="text-xs text-slate-500">{qs.length} Qs • {Math.max(5, qs.length)} min</div>
                </div>
                <button
                  type="button"
                  disabled={qs.length === 0}
                  onClick={() => launch(`${s.shortTitle.en} Mini Mock`, 'subject', qs, Math.max(5, qs.length), s.id)}
                  className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-600 disabled:opacity-40 dark:bg-violet-600"
                >
                  Start
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {state.mockResults.length > 0 && (
        <section className="pz-card p-5">
          <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">Recent Daroga Mock History ({state.mockResults.length})</h2>
          <div className="mt-3 space-y-2">
            {state.mockResults.slice(0, 5).map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                <div className="flex items-center gap-2 font-bold text-[#0F2547] dark:text-white">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" /> {r.title}
                </div>
                <div className="font-semibold text-slate-600 dark:text-slate-300">
                  {r.totalMarks}/{r.maxMarks} marks • {r.accuracy}% accuracy
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      <div className="text-[11px] text-slate-400">Daroga Bank Pool: {DAROGA_QUESTION_BANK.length} verified original bilingual questions.</div>
    </div>
  );
};
