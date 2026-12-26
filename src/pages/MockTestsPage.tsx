import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Clock,
  FileCheck2,
  Play,
  SlidersHorizontal,
  Trophy,
  X,
} from 'lucide-react';
import { MOCK_TEMPLATES, MockTemplateMeta } from '@/data/mockTemplates';
import { SUBJECTS } from '@/data/syllabus';
import { getQuestionsBySubject } from '@/data/questions';
import { useApp } from '@/context/AppContext';
import { computeNegativeLabel, formatDuration, relativeDateLabel } from '@/utils/format';

export const MockTestsPage: React.FC = () => {
  const { prefs, userState } = useApp();
  const lang = prefs.language;
  const navigate = useNavigate();

  const [selectedTemplate, setSelectedTemplate] = useState<MockTemplateMeta | null>(null);
  const [questionCount, setQuestionCount] = useState(15);
  const [durationMin, setDurationMin] = useState(15);
  const [negativeMark, setNegativeMark] = useState<number>(1 / 3);
  const [subjectId, setSubjectId] = useState<string>(SUBJECTS[0].id);

  const openConfigurator = (tpl: MockTemplateMeta) => {
    setSelectedTemplate(tpl);
    setQuestionCount(tpl.defaultQuestions);
    setDurationMin(tpl.defaultDurationMin);
    setNegativeMark(tpl.defaultNegative);
    if (tpl.type === 'subject') {
      const firstCount = getQuestionsBySubject(subjectId).length;
      setQuestionCount(Math.min(tpl.defaultQuestions, firstCount));
    }
  };

  const launchMockTest = () => {
    if (!selectedTemplate) return;
    const params = new URLSearchParams({
      type: selectedTemplate.type,
      count: String(questionCount),
      duration: String(durationMin),
      negative: negativeMark.toFixed(4),
      title:
        selectedTemplate.type === 'subject'
          ? `${SUBJECTS.find((s) => s.id === subjectId)?.title.en ?? ''} Mock Test`
          : selectedTemplate.title.en,
    });
    if (selectedTemplate.type === 'subject') {
      params.set('subject', subjectId);
    }
    navigate(`/mock-tests/take?${params.toString()}`);
  };

  const maxForCurrent =
    selectedTemplate?.type === 'subject'
      ? getQuestionsBySubject(subjectId).length
      : selectedTemplate?.maxQuestions ?? 60;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2547] via-[#163361] to-[#E86C1A] p-6 text-white shadow-md sm:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white">
          <FileCheck2 className="h-3.5 w-3.5" />
          {lang === 'hi' ? 'टाइमर एवं नकारात्मक अंकन सहित' : 'Countdown Timer & Negative Marking'}
        </span>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {lang === 'hi' ? 'बीपीएससी मॉक टेस्ट प्रणाली' : 'Mock Test System'}
        </h1>
        <p className={`mt-1.5 max-w-2xl text-sm text-white/90 ${lang === 'hi' ? 'font-hi' : ''}`}>
          {lang === 'hi'
            ? 'चार प्रकार के मॉक टेस्ट: मिनी, विषय-वार, पूर्ण-लंबाई और उन्नत। समय समाप्त होने पर स्वतः सबमिट और विस्तृत विषय-वार परिणाम विश्लेषण।'
            : 'Take Mini, Subject-wise, Full-Length BPSC, or Advanced analytical mocks with configurable question counts, timer, auto-submit, and negative marking.'}
        </p>
      </div>

      {/* 4 Mock Test Type Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {MOCK_TEMPLATES.map((tpl) => (
          <div key={tpl.type} className="pz-card pz-card-hover flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span
                  className="rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-white"
                  style={{ backgroundColor: tpl.accent }}
                >
                  {tpl.badge[lang]}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  <Clock className="h-3.5 w-3.5" />
                  {tpl.defaultDurationMin} {lang === 'hi' ? 'मि' : 'min'}
                </span>
              </div>

              <h2 className={`mt-4 text-xl font-extrabold text-[#0F2547] dark:text-white ${lang === 'hi' ? 'font-hi' : ''}`}>
                {tpl.title[lang]}
              </h2>
              <p className="mt-0.5 text-xs font-semibold text-[#E86C1A]">{tpl.tagline[lang]}</p>
              <p className={`mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm ${lang === 'hi' ? 'font-hi' : ''}`}>
                {tpl.description[lang]}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                  {tpl.defaultQuestions} {lang === 'hi' ? 'प्रश्न (डिफ़ॉल्ट)' : 'Qs (default)'}
                </span>
                <span className="rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                  {lang === 'hi' ? 'नेगेटिव: -1/3' : 'Negative: -1/3'}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => openConfigurator(tpl)}
              className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2547] py-2.5 text-sm font-bold text-white transition hover:bg-[#E86C1A] dark:bg-[#E86C1A] dark:hover:bg-[#D65B12]"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {lang === 'hi' ? 'कॉन्फ़िगर करें व शुरू करें' : 'Configure & Start Test'}
            </button>
          </div>
        ))}
      </div>

      {/* Previous Mock Attempts */}
      <div className="pz-card p-5">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#E86C1A]" />
            <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
              {lang === 'hi' ? 'पिछले मॉक टेस्ट परिणाम' : 'Previous Mock Test Attempts'}
            </h2>
          </div>
          <Link to="/analytics" className="text-xs font-semibold text-[#E86C1A] hover:underline">
            {lang === 'hi' ? 'विश्लेषण देखें →' : 'View Analytics →'}
          </Link>
        </div>

        {userState.mockResults.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            {lang === 'hi'
              ? 'अभी तक कोई मॉक टेस्ट पूरा नहीं किया गया है।'
              : 'No mock tests completed yet. Launch one above!'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-[11px] uppercase tracking-wider text-slate-500 dark:border-slate-800">
                  <th className="py-2.5 pr-4">{lang === 'hi' ? 'टेस्ट' : 'Test'}</th>
                  <th className="py-2.5 px-3">{lang === 'hi' ? 'अंक' : 'Marks'}</th>
                  <th className="py-2.5 px-3">{lang === 'hi' ? 'सटीकता' : 'Accuracy'}</th>
                  <th className="py-2.5 px-3">{lang === 'hi' ? 'समय' : 'Time'}</th>
                  <th className="py-2.5 px-3">{lang === 'hi' ? 'तिथि' : 'Date'}</th>
                  <th className="py-2.5 pl-3 text-right">{lang === 'hi' ? 'समीक्षा' : 'Review'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {userState.mockResults.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                    <td className="py-3 pr-4 font-semibold text-[#0F2547] dark:text-slate-100">
                      {r.title}
                      <div className="text-[11px] font-normal text-slate-500">
                        {r.correct}✓ • {r.incorrect}✗ • {r.unattempted} skipped
                      </div>
                    </td>
                    <td className="px-3 font-extrabold text-[#0F2547] dark:text-white">
                      {r.totalMarks}/{r.maxMarks}
                    </td>
                    <td className="px-3">
                      <span
                        className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                          r.accuracy >= 75
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                            : r.accuracy >= 50
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                        }`}
                      >
                        {r.accuracy}%
                      </span>
                    </td>
                    <td className="px-3 text-slate-600 dark:text-slate-300">
                      {formatDuration(r.timeTakenSec, lang)}
                    </td>
                    <td className="px-3 text-slate-500">{relativeDateLabel(r.completedAt, lang)}</td>
                    <td className="pl-3 text-right">
                      <Link
                        to={`/mock-tests/result/${r.id}`}
                        className="inline-flex items-center gap-1 font-bold text-[#E86C1A] hover:underline"
                      >
                        {lang === 'hi' ? 'परिणाम' : 'Results'}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Test Configurator & Pre-Test Instructions Modal */}
      {selectedTemplate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071224]/65 p-4 backdrop-blur-sm">
          <div className="pz-card relative max-h-[90vh] w-full max-w-lg overflow-y-auto p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedTemplate(null)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>

            <h3 className="text-lg font-extrabold text-[#0F2547] dark:text-white">
              {selectedTemplate.title[lang]}
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? 'टेस्ट शुरू करने से पहले नियम एवं पैरामीटर सेट करें।'
                : 'Customize settings and review exam instructions before starting.'}
            </p>

            <div className="mt-5 space-y-4">
              {selectedTemplate.type === 'subject' && (
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    {lang === 'hi' ? 'विषय चुनें' : 'Select Subject'}
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => {
                      const id = e.target.value;
                      setSubjectId(id);
                      const avail = getQuestionsBySubject(id).length;
                      setQuestionCount((prev) => Math.min(prev, avail));
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium text-[#0B1B33] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.title[lang]} ({getQuestionsBySubject(s.id).length} Qs)
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    {lang === 'hi' ? 'प्रश्नों की संख्या' : 'Questions'} ({maxForCurrent} max)
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={maxForCurrent}
                    value={questionCount}
                    onChange={(e) =>
                      setQuestionCount(
                        Math.max(5, Math.min(maxForCurrent, Number(e.target.value) || 5))
                      )
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                    {lang === 'hi' ? 'समय (मिनट)' : 'Timer (Minutes)'}
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={durationMin}
                    onChange={(e) =>
                      setDurationMin(Math.max(5, Math.min(180, Number(e.target.value) || 10)))
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                  {lang === 'hi' ? 'नकारात्मक अंकन पैटर्न' : 'Negative Marking Pattern'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { val: 0, label: lang === 'hi' ? 'शून्य (0)' : 'None (0)' },
                    { val: 0.25, label: '-0.25 (1/4th)' },
                    { val: 1 / 3, label: '-0.33 (1/3rd)' },
                  ].map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setNegativeMark(opt.val)}
                      className={`rounded-xl border px-2 py-2 text-xs font-bold transition ${
                        Math.abs(negativeMark - opt.val) < 0.02
                          ? 'border-[#E86C1A] bg-[#FFF5ED] text-[#B84A0B] dark:bg-[#E86C1A]/20 dark:text-[#F28838]'
                          : 'border-slate-200 text-slate-600 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instructions Box */}
              <div className="rounded-xl border border-blue-200/80 bg-[#EBF2FA] p-4 text-xs leading-relaxed text-[#0F2547] dark:border-blue-900/60 dark:bg-blue-950/35 dark:text-blue-100">
                <div className="mb-1.5 flex items-center gap-1.5 font-bold">
                  <AlertCircle className="h-4 w-4 text-[#E86C1A]" />
                  {lang === 'hi' ? 'परीक्षा निर्देश' : 'Test Instructions'}
                </div>
                <ul className="list-disc space-y-1 pl-4">
                  <li>
                    {lang === 'hi'
                      ? `सही उत्तर: +1 अंक • गलत उत्तर: ${computeNegativeLabel(negativeMark)} अंक • अनुत्तरित: 0`
                      : `Correct: +1 mark • Incorrect: ${computeNegativeLabel(negativeMark)} • Unattempted: 0`}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'टाइमर 00:00 होते ही टेस्ट स्वतः सबमिट हो जाएगा।'
                      : 'The test will automatically submit when the countdown timer reaches 00:00.'}
                  </li>
                  <li>
                    {lang === 'hi'
                      ? 'उत्तर एवं विस्तृत व्याख्याएँ केवल अंतिम सबमिट के बाद दिखाई जाएँगी।'
                      : 'Answers and detailed explanations are revealed strictly after submission.'}
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedTemplate(null)}
                className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
              >
                {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={launchMockTest}
                className="inline-flex items-center gap-2 rounded-xl bg-[#E86C1A] px-6 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#D65B12]"
              >
                <Play className="h-4 w-4 fill-current" />
                {lang === 'hi' ? 'मॉक टेस्ट शुरू करें' : 'Start Mock Test'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
