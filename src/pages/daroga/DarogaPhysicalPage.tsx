import React, { useState } from 'react';
import { Activity, CheckCircle2, Info, Plus, Trash2, XCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_PET_STANDARDS, DAROGA_PST_STANDARDS, OPTIONAL_TRAINING_PLAN } from '@/data/daroga/examPattern';
import { formatClock, todayKey } from '@/utils/format';

export const DarogaPhysicalPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, setPhysicalProfile, addPhysicalLog, deletePhysicalLog } = useDaroga();
  const lang = prefs.language;

  const pet = DAROGA_PET_STANDARDS[state.physicalGender];
  const [date, setDate] = useState(todayKey());
  const [runMin, setRunMin] = useState('6');
  const [runSec, setRunSec] = useState('45');
  const [highJump, setHighJump] = useState('3.5');
  const [longJump, setLongJump] = useState('11');
  const [shotPut, setShotPut] = useState('15');
  const [notes, setNotes] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const totalSec = Math.max(60, (Number(runMin) || 0) * 60 + (Number(runSec) || 0));
    addPhysicalLog({
      date,
      runDistanceKm: pet.runDistanceKm,
      runTimeSec: totalSec,
      highJumpFt: Number(highJump) || 0,
      longJumpFt: Number(longJump) || 0,
      shotPutFt: Number(shotPut) || 0,
      notes: notes.trim() || undefined,
    });
    setNotes('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'शारीरिक तैयारी (PST एवं PET)' : 'Physical Preparation (PST & PET)'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi' ? 'आधिकारिक मानक बनाम वैकल्पिक अभ्यास योजना — अपनी प्रगति ट्रैक करें।' : 'Official BPSSC qualifying benchmarks clearly separated from optional fitness guidance.'}
          </p>
        </div>
        <div className="flex gap-2">
          <select value={state.physicalGender} onChange={(e) => setPhysicalProfile(e.target.value as 'male' | 'female', state.physicalCategory)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <option value="male">Male Standards</option>
            <option value="female">Female Standards</option>
          </select>
          <select value={state.physicalCategory} onChange={(e) => setPhysicalProfile(state.physicalGender, e.target.value as 'gen_bc' | 'ebc' | 'sc_st')} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-white">
            <option value="gen_bc">General / BC</option>
            <option value="ebc">EBC</option>
            <option value="sc_st">SC / ST</option>
          </select>
        </div>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/30 dark:text-emerald-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>Always cross-check exact category measurements in the latest official BPSSC recruitment notification. Training schedules below are optional fitness guidance and do not guarantee qualification.</span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="pz-card p-5">
          <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">Official PST (Height & Chest)</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-700">
                  <th className="py-2 pr-3">Category</th>
                  <th className="py-2 pr-3">Height</th>
                  <th className="py-2">Chest / Weight</th>
                </tr>
              </thead>
              <tbody>
                {DAROGA_PST_STANDARDS.map((r) => (
                  <tr key={r.category.en} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="py-2.5 pr-3 font-semibold text-[#0F2547] dark:text-white">{r.category[lang]}</td>
                    <td className="py-2.5 pr-3 font-bold text-violet-700 dark:text-violet-300">{r.height}</td>
                    <td className="py-2.5 text-slate-600 dark:text-slate-300">{r.chest !== 'N/A' ? r.chest : r.weight}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="pz-card p-5">
          <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">
            Official PET Qualifying Targets ({state.physicalGender.toUpperCase()})
          </h2>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-xl bg-violet-50 p-3.5 dark:bg-violet-950/40"><div className="text-xs text-slate-500">Running</div><div className="mt-1 font-extrabold text-[#0F2547] dark:text-white">{pet.runLabel[lang]}</div></div>
            <div className="rounded-xl bg-emerald-50 p-3.5 dark:bg-emerald-950/40"><div className="text-xs text-slate-500">High Jump</div><div className="mt-1 font-extrabold text-[#0F2547] dark:text-white">Min {pet.highJumpFt} ft</div></div>
            <div className="rounded-xl bg-sky-50 p-3.5 dark:bg-sky-950/40"><div className="text-xs text-slate-500">Long Jump</div><div className="mt-1 font-extrabold text-[#0F2547] dark:text-white">Min {pet.longJumpFt} ft</div></div>
            <div className="rounded-xl bg-amber-50 p-3.5 dark:bg-amber-950/40"><div className="text-xs text-slate-500">Shot Put</div><div className="mt-1 font-extrabold text-[#0F2547] dark:text-white">{pet.shotPutLabel[lang]}</div></div>
          </div>
        </section>
      </div>

      {/* Personal Progress Tracker */}
      <section className="pz-card p-5">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-emerald-600" />
          <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">Log Personal PET Practice Trial</h2>
        </div>
        <form onSubmit={handleAdd} className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-6">
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" required />
          <input type="number" min="0" value={runMin} onChange={(e) => setRunMin(e.target.value)} placeholder="Run Min" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" required />
          <input type="number" min="0" max="59" value={runSec} onChange={(e) => setRunSec(e.target.value)} placeholder="Run Sec" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" required />
          <input type="number" step="0.1" value={highJump} onChange={(e) => setHighJump(e.target.value)} placeholder="High Jump (ft)" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" required />
          <input type="number" step="0.1" value={longJump} onChange={(e) => setLongJump(e.target.value)} placeholder="Long Jump (ft)" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" required />
          <input type="number" step="0.1" value={shotPut} onChange={(e) => setShotPut(e.target.value)} placeholder="Shot Put (ft)" className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-900 dark:text-white" required />
          <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes (e.g. morning track session)" className="col-span-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs sm:col-span-5 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          <button type="submit" className="inline-flex items-center justify-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-700">
            <Plus className="h-4 w-4" /> Log Trial
          </button>
        </form>

        {state.physicalLogs.length > 0 && (
          <div className="mt-4 space-y-2">
            {state.physicalLogs.map((l) => {
              const passAll =
                l.runTimeSec <= pet.runMaxSec &&
                l.highJumpFt >= pet.highJumpFt &&
                l.longJumpFt >= pet.longJumpFt &&
                l.shotPutFt >= pet.shotPutFt;
              return (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-bold text-[#0F2547] dark:text-white">{l.date}</span>
                    <span>Run: <strong>{formatClock(l.runTimeSec)}</strong></span>
                    <span>HJ: <strong>{l.highJumpFt} ft</strong></span>
                    <span>LJ: <strong>{l.longJumpFt} ft</strong></span>
                    <span>SP: <strong>{l.shotPutFt} ft</strong></span>
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-bold ${passAll ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                      {passAll ? <CheckCircle2 className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                      {passAll ? 'Qualifying' : 'In Progress'}
                    </span>
                  </div>
                  <button type="button" onClick={() => deletePhysicalLog(l.id)} className="text-slate-400 hover:text-rose-600" aria-label="Delete log">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="pz-card p-5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">Optional 8-Week Fitness Guidance</h2>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">Non-Official Recommendation</span>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {OPTIONAL_TRAINING_PLAN.map((w) => (
            <div key={w.week.en} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
              <div className="text-sm font-bold text-violet-700 dark:text-violet-300">{w.week[lang]}</div>
              <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">{w.detail[lang]}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
