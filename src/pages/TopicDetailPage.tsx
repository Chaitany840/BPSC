import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  Play,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import {
  getChapterById,
  getSectionById,
  getSubjectById,
  getTopicById,
} from '@/data/syllabus';
import {
  countByDifficulty,
  getQuestionsByChapter,
  getQuestionsBySection,
  getQuestionsBySubject,
  getQuestionsByTopic,
} from '@/data/questions';
import { useApp } from '@/context/AppContext';
import { Difficulty, PracticeMode } from '@/types';
import { difficultyLabel } from '@/utils/format';

export const TopicDetailPage: React.FC = () => {
  const { subjectId, sectionId, chapterId, topicId } = useParams<{
    subjectId: string;
    sectionId: string;
    chapterId: string;
    topicId: string;
  }>();
  const navigate = useNavigate();
  const { prefs, getTopicStats } = useApp();
  const lang = prefs.language;

  const subject = subjectId ? getSubjectById(subjectId) : undefined;
  const section = subject && sectionId ? getSectionById(subject, sectionId) : undefined;
  const chapter =
    subject && sectionId && chapterId
      ? getChapterById(subject, sectionId, chapterId)
      : undefined;
  const topic =
    subject && sectionId && chapterId && topicId
      ? getTopicById(subject, sectionId, chapterId, topicId)
      : undefined;

  const [difficulty, setDifficulty] = useState<Difficulty | 'all'>('all');
  const [mode, setMode] = useState<PracticeMode>('instant');
  const [sessionLimit, setSessionLimit] = useState<number | 'all'>('all');
  const [shuffle, setShuffle] = useState<boolean>(true);

  const exactQuestions = useMemo(
    () => (topic ? getQuestionsByTopic(topic.id) : []),
    [topic]
  );
  const chapterQuestions = useMemo(
    () =>
      subject && section && chapter
        ? getQuestionsByChapter(subject.id, section.id, chapter.id)
        : [],
    [subject, section, chapter]
  );
  const sectionQuestions = useMemo(
    () =>
      subject && section ? getQuestionsBySection(subject.id, section.id) : [],
    [subject, section]
  );
  const subjectQuestions = useMemo(
    () => (subject ? getQuestionsBySubject(subject.id) : []),
    [subject]
  );

  // Transparent pool selection: default to exact topic if >= 1 question, else show fallback pool clearly
  const defaultScope: 'topic' | 'chapter' | 'section' | 'subject' =
    exactQuestions.length > 0
      ? 'topic'
      : chapterQuestions.length > 0
      ? 'chapter'
      : sectionQuestions.length > 0
      ? 'section'
      : 'subject';

  const [scope, setScope] = useState<'topic' | 'chapter' | 'section' | 'subject'>(defaultScope);

  useEffect(() => {
    setScope(defaultScope);
    setDifficulty('all');
  }, [topicId, defaultScope]);

  if (!subject || !section || !chapter || !topic) {
    return (
      <div className="pz-card mx-auto max-w-lg p-10 text-center">
        <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">
          {lang === 'hi' ? 'उप-विषय नहीं मिला' : 'Topic Not Found'}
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

  const stat = getTopicStats(topic.id);

  const poolForScope =
    scope === 'topic'
      ? exactQuestions
      : scope === 'chapter'
      ? chapterQuestions
      : scope === 'section'
      ? sectionQuestions
      : subjectQuestions;

  const diffCounts = countByDifficulty(poolForScope);
  const sectionDiffCounts = countByDifficulty(sectionQuestions);
  const subjectDiffCounts = countByDifficulty(subjectQuestions);
  const filteredCount = diffCounts[difficulty];

  const handleSelectDifficulty = (lvlId: Difficulty | 'all') => {
    if (diffCounts[lvlId] > 0) {
      setDifficulty(lvlId);
      return;
    }
    // Smart auto-expand: never leave Beginner / Intermediate / Advanced dead when broader pool has them!
    if (sectionDiffCounts[lvlId] > 0) {
      setScope('section');
      setDifficulty(lvlId);
    } else if (subjectDiffCounts[lvlId] > 0) {
      setScope('subject');
      setDifficulty(lvlId);
    }
  };

  const handleStart = () => {
    const params = new URLSearchParams({
      subject: subject.id,
      section: section.id,
      chapter: chapter.id,
      topic: topic.id,
      scope,
      difficulty,
      mode,
      shuffle: shuffle ? '1' : '0',
    });
    if (sessionLimit !== 'all') {
      params.set('limit', String(sessionLimit));
    }
    navigate(`/practice?${params.toString()}`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Breadcrumb */}
      <nav className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
        <Link to="/subjects" className="hover:text-[#0F2547] dark:hover:text-white">
          {lang === 'hi' ? 'विषय' : 'Subjects'}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={`/subjects/${subject.id}`} className="hover:text-[#0F2547] dark:hover:text-white">
          {subject.shortTitle[lang]}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>{section.title[lang]}</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span>{chapter.title[lang]}</span>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-[#0F2547] dark:text-white">{topic.title[lang]}</span>
      </nav>

      {/* Topic Header Card */}
      <div className="pz-card overflow-hidden">
        <div className="bg-gradient-to-r from-[#0F2547] to-[#1E3A6E] p-6 text-white">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-blue-100">
            <BookOpen className="h-3.5 w-3.5" />
            {chapter.title[lang]}
          </div>
          <h1 className={`mt-2.5 text-2xl font-extrabold tracking-tight sm:text-3xl ${lang === 'hi' ? 'font-hi' : ''}`}>
            {topic.title[lang]}
          </h1>
          <p className={`mt-2 max-w-2xl text-sm leading-relaxed text-blue-100/90 ${lang === 'hi' ? 'font-hi' : ''}`}>
            {topic.overview[lang]}
          </p>
        </div>

        {/* Metrics Strip */}
        <div className="grid grid-cols-2 divide-x divide-y divide-slate-100 border-b border-slate-100 dark:divide-slate-800 dark:border-slate-800 sm:grid-cols-4 sm:divide-y-0">
          <MetricBox
            label={lang === 'hi' ? 'सीधे टॉपिक प्रश्न' : 'Exact Topic Qs'}
            value={String(exactQuestions.length)}
            icon={BookOpen}
          />
          <MetricBox
            label={lang === 'hi' ? 'अध्याय प्रश्न पूल' : 'Chapter Pool'}
            value={String(chapterQuestions.length)}
            icon={Sparkles}
          />
          <MetricBox
            label={lang === 'hi' ? 'हल किए गए प्रश्न' : 'Attempted'}
            value={String(stat.attempted)}
            icon={Target}
          />
          <MetricBox
            label={lang === 'hi' ? 'सटीकता' : 'Accuracy'}
            value={stat.attempted > 0 ? `${stat.accuracy}%` : '—'}
            icon={CheckCircle2}
          />
        </div>

        {/* Configuration Controls */}
        <div className="space-y-6 p-6">
          {/* Transparency note when exact topic has fewer questions */}
          {exactQuestions.length === 0 && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                {lang === 'hi'
                  ? 'इस प्रारंभिक फेज़ 1 प्रश्न बैंक में इस विशेष उप-विषय के प्रश्न अभी जोड़े जा रहे हैं। इसलिए आप संबंधित अध्याय, अनुभाग या संपूर्ण विषय के प्रश्नों का तुरंत अभ्यास कर सकते हैं।'
                  : 'Dedicated sample questions for this specific subtopic are slated for future bank expansion. You can practise right away using related questions from the same chapter, section, or full subject.'}
              </p>
            </div>
          )}

          {/* Question Scope Selector */}
          <div>
            <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? '1. प्रश्न दायरा चुनें' : '1. Question Pool Scope'}
            </label>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  { id: 'topic', label: { en: 'Topic Only', hi: 'केवल उप-विषय' }, count: exactQuestions.length },
                  { id: 'chapter', label: { en: 'Full Chapter', hi: 'पूरा अध्याय' }, count: chapterQuestions.length },
                  { id: 'section', label: { en: 'Full Section', hi: 'पूरा अनुभाग' }, count: sectionQuestions.length },
                  { id: 'subject', label: { en: 'Whole Subject', hi: 'संपूर्ण विषय' }, count: subjectQuestions.length },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  disabled={opt.count === 0}
                  onClick={() => {
                    setScope(opt.id);
                    setDifficulty('all');
                  }}
                  className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                    scope === opt.id
                      ? 'border-[#0F2547] bg-[#EBF2FA] text-[#0F2547] ring-2 ring-[#0F2547]/10 dark:border-[#E86C1A] dark:bg-[#E86C1A]/15 dark:text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300'
                  } disabled:cursor-not-allowed disabled:opacity-40`}
                >
                  <span>{opt.label[lang]}</span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {opt.count}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Difficulty Selector */}
          <div>
            <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? '2. कठिनाई स्तर चुनें' : '2. Select Difficulty Level'}
            </label>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {(
                [
                  {
                    id: 'all' as const,
                    desc: { en: 'Mixed balanced set', hi: 'मिश्रित संतुलित सेट' },
                  },
                  {
                    id: 'beginner' as const,
                    desc: { en: 'Direct facts & basics', hi: 'बुनियादी एवं सीधे तथ्य' },
                  },
                  {
                    id: 'intermediate' as const,
                    desc: { en: 'Conceptual & applied', hi: 'अवधारणात्मक व अनुप्रयुक्त' },
                  },
                  {
                    id: 'advanced' as const,
                    desc: { en: 'Statement / Assertion / Match', hi: 'कथन, कारण एवं मिलान' },
                  },
                ]
              ).map((lvl) => {
                const count = diffCounts[lvl.id];
                const fallbackScope =
                  count === 0 && sectionDiffCounts[lvl.id] > 0
                    ? { label: lang === 'hi' ? 'अनुभाग' : 'Section', count: sectionDiffCounts[lvl.id] }
                    : count === 0 && subjectDiffCounts[lvl.id] > 0
                    ? { label: lang === 'hi' ? 'विषय' : 'Subject', count: subjectDiffCounts[lvl.id] }
                    : null;
                const active = difficulty === lvl.id;
                const hasAny = count > 0 || fallbackScope !== null;
                return (
                  <button
                    key={lvl.id}
                    type="button"
                    disabled={!hasAny}
                    onClick={() => handleSelectDifficulty(lvl.id)}
                    className={`rounded-xl border p-3.5 text-left transition ${
                      active
                        ? 'border-[#E86C1A] bg-[#FFF5ED] ring-2 ring-[#E86C1A]/20 dark:bg-[#E86C1A]/15'
                        : fallbackScope
                        ? 'border-dashed border-[#2B5094]/40 bg-[#EBF2FA]/30 hover:border-[#E86C1A] hover:bg-[#FFF5ED]/50 dark:border-blue-800 dark:bg-blue-950/20'
                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60'
                    } disabled:cursor-not-allowed disabled:opacity-40`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-sm font-bold text-[#0F2547] dark:text-white">
                        {difficultyLabel(lvl.id, lang)}
                      </span>
                      {count > 0 ? (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {count}
                        </span>
                      ) : fallbackScope ? (
                        <span className="rounded-full bg-[#EBF2FA] px-2 py-0.5 text-[10px] font-bold text-[#1E3A6E] dark:bg-blue-950 dark:text-blue-300">
                          {fallbackScope.label}: {fallbackScope.count}
                        </span>
                      ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-400 dark:bg-slate-800">
                          0
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                      {fallbackScope
                        ? lang === 'hi'
                          ? `${fallbackScope.label} से खोलें`
                          : `Click to expand to ${fallbackScope.label}`
                        : lvl.desc[lang]}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mode Selector */}
          <div>
            <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? '3. अभ्यास मोड चुनें' : '3. Practice Mode'}
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode('instant')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  mode === 'instant'
                    ? 'border-[#0F2547] bg-[#EBF2FA] ring-2 ring-[#0F2547]/15 dark:border-[#E86C1A] dark:bg-[#E86C1A]/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0F2547] text-white dark:bg-[#E86C1A]">
                  <Zap className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0F2547] dark:text-white">
                    {lang === 'hi' ? 'इंस्टेंट प्रैक्टिस मोड' : 'Instant Practice'}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {lang === 'hi'
                      ? 'प्रत्येक उत्तर सबमिट करते ही सही उत्तर, विस्तृत व्याख्या और सभी चारों विकल्पों का विश्लेषण देखें।'
                      : 'View correct answer, detailed explanation, and all 4 option analyses immediately after each submission.'}
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setMode('exam')}
                className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  mode === 'exam'
                    ? 'border-[#0F2547] bg-[#EBF2FA] ring-2 ring-[#0F2547]/15 dark:border-[#E86C1A] dark:bg-[#E86C1A]/15'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900/60'
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E86C1A] text-white">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold text-[#0F2547] dark:text-white">
                    {lang === 'hi' ? 'एग्जाम प्रैक्टिस मोड' : 'Exam Practice'}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                    {lang === 'hi'
                      ? 'बिना उत्तर देखे पूरा सत्र हल करें। सभी उत्तर और व्याख्याएँ केवल सत्र समाप्त करने के बाद दिखेंगी।'
                      : 'Attempt all questions under realistic conditions. Answers and explanations unlock after final submission.'}
                  </p>
                </div>
              </button>
            </div>
          </div>

          {/* Session Size & Random Shuffle */}
          <div>
            <label className="mb-2.5 block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {lang === 'hi' ? '4. प्रश्नों की संख्या एवं क्रम' : '4. Session Size & Randomization'}
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {([10, 20, 30, 50, 100, 'all'] as const).map((sz) => {
                  const active = sessionLimit === sz;
                  return (
                    <button
                      key={String(sz)}
                      type="button"
                      onClick={() => setSessionLimit(sz)}
                      className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                        active
                          ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      {sz === 'all'
                        ? lang === 'hi'
                          ? `सभी (${filteredCount})`
                          : `All (${filteredCount})`
                        : sz}
                    </button>
                  );
                })}
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
                <input
                  type="checkbox"
                  checked={shuffle}
                  onChange={(e) => setShuffle(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#E86C1A]"
                />
                {lang === 'hi' ? 'यादृच्छिक क्रम (बिना दोहराव)' : 'Random Shuffle (No Duplicates)'}
              </label>
            </div>
          </div>

          {/* CTA */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-5 dark:border-slate-800">
            <Link
              to={`/subjects/${subject.id}`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0F2547] dark:text-slate-400 dark:hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
              {lang === 'hi' ? `${subject.shortTitle.hi} पर वापस जाएँ` : `Back to ${subject.shortTitle.en}`}
            </Link>

            <button
              type="button"
              disabled={filteredCount === 0}
              onClick={handleStart}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E86C1A] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#E86C1A]/25 transition hover:-translate-y-0.5 hover:bg-[#D65B12] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Play className="h-4 w-4 fill-current" />
              {(() => {
                const planned =
                  sessionLimit === 'all' ? filteredCount : Math.min(filteredCount, sessionLimit);
                return lang === 'hi'
                  ? `अभ्यास शुरू करें (${planned} प्रश्न)`
                  : `Start Practice (${planned} ${planned === 1 ? 'Question' : 'Questions'})`;
              })()}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const MetricBox: React.FC<{
  label: string;
  value: string;
  icon: React.ComponentType<{ className?: string }>;
}> = ({ label, value, icon: Icon }) => (
  <div className="flex items-center gap-3 p-4">
    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#EBF2FA] text-[#1E3A6E] dark:bg-blue-950/60 dark:text-blue-300">
      <Icon className="h-4.5 w-4.5" />
    </div>
    <div>
      <div className="text-lg font-extrabold text-[#0F2547] dark:text-white">{value}</div>
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  </div>
);
