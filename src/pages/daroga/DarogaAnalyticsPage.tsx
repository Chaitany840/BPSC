import React, { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_SYLLABUS } from '@/data/daroga/syllabus';
import { safePercent } from '@/utils/format';

export const DarogaAnalyticsPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, resetDarogaProgress } = useDaroga();
  const lang = prefs.language;

  const total = state.attempts.length;
  const correct = state.attempts.filter((a) => a.isCorrect).length;
  const accuracy = safePercent(correct, total);

  const subjectChart = useMemo(
    () =>
      DAROGA_SYLLABUS.map((s) => {
        const rows = state.attempts.filter((a) => a.subjectId === s.id);
        const ok = rows.filter((a) => a.isCorrect).length;
        return {
          name: s.code,
          attempted: rows.length,
          accuracy: safePercent(ok, rows.length),
        };
      }),
    [state.attempts]
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'बिहार दरोगा प्रदर्शन विश्लेषण' : 'Bihar Daroga Performance Analytics'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">Strictly isolated from your BPSC PrepZone statistics.</p>
        </div>
        {total > 0 && (
          <button type="button" onClick={resetDarogaProgress} className="rounded-xl border border-rose-200 px-3.5 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900">
            Reset Daroga Progress
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="pz-card p-4"><div className="text-xs text-slate-500">Total Attempts</div><div className="mt-1 text-2xl font-extrabold text-[#0F2547] dark:text-white">{total}</div></div>
        <div className="pz-card p-4"><div className="text-xs text-slate-500">Overall Accuracy</div><div className="mt-1 text-2xl font-extrabold text-emerald-600">{total ? `${accuracy}%` : '—'}</div></div>
        <div className="pz-card p-4"><div className="text-xs text-slate-500">Mocks Completed</div><div className="mt-1 text-2xl font-extrabold text-violet-600">{state.mockResults.length}</div></div>
        <div className="pz-card p-4"><div className="text-xs text-slate-500">PET Trials Logged</div><div className="mt-1 text-2xl font-extrabold text-amber-600">{state.physicalLogs.length}</div></div>
      </div>

      <section className="pz-card p-5">
        <h2 className="mb-4 text-base font-extrabold text-[#0F2547] dark:text-white">Subject-Wise Accuracy (%)</h2>
        {total === 0 ? (
          <p className="py-12 text-center text-sm text-slate-500">No Daroga attempts recorded yet. Practice MCQs or take a mock test to populate live charts.</p>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={subjectChart}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="accuracy" fill="#7C3AED" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
};
