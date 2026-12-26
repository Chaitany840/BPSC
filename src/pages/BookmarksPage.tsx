import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Check,
  FolderPlus,
  ListChecks,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { getQuestionById } from '@/data/questions';
import { getSubjectById, SUBJECTS } from '@/data/syllabus';
import { Question } from '@/types';
import { BookmarkButton } from '@/components/BookmarkButton';
import { DifficultyBadge } from '@/components/Badge';

export const BookmarksPage: React.FC = () => {
  const {
    prefs,
    userState,
    getIncorrectQuestionIds,
    createRevisionList,
    renameRevisionList,
    deleteRevisionList,
    toggleQuestionInList,
  } = useApp();
  const lang = prefs.language;
  const navigate = useNavigate();

  const [tab, setTab] = useState<'saved' | 'incorrect' | 'lists'>('saved');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [newListName, setNewListName] = useState('');
  const [newListDesc, setNewListDesc] = useState('');
  const [editingListId, setEditingListId] = useState<string | null>(null);
  const [editingListName, setEditingListName] = useState('');

  const incorrectIds = useMemo(() => getIncorrectQuestionIds(), [getIncorrectQuestionIds]);

  const savedQuestions = useMemo(
    () =>
      userState.bookmarkedIds
        .map((id) => getQuestionById(id))
        .filter((q): q is Question => Boolean(q))
        .filter((q) => subjectFilter === 'all' || q.subjectId === subjectFilter),
    [userState.bookmarkedIds, subjectFilter]
  );

  const incorrectQuestions = useMemo(
    () =>
      incorrectIds
        .map((id) => getQuestionById(id))
        .filter((q): q is Question => Boolean(q))
        .filter((q) => subjectFilter === 'all' || q.subjectId === subjectFilter),
    [incorrectIds, subjectFilter]
  );

  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createRevisionList(newListName, newListDesc);
    setNewListName('');
    setNewListDesc('');
  };

  const practiceIds = (ids: string[], label: string) => {
    if (ids.length === 0) return;
    navigate(`/practice?ids=${ids.join(',')}&title=${encodeURIComponent(label)}&mode=instant`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF5ED] px-3 py-1 text-xs font-semibold text-[#B84A0B] dark:bg-[#E86C1A]/20 dark:text-[#F28838]">
            <Bookmark className="h-3.5 w-3.5 fill-current" />
            {lang === 'hi' ? 'सहेजे गए प्रश्न एवं रिवीजन सूचियाँ' : 'Saved Questions & Revision Lists'}
          </span>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F2547] dark:text-white sm:text-3xl">
            {lang === 'hi' ? 'बुकमार्क और गलत प्रश्न' : 'Bookmarks & Saved Lists'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => navigate('/revision')}
          className="inline-flex items-center gap-2 rounded-xl bg-[#0F2547] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#1E3A6E] dark:bg-[#E86C1A]"
        >
          <RefreshCw className="h-4 w-4" />
          {lang === 'hi' ? 'रिवीजन मोड खोलें' : 'Open Revision Mode'}
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('saved')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold sm:text-sm ${
              tab === 'saved'
                ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Bookmark className="h-4 w-4" />
            {lang === 'hi' ? `बुकमार्क (${userState.bookmarkedIds.length})` : `Bookmarked (${userState.bookmarkedIds.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('incorrect')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold sm:text-sm ${
              tab === 'incorrect'
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <XCircle className="h-4 w-4" />
            {lang === 'hi' ? `गलत प्रश्न (${incorrectIds.length})` : `Incorrect (${incorrectIds.length})`}
          </button>
          <button
            type="button"
            onClick={() => setTab('lists')}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold sm:text-sm ${
              tab === 'lists'
                ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <ListChecks className="h-4 w-4" />
            {lang === 'hi' ? `कस्टम सूचियाँ (${userState.customLists.length})` : `Custom Lists (${userState.customLists.length})`}
          </button>
        </div>

        {tab !== 'lists' && (
          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-[#0F2547] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <option value="all">{lang === 'hi' ? 'सभी विषय' : 'All Subjects'}</option>
            {SUBJECTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.shortTitle[lang]}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* SAVED TAB */}
      {tab === 'saved' && (
        <div className="space-y-4">
          {savedQuestions.length > 0 && (
            <div className="pz-card flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <span className="text-sm font-semibold text-[#0F2547] dark:text-white">
                {savedQuestions.length} {lang === 'hi' ? 'सहेजे गए प्रश्न' : 'bookmarked questions ready to practise'}
              </span>
              <button
                type="button"
                onClick={() =>
                  practiceIds(
                    savedQuestions.map((q) => q.id),
                    'Bookmarked Questions Practice'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E86C1A] px-4 py-2 text-xs font-bold text-white hover:bg-[#D65B12]"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {lang === 'hi' ? 'सभी का अभ्यास करें' : 'Practice Bookmarked'}
              </button>
            </div>
          )}

          {savedQuestions.length === 0 ? (
            <div className="pz-card py-12 text-center text-sm text-slate-500">
              {lang === 'hi'
                ? 'अभी कोई प्रश्न बुकमार्क नहीं किया गया है।'
                : 'No bookmarked questions yet. Tap the Save button on any question while practising.'}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {savedQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  q={q}
                  lang={lang}
                  customLists={userState.customLists}
                  onToggleInList={toggleQuestionInList}
                  onPractice={() => practiceIds([q.id], q.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* INCORRECT TAB */}
      {tab === 'incorrect' && (
        <div className="space-y-4">
          {incorrectQuestions.length > 0 && (
            <div className="pz-card flex flex-wrap items-center justify-between gap-3 border-rose-200 bg-rose-50/40 px-5 py-3.5 dark:border-rose-900/50 dark:bg-rose-950/20">
              <span className="text-sm font-semibold text-rose-900 dark:text-rose-200">
                {incorrectQuestions.length}{' '}
                {lang === 'hi'
                  ? 'गलत प्रश्न पुनः अभ्यास हेतु एकत्रित हैं'
                  : 'incorrect questions waiting for reattempt'}
              </span>
              <button
                type="button"
                onClick={() =>
                  practiceIds(
                    incorrectQuestions.map((q) => q.id),
                    'Reattempt Incorrect Questions'
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-bold text-white hover:bg-rose-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                {lang === 'hi' ? 'गलत प्रश्न पुनः हल करें' : 'Reattempt All Incorrect'}
              </button>
            </div>
          )}

          {incorrectQuestions.length === 0 ? (
            <div className="pz-card py-12 text-center text-sm text-slate-500">
              {lang === 'hi'
                ? 'कोई गलत प्रश्न लंबित नहीं है!'
                : 'Zero incorrect questions pending reattempt. Great job!'}
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {incorrectQuestions.map((q) => (
                <QuestionCard
                  key={q.id}
                  q={q}
                  lang={lang}
                  customLists={userState.customLists}
                  onToggleInList={toggleQuestionInList}
                  onPractice={() => practiceIds([q.id], q.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* CUSTOM LISTS TAB */}
      {tab === 'lists' && (
        <div className="space-y-5">
          <form onSubmit={handleCreateList} className="pz-card p-5">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold text-[#0F2547] dark:text-white">
              <FolderPlus className="h-4.5 w-4.5 text-[#E86C1A]" />
              {lang === 'hi' ? 'नई कस्टम रिवीजन सूची बनाएँ' : 'Create Custom Revision List'}
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder={lang === 'hi' ? 'सूची का नाम (उदा. 1857 रिवीजन)' : 'List name (e.g., Modern History Dates)'}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <input
                type="text"
                value={newListDesc}
                onChange={(e) => setNewListDesc(e.target.value)}
                placeholder={lang === 'hi' ? 'संक्षिप्त विवरण (वैकल्पिक)' : 'Short note (optional)'}
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E86C1A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#D65B12]"
              >
                <Plus className="h-4 w-4" />
                {lang === 'hi' ? 'सूची बनाएँ' : 'Create List'}
              </button>
            </div>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {userState.customLists.map((list) => (
              <div key={list.id} className="pz-card flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      {editingListId === list.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="text"
                            value={editingListName}
                            onChange={(e) => setEditingListName(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-sm font-semibold text-[#0F2547] dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                            autoFocus
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (editingListName.trim()) {
                                renameRevisionList(list.id, editingListName);
                              }
                              setEditingListId(null);
                            }}
                            className="rounded-lg bg-emerald-600 p-1.5 text-white hover:bg-emerald-700"
                            title="Save name"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingListId(null)}
                            className="rounded-lg bg-slate-200 p-1.5 text-slate-600 dark:bg-slate-700 dark:text-slate-200"
                            title="Cancel"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <h3 className="text-base font-bold text-[#0F2547] dark:text-white">
                          {list.name}
                        </h3>
                      )}
                      {list.description && (
                        <p className="mt-1 text-xs text-slate-500">{list.description}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingListId(list.id);
                          setEditingListName(list.name);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#0F2547] dark:hover:bg-slate-800 dark:hover:text-white"
                        title="Rename list"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteRevisionList(list.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                        title="Delete list"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <div className="mt-3 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    {list.questionIds.length} {lang === 'hi' ? 'प्रश्न शामिल' : 'questions saved'}
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={list.questionIds.length === 0}
                    onClick={() => practiceIds(list.questionIds, list.name)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2547] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#1E3A6E] disabled:opacity-40 dark:bg-[#E86C1A]"
                  >
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {lang === 'hi' ? 'अभ्यास शुरू करें' : 'Practice List'}
                  </button>
                  <button
                    type="button"
                    disabled={list.questionIds.length === 0}
                    onClick={() => navigate(`/revision?listId=${list.id}`)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-[#0F2547] disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {lang === 'hi' ? 'फ़्लैशकार्ड रिवीजन' : 'Revise Cards'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

interface QuestionCardProps {
  q: Question;
  lang: 'en' | 'hi';
  customLists: { id: string; name: string; questionIds: string[] }[];
  onToggleInList: (listId: string, questionId: string) => void;
  onPractice: () => void;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  q,
  lang,
  customLists,
  onToggleInList,
  onPractice,
}) => {
  const sub = getSubjectById(q.subjectId);
  return (
    <div className="pz-card flex flex-col justify-between p-4">
      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-[#EBF2FA] px-2 py-0.5 text-[11px] font-bold text-[#1E3A6E] dark:bg-blue-950 dark:text-blue-300">
              {sub?.shortTitle[lang]}
            </span>
            <DifficultyBadge difficulty={q.difficulty} lang={lang} />
          </div>
          <BookmarkButton questionId={q.id} compact />
        </div>
        <p className={`text-sm font-semibold text-[#0B1B33] dark:text-slate-100 ${lang === 'hi' ? 'font-hi' : ''}`}>
          {q.questionText[lang]}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-slate-800">
        {customLists.length > 0 ? (
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) onToggleInList(e.target.value, q.id);
            }}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
          >
            <option value="">{lang === 'hi' ? '+ सूची में जोड़ें/हटाएँ' : '+ Add/Remove List'}</option>
            {customLists.map((l) => (
              <option key={l.id} value={l.id}>
                {l.questionIds.includes(q.id) ? '✓ ' : ''}
                {l.name}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-[11px] text-slate-400">{q.id}</span>
        )}
        <button
          type="button"
          onClick={onPractice}
          className="text-xs font-bold text-[#E86C1A] hover:underline"
        >
          {lang === 'hi' ? 'अभ्यास →' : 'Practise →'}
        </button>
      </div>
    </div>
  );
};
