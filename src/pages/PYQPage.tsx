import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  Filter,
  Info,
  Play,
  ShieldCheck,
} from 'lucide-react';
import { BPSC_PYQ_PAPERS } from '@/data/pyqs';
import { SUBJECTS } from '@/data/syllabus';
import { QUESTION_BANK } from '@/data/questions';
import { useApp } from '@/context/AppContext';
import { PYQPaperRecord } from '@/types';
import { BookmarkButton } from '@/components/BookmarkButton';
import { CategoryBadge, DifficultyBadge } from '@/components/Badge';

export const PYQPage: React.FC = () => {
  const { prefs } = useApp();
  const lang = prefs.language;
  const navigate = useNavigate();

  const [yearFilter, setYearFilter] = useState<string>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  const years = useMemo(
    () => Array.from(new Set(BPSC_PYQ_PAPERS.map((p) => String(p.year)))).sort((a, b) => b.localeCompare(a)),
    []
  );

  const visiblePapers = useMemo(
    () =>
      BPSC_PYQ_PAPERS.filter((p) => yearFilter === 'all' || String(p.year) === yearFilter),
    [yearFilter]
  );

  const availableTopics = useMemo(() => {
    const qs =
      subjectFilter === 'all'
        ? QUESTION_BANK
        : QUESTION_BANK.filter((q) => q.subjectId === subjectFilter);
    const topicIds = Array.from(new Set(qs.map((q) => q.topicId)));
    const found: { id: string; label: string }[] = [];
    for (const s of SUBJECTS) {
      if (subjectFilter !== 'all' && s.id !== subjectFilter) continue;
      for (const sec of s.sections) {
        for (const ch of sec.chapters) {
          for (const t of ch.topics) {
            if (topicIds.includes(t.id)) {
              found.push({ id: t.id, label: t.title[lang] });
            }
          }
        }
      }
    }
    return found.sort((a, b) => a.label.localeCompare(b.label));
  }, [subjectFilter, lang]);

  const filteredQuestions = useMemo(() => {
    return QUESTION_BANK.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) return false;
      if (topicFilter !== 'all' && q.topicId !== topicFilter) return false;
      return true;
    }).slice(0, 12);
  }, [subjectFilter, topicFilter]);

  const launchPaperPatternMock = (paper: PYQPaperRecord) => {
    const selectedIds: string[] = [];
    for (const slot of paper.blueprint) {
      const subQs = QUESTION_BANK.filter((q) => q.subjectId === slot.subjectId);
      subQs.slice(0, slot.count).forEach((q) => selectedIds.push(q.id));
    }
    const params = new URLSearchParams({
      type: 'full',
      title: `${paper.examName.en} — Pattern Simulation`,
      ids: selectedIds.join(','),
      duration: String(Math.max(20, Math.round(selectedIds.length * 0.85))),
      negative: paper.negativeMarkValue.toFixed(4),
    });
    navigate(`/mock-tests/take?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2547] via-[#163361] to-[#1E3A6E] p-6 text-white shadow-md sm:p-7">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
          <FileText className="h-3.5 w-3.5 text-[#F28838]" />
          {lang === 'hi' ? '68वीं से 71वीं बीपीएससी परीक्षा संग्रह' : '68th – 71st BPSC Prelims Archive'}
        </span>
        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl">
          {lang === 'hi' ? 'पिछले वर्षों के प्रश्न (PYQs)' : 'Previous Year Questions (PYQs)'}
        </h1>
        <p className={`mt-1.5 max-w-2xl text-sm text-blue-100/90 ${lang === 'hi' ? 'font-hi' : ''}`}>
          {lang === 'hi'
            ? 'सत्यापित आधिकारिक परीक्षा तिथि, नकारात्मक अंकन पैटर्न और विषय-भार के अनुसार पूर्व प्रश्न पत्रों का विवरण एवं पैटर्न-आधारित अभ्यास।'
            : 'Explore verified BPSC Prelims paper metadata, official negative marking schemes, and launch pattern-aligned full-paper simulations.'}
        </p>
      </div>

      {/* Strict Honesty / Source Verification Banner */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber-300/80 bg-amber-50/90 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-800/70 dark:bg-amber-950/35 dark:text-amber-100 sm:text-sm">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" />
        <div>
          <strong className="block font-bold">
            {lang === 'hi'
              ? 'स्रोत सत्यापन नीति (Zero Fabricated PYQ Policy)'
              : 'Source Verification Policy — Zero Fabricated PYQs'}
          </strong>
          <p className="mt-0.5">
            {lang === 'hi'
              ? 'बीपीएससी प्रेपज़ोन किसी भी स्व-रचित प्रश्न को आधिकारिक BPSC PYQ के रूप में चिह्नित नहीं करता है। नीचे दिए गए परीक्षा पत्रों की तिथियाँ और नकारात्मक अंकन नियम आधिकारिक अभिलेखों से सत्यापित हैं; शब्दशः आधिकारिक PDF प्रश्न फेज़ 3 के एडमिन CSV/PDF अपलोडर के माध्यम से जोड़े जाएँगे। अभी आप समान पैटर्न और नकारात्मक अंकन के साथ मूल अभ्यास प्रश्नों का सिमुलेशन दे सकते हैं।'
              : 'BPSC PrepZone strictly refuses to fabricate questions and label them as official BPSC PYQs. The exam dates, marks, and negative marking rules below are verified from published BPSC records. Verbatim official booklet PDFs/keys will be imported in Phase 3 via the Admin CSV/PYQ Manager; until then, each card launches a Pattern-Aligned Simulation using clearly labelled Original Practice / Model Questions.'}
          </p>
        </div>
      </div>

      {/* Year Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
          {lang === 'hi' ? 'उपलब्ध परीक्षा पत्र एवं पैटर्न सिमुलेटर' : 'Exam Papers & Pattern Simulations'}
        </h2>
        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 text-slate-400" />
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">{lang === 'hi' ? 'सभी वर्ष' : 'All Years'}</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Paper Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        {visiblePapers.map((paper) => {
          const simCount = paper.blueprint.reduce((acc, b) => acc + b.count, 0);
          return (
            <div key={paper.id} className="pz-card flex flex-col justify-between p-5">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#EBF2FA] px-2.5 py-0.5 text-[11px] font-bold text-[#1E3A6E] dark:bg-blue-950/70 dark:text-blue-300">
                    <Calendar className="h-3 w-3" />
                    {paper.examDate}
                  </span>
                  <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    {lang === 'hi' ? 'मेटाडेटा सत्यापित' : 'Metadata Verified'}
                  </span>
                </div>

                <h3 className={`mt-3 text-lg font-bold text-[#0F2547] dark:text-white ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {paper.examName[lang]}
                </h3>

                <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                  <span className="rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                    {paper.totalQuestionsOfficial} {lang === 'hi' ? 'आधिकारिक प्रश्न' : 'Official Qs'}
                    {paper.effectiveEvaluated ? ` (${paper.effectiveEvaluated} eval.)` : ''}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 dark:bg-slate-800">
                    <Clock className="h-3 w-3" />
                    {paper.durationMinutes} {lang === 'hi' ? 'मिनट' : 'min'}
                  </span>
                  <span className="rounded-lg bg-rose-50 px-2.5 py-1 font-semibold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                    {paper.negativeMarkingLabel[lang]}
                  </span>
                </div>

                <p className={`mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400 ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {paper.notes[lang]}
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                <a
                  href={paper.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E3A6E] hover:underline dark:text-blue-300"
                >
                  bpsc.bihar.gov.in
                  <ExternalLink className="h-3 w-3" />
                </a>

                <button
                  type="button"
                  onClick={() => launchPaperPatternMock(paper)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#E86C1A] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#D65B12]"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {lang === 'hi'
                    ? `पैटर्न सिमुलेशन (${simCount} प्रश्न)`
                    : `Pattern Simulation (${simCount} Qs)`}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Individual Subject / Topic Pattern Question Browser */}
      <div className="space-y-4">
        <div className="pz-card flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0F2547] dark:text-white">
            <Info className="h-4 w-4 text-[#E86C1A]" />
            {lang === 'hi'
              ? 'विषय/उप-विषय अनुसार पैटर्न-संबद्ध प्रश्न अभ्यास'
              : 'Filterable Pattern-Aligned Individual Practice'}
          </div>
          <div className="flex flex-wrap gap-2">
            <select
              value={subjectFilter}
              onChange={(e) => {
                setSubjectFilter(e.target.value);
                setTopicFilter('all');
              }}
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">{lang === 'hi' ? 'सभी विषय' : 'All Subjects'}</option>
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortTitle[lang]}
                </option>
              ))}
            </select>

            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="max-w-xs rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">{lang === 'hi' ? 'सभी उप-विषय' : 'All Topics'}</option>
              {availableTopics.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {filteredQuestions.map((q) => (
            <div key={q.id} className="pz-card flex flex-col justify-between p-4">
              <div>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <CategoryBadge category={q.category} lang={lang} />
                    <DifficultyBadge difficulty={q.difficulty} lang={lang} />
                  </div>
                  <BookmarkButton questionId={q.id} compact />
                </div>
                <p className={`text-sm font-semibold text-[#0B1B33] dark:text-slate-100 ${lang === 'hi' ? 'font-hi' : ''}`}>
                  {q.questionText[lang]}
                </p>
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs dark:border-slate-800">
                <span className="truncate text-[11px] text-slate-500">{q.sourceRef}</span>
                <button
                  type="button"
                  onClick={() => navigate(`/practice?ids=${q.id}&mode=instant`)}
                  className="shrink-0 font-bold text-[#E86C1A] hover:underline"
                >
                  {lang === 'hi' ? 'हल करें →' : 'Solve →'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
