import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Play,
  Search,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';
import { countSubjectStructure, getSubjectById } from '@/data/syllabus';
import {
  getQuestionsByChapter,
  getQuestionsBySection,
  getQuestionsBySubject,
  getQuestionsByTopic,
} from '@/data/questions';
import { useApp } from '@/context/AppContext';
import { SubjectIcon } from '@/components/SubjectIcon';
import { SyllabusDisclaimer } from '@/components/SyllabusDisclaimer';

export const SubjectDetailPage: React.FC = () => {
  const { subjectId } = useParams<{ subjectId: string }>();
  const navigate = useNavigate();
  const { prefs, getSubjectStats, getTopicStats } = useApp();
  const lang = prefs.language;

  const subject = subjectId ? getSubjectById(subjectId) : undefined;
  const [activeSectionId, setActiveSectionId] = useState<string>(
    subject?.sections[0]?.id ?? ''
  );
  const [expandedChapterId, setExpandedChapterId] = useState<string | null>(null);
  const [topicQuery, setTopicQuery] = useState('');
  const [subjectSessionLimit, setSubjectSessionLimit] = useState<number | 'all'>(30);

  useEffect(() => {
    if (subject?.sections[0]?.id) {
      setActiveSectionId(subject.sections[0].id);
      setExpandedChapterId(null);
      setTopicQuery('');
    }
  }, [subject]);

  // Reset active section when subjectId changes
  const currentSection = useMemo(() => {
    if (!subject) return undefined;
    return (
      subject.sections.find((s) => s.id === activeSectionId) ?? subject.sections[0]
    );
  }, [subject, activeSectionId]);

  if (!subject || !currentSection) {
    return (
      <div className="pz-card mx-auto max-w-lg p-10 text-center">
        <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">
          {lang === 'hi' ? 'विषय नहीं मिला' : 'Subject Not Found'}
        </h2>
        <Link
          to="/subjects"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#0F2547] px-4 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          {lang === 'hi' ? 'सभी विषयों पर लौटें' : 'Back to Subjects'}
        </Link>
      </div>
    );
  }

  const structure = countSubjectStructure(subject);
  const subjectQuestions = getQuestionsBySubject(subject.id);
  const sectionQuestions = getQuestionsBySection(subject.id, currentSection.id);
  const subjectStat = getSubjectStats(subject.id);

  const query = topicQuery.trim().toLowerCase();
  const visibleChapters = currentSection.chapters
    .map((ch) => ({
      ...ch,
      topics: query
        ? ch.topics.filter(
            (t) =>
              t.title.en.toLowerCase().includes(query) ||
              t.title.hi.toLowerCase().includes(query) ||
              ch.title.en.toLowerCase().includes(query) ||
              ch.title.hi.toLowerCase().includes(query)
          )
        : ch.topics,
    }))
    .filter((ch) => ch.topics.length > 0);

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link to="/subjects" className="hover:text-[#0F2547] dark:hover:text-white">
          {lang === 'hi' ? 'विषय-वार अभ्यास' : 'Subjects'}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#0F2547] dark:text-slate-200">
          {subject.title[lang]}
        </span>
      </nav>

      {/* Subject Hero */}
      <div
        className="relative overflow-hidden rounded-2xl p-6 text-white shadow-md sm:p-7"
        style={{
          background: `linear-gradient(135deg, #0F2547 0%, ${subject.accentColor} 100%)`,
        }}
      >
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <SubjectIcon name={subject.icon} className="h-7 w-7 text-white" />
            </div>
            <div>
              <span className="rounded-md bg-white/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-50">
                {subject.code}
              </span>
              <h1 className={`mt-1.5 text-2xl font-extrabold tracking-tight sm:text-3xl ${lang === 'hi' ? 'font-hi' : ''}`}>
                {subject.title[lang]}
              </h1>
              <p className={`mt-1 max-w-2xl text-xs leading-relaxed text-white/85 sm:text-sm ${lang === 'hi' ? 'font-hi' : ''}`}>
                {subject.description[lang]}
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold text-white/90">
                <span>{structure.sections} {lang === 'hi' ? 'अनुभाग' : 'Sections'}</span>
                <span>•</span>
                <span>{structure.chapters} {lang === 'hi' ? 'अध्याय' : 'Chapters'}</span>
                <span>•</span>
                <span>{structure.topics} {lang === 'hi' ? 'उप-विषय' : 'Topics'}</span>
                <span>•</span>
                <span>{subjectQuestions.length} {lang === 'hi' ? 'प्रश्न' : 'Questions'}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="rounded-xl bg-white/10 px-4 py-2.5 text-center backdrop-blur-sm">
              <div className="text-xl font-extrabold">
                {subjectStat.attempted > 0 ? `${subjectStat.accuracy}%` : '—'}
              </div>
              <div className="text-[11px] text-white/80">
                {subjectStat.attempted} {lang === 'hi' ? 'हल किए' : 'attempted'}
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <div className="flex gap-1">
                {([10, 20, 30, 50, 100, 'all'] as const).map((sz) => (
                  <button
                    key={String(sz)}
                    type="button"
                    onClick={() => setSubjectSessionLimit(sz)}
                    className={`rounded-lg px-2 py-1 text-[10px] font-bold transition ${
                      subjectSessionLimit === sz
                        ? 'bg-white text-[#0F2547]'
                        : 'bg-white/15 text-white hover:bg-white/25'
                    }`}
                  >
                    {sz === 'all' ? (lang === 'hi' ? 'सभी' : 'All') : sz}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const params = new URLSearchParams({
                    subject: subject.id,
                    scope: 'subject',
                    mode: 'instant',
                    shuffle: '1',
                  });
                  if (subjectSessionLimit !== 'all') {
                    params.set('limit', String(subjectSessionLimit));
                  }
                  navigate(`/practice?${params.toString()}`);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E86C1A] px-5 py-2.5 text-sm font-bold text-white shadow-lg transition hover:bg-[#D65B12]"
              >
                <Play className="h-4 w-4 fill-current" />
                {subjectSessionLimit === 'all'
                  ? lang === 'hi'
                    ? `सभी ${subjectQuestions.length} प्रश्न अभ्यास`
                    : `Practice All (${subjectQuestions.length})`
                  : lang === 'hi'
                  ? `${Math.min(subjectSessionLimit, subjectQuestions.length)} प्रश्न अभ्यास`
                  : `Practice ${Math.min(subjectSessionLimit, subjectQuestions.length)} Random Qs`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Section Tabs (e.g., Ancient / Medieval / Modern History) */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {subject.sections.map((sec) => {
            const active = sec.id === currentSection.id;
            const secQs = getQuestionsBySection(subject.id, sec.id).length;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => {
                  setActiveSectionId(sec.id);
                  setExpandedChapterId(sec.chapters[0]?.id ?? null);
                }}
                className={`shrink-0 rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                  active
                    ? 'border-[#0F2547] bg-[#0F2547] text-white shadow-sm dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-[#1E3A6E]/40 hover:bg-[#EBF2FA]/50 dark:border-slate-700 dark:bg-[#0D1E38] dark:text-slate-300'
                }`}
              >
                <span className={lang === 'hi' ? 'font-hi' : ''}>{sec.title[lang]}</span>
                <span
                  className={`ml-2 rounded-full px-2 py-0.5 text-[11px] ${
                    active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {secQs}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={topicQuery}
            onChange={(e) => setTopicQuery(e.target.value)}
            placeholder={lang === 'hi' ? 'अध्याय या टॉपिक खोजें...' : 'Filter chapters/topics...'}
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#0B1B33] focus:border-[#1E3A6E] focus:outline-none dark:border-slate-700 dark:bg-[#0D1E38] dark:text-white"
          />
        </div>
      </div>

      {/* Section quick-practice strip */}
      <div className="pz-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
        <div>
          <div className={`text-sm font-bold text-[#0F2547] dark:text-white ${lang === 'hi' ? 'font-hi' : ''}`}>
            {currentSection.title[lang]}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {currentSection.chapters.length} {lang === 'hi' ? 'अध्याय' : 'chapters'} •{' '}
            {sectionQuestions.length}{' '}
            {lang === 'hi' ? 'इस अनुभाग में उपलब्ध प्रश्न' : 'questions available in this section'}
          </div>
        </div>
        {sectionQuestions.length > 0 && (
          <button
            type="button"
            onClick={() =>
              navigate(
                `/practice?subject=${subject.id}&section=${currentSection.id}&scope=section&mode=instant`
              )
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E86C1A] bg-[#FFF5ED] px-4 py-2 text-xs font-bold text-[#B84A0B] transition hover:bg-[#E86C1A] hover:text-white dark:bg-[#E86C1A]/15 dark:text-[#F28838]"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            {lang === 'hi' ? 'इस अनुभाग का अभ्यास' : 'Practice Section'}
          </button>
        )}
      </div>

      {/* Chapters Accordion */}
      <div className="space-y-3">
        {visibleChapters.map((ch, idx) => {
          const isOpen =
            query.length > 0 ||
            expandedChapterId === ch.id ||
            (expandedChapterId === null && idx === 0);
          const chQs = getQuestionsByChapter(subject.id, currentSection.id, ch.id).length;

          return (
            <div key={ch.id} className="pz-card overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedChapterId(isOpen && !query ? '__none__' : ch.id)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-900/60"
              >
                <div className="flex items-center gap-3.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#EBF2FA] text-xs font-extrabold text-[#1E3A6E] dark:bg-blue-950/70 dark:text-blue-300">
                    {idx + 1}
                  </span>
                  <div>
                    <h2 className={`text-sm font-bold text-[#0F2547] dark:text-white sm:text-base ${lang === 'hi' ? 'font-hi' : ''}`}>
                      {ch.title[lang]}
                    </h2>
                    <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      {ch.topics.length} {lang === 'hi' ? 'उप-विषय' : 'topics'} • {chQs}{' '}
                      {lang === 'hi' ? 'प्रश्न बैंक में' : 'questions in chapter'}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {chQs > 0 && (
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(
                          `/practice?subject=${subject.id}&section=${currentSection.id}&chapter=${ch.id}&scope=chapter&mode=instant`
                        );
                      }}
                      className="hidden cursor-pointer rounded-lg bg-[#E86C1A]/10 px-2.5 py-1 text-[11px] font-bold text-[#B84A0B] hover:bg-[#E86C1A] hover:text-white dark:text-[#F28838] sm:inline-flex"
                    >
                      {lang === 'hi' ? 'अध्याय अभ्यास' : 'Practice Ch.'}
                    </span>
                  )}
                  <ChevronDown
                    className={`h-5 w-5 text-slate-400 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </button>

              {isOpen && (
                <div className="grid gap-2.5 border-t border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-950/30 sm:grid-cols-2 lg:grid-cols-3">
                  {ch.topics.map((t) => {
                    const tQs = getQuestionsByTopic(t.id).length;
                    const tStat = getTopicStats(t.id);
                    return (
                      <Link
                        key={t.id}
                        to={`/subjects/${subject.id}/${currentSection.id}/${ch.id}/${t.id}`}
                        className="group flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-white p-3.5 transition hover:border-[#2B5094]/50 hover:shadow-sm dark:border-slate-800 dark:bg-[#0D1E38] dark:hover:border-[#E86C1A]/50"
                      >
                        <div className="min-w-0">
                          <div className={`truncate text-sm font-semibold text-[#0F2547] group-hover:text-[#E86C1A] dark:text-slate-100 ${lang === 'hi' ? 'font-hi' : ''}`}>
                            {t.title[lang]}
                          </div>
                          <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1">
                              <BookOpen className="h-3 w-3" />
                              {tQs} {lang === 'hi' ? 'प्रश्न' : 'Q'}
                            </span>
                            {tStat.attempted > 0 && (
                              <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                <CheckCircle2 className="h-3 w-3" />
                                {tStat.accuracy}%
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-[#E86C1A]" />
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <SyllabusDisclaimer lang={lang} compact />
    </div>
  );
};
