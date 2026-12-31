import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, ChevronDown, ChevronUp, Info, PlayCircle } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_SYLLABUS } from '@/data/daroga/syllabus';
import { getDarogaQuestionsBySubject } from '@/data/daroga';

export const DarogaSyllabusPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, toggleTopicComplete } = useDaroga();
  const lang = prefs.language;
  const [openSubjectId, setOpenSubjectId] = useState<string>(DAROGA_SYLLABUS[0].id);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'बिहार दरोगा (SI) पाठ्यक्रम' : 'Bihar Daroga (BPSSC SI) Syllabus'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi'
              ? 'आधिकारिक मुख्य विषयों और पूरक तैयारी विषयों की स्पष्ट पहचान के साथ।'
              : 'Clearly separates official BPSSC syllabus areas from recommended supplementary Bihar-specific study topics.'}
          </p>
        </div>
        <Link to="/daroga/practice" className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-bold text-white hover:bg-violet-700">
          <PlayCircle className="h-4 w-4" />
          {lang === 'hi' ? 'अभ्यास खोलें' : 'Open Practice'}
        </Link>
      </div>

      <div className="flex items-start gap-2.5 rounded-xl border border-violet-200 bg-violet-50/80 p-3.5 text-xs text-violet-900 dark:border-violet-900/60 dark:bg-violet-950/30 dark:text-violet-200">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          {lang === 'hi'
            ? 'सूचना: यह तैयारी ढाँचा आधिकारिक BPSSC प्रारंभिक व मुख्य परीक्षा अधिसूचना पर आधारित है। अंतिम पुष्टि हेतु सदैव bpssc.bihar.gov.in देखें।'
            : 'Verify topic headings against the latest official BPSSC notification at bpssc.bihar.gov.in. Supplementary topics are tagged clearly.'}
        </span>
      </div>

      <div className="space-y-4">
        {DAROGA_SYLLABUS.map((sub) => {
          const isOpen = openSubjectId === sub.id;
          const qCount = getDarogaQuestionsBySubject(sub.id).length;
          const totalT = sub.chapters.reduce((a, c) => a + c.topics.length, 0);
          const doneT = sub.chapters.reduce(
            (a, c) => a + c.topics.filter((t) => state.completedTopicIds.includes(t.id)).length,
            0
          );

          return (
            <div key={sub.id} className="pz-card overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenSubjectId(isOpen ? '' : sub.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition hover:bg-slate-50 dark:hover:bg-slate-900/40"
              >
                <div className="flex min-w-0 items-center gap-3.5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold text-white" style={{ backgroundColor: sub.accentColor }}>
                    {sub.code}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-[#0F2547] dark:text-white">{sub.title[lang]}</span>
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${sub.isOfficialHeading ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'}`}>
                        {sub.isOfficialHeading ? (lang === 'hi' ? 'आधिकारिक' : 'Official Area') : (lang === 'hi' ? 'पूरक अध्ययन' : 'Supplementary')}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {qCount} MCQs • {doneT}/{totalT} {lang === 'hi' ? 'टॉपिक पूर्ण' : 'topics done'} • Stage: {sub.stage.replace('_', ' ')}
                    </p>
                  </div>
                </div>
                {isOpen ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
              </button>

              {isOpen && (
                <div className="space-y-4 border-t border-slate-100 p-5 dark:border-slate-800">
                  <p className="text-sm text-slate-600 dark:text-slate-300">{sub.description[lang]}</p>
                  {sub.chapters.map((ch) => (
                    <div key={ch.id} className="space-y-2.5 rounded-xl bg-slate-50/80 p-4 dark:bg-slate-900/50">
                      <div className="flex items-center gap-2 text-sm font-bold text-[#0F2547] dark:text-white">
                        <BookOpen className="h-4 w-4 text-violet-600" />
                        {ch.title[lang]}
                      </div>
                      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                        {ch.topics.map((t) => {
                          const done = state.completedTopicIds.includes(t.id);
                          return (
                            <div key={t.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0D1E38]">
                              <div className="flex items-start justify-between gap-2">
                                <div className="font-bold text-sm text-[#0F2547] dark:text-white">{t.title[lang]}</div>
                                <button
                                  type="button"
                                  onClick={() => toggleTopicComplete(t.id)}
                                  className={`flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-bold transition ${
                                    done
                                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                                      : 'bg-slate-100 text-slate-600 hover:bg-violet-100 hover:text-violet-700 dark:bg-slate-800 dark:text-slate-300'
                                  }`}
                                >
                                  <CheckCircle2 className="h-3.5 w-3.5" />
                                  {done ? (lang === 'hi' ? 'पूर्ण' : 'Done') : (lang === 'hi' ? 'मार्क करें' : 'Mark')}
                                </button>
                              </div>
                              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300"><strong>{lang === 'hi' ? 'उद्देश्य:' : 'Objectives:'}</strong> {t.objectives[lang]}</p>
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400"><strong>{lang === 'hi' ? 'नोट्स:' : 'Notes:'}</strong> {t.notes[lang]}</p>
                              <div className="mt-3 flex flex-wrap gap-2">
                                <Link to={`/daroga/practice?subject=${sub.id}`} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-violet-700">
                                  {lang === 'hi' ? 'MCQ अभ्यास' : 'Practice MCQs'}
                                </Link>
                                <Link to="/daroga/classroom" className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:border-violet-400 dark:border-slate-700 dark:text-slate-300">
                                  {lang === 'hi' ? 'AI कक्षा' : 'AI Class'}
                                </Link>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
