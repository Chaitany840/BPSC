import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ExternalLink, Play } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { DAROGA_PYQ_PAPERS } from '@/data/daroga/pyqs';

export const DarogaPYQPage: React.FC = () => {
  const { prefs } = useApp();
  const lang = prefs.language;
  const [stageFilter, setStageFilter] = useState<'all' | 'prelims' | 'mains_gs' | 'mains_hindi'>('all');

  const papers = DAROGA_PYQ_PAPERS.filter((p) => stageFilter === 'all' || p.stage === stageFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'बिहार दरोगा पिछले वर्षों के प्रश्न (PYQ)' : 'Bihar Daroga Previous Year Papers (PYQs)'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi' ? 'सत्यापित BPSSC SI भर्ती चक्र मेटाडेटा और पैटर्न-आधारित मॉक अभ्यास।' : 'Verified BPSSC SI recruitment cycle metadata with honest source labeling.'}
          </p>
        </div>
        <select
          value={stageFilter}
          onChange={(e) => setStageFilter(e.target.value as typeof stageFilter)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          <option value="all">{lang === 'hi' ? 'सभी चरण' : 'All Stages'}</option>
          <option value="prelims">Prelims</option>
          <option value="mains_gs">Mains Paper-II (GS)</option>
          <option value="mains_hindi">Mains Paper-I (Hindi)</option>
        </select>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/80 p-4 text-xs leading-relaxed text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>
          <strong>{lang === 'hi' ? 'शून्य-फर्ज़ी PYQ नीति:' : 'Zero Fabricated PYQ Policy:'}</strong>{' '}
          {lang === 'hi'
            ? 'कोई भी मॉडल प्रश्न आधिकारिक BPSSC प्रश्न के रूप में प्रदर्शित नहीं किया जाता। मूल PDF प्रश्न एडमिन सत्यापन के बाद ही जोड़े जाएँगे।'
            : 'Authored practice questions are never labelled as official BPSSC PYQs. Verbatim historical papers are added only after source verification by an Admin.'}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {papers.map((p) => (
          <div key={p.id} className="pz-card flex flex-col justify-between p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                  {p.year} • {p.stage.replace('_', ' ').toUpperCase()}
                </span>
                <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  Metadata Verified
                </span>
              </div>
              <h2 className="mt-3 text-base font-extrabold text-[#0F2547] dark:text-white">{p.examName[lang]}</h2>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                {p.totalQuestions} MCQs • {p.totalMarks} marks (+2 / -{p.negativeMark}) • {p.durationMinutes} min
              </p>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{p.notes[lang]}</p>
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
              <a href={p.officialPortalUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400">
                bpssc.bihar.gov.in <ExternalLink className="h-3 w-3" />
              </a>
              <Link to={`/daroga/mock-tests?stage=${p.stage}`} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-bold text-white hover:bg-violet-700">
                <Play className="h-3.5 w-3.5 fill-current" />
                {lang === 'hi' ? 'पैटर्न सिम्युलेशन' : 'Pattern Simulation'}
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
