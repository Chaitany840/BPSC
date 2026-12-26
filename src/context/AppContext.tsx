import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppPreferences,
  AttemptRecord,
  CustomRevisionList,
  DailyChallengeRecord,
  Language,
  LastPracticePointer,
  MockTestResult,
  OptionKey,
  PracticeSession,
  Question,
  QuestionReport,
  RevisionStatus,
  TopicStats,
  UserState,
} from '@/types';
import { createDemoUserState, createEmptyUserState } from '@/data/demoSeed';
import {
  createAttemptId,
  createSessionId,
  todayKey,
  toLocalDateKey,
  yesterdayKey,
} from '@/utils/format';

const PREFS_KEY = 'bpsc_prepzone_prefs_v1';
const STATE_KEY = 'bpsc_prepzone_state_v1';

const defaultPrefs: AppPreferences = {
  theme: 'light',
  language: 'en',
  showBilingualQuestion: false,
};

interface AppContextValue {
  prefs: AppPreferences;
  userState: UserState;
  toggleTheme: () => void;
  setLanguage: (lang: Language) => void;
  toggleBilingualQuestion: () => void;
  recordAttempt: (
    q: Question,
    selectedOption: OptionKey,
    timeSpentSec: number,
    mode: 'instant' | 'exam'
  ) => void;
  recordSession: (session: Omit<PracticeSession, 'id' | 'completedAt'>) => void;
  setLastPractice: (pointer: LastPracticePointer) => void;
  answerQotd: (q: Question, selectedOption: OptionKey) => void;
  submitQuestionReport: (report: Omit<QuestionReport, 'id' | 'reportedAt'>) => void;
  updateDailyTarget: (target: number) => void;
  resetToDemoData: () => void;
  clearAllProgress: () => void;
  getSubjectStats: (subjectId: string) => TopicStats;
  getTopicStats: (topicId: string) => TopicStats;
  todayAttemptCount: number;
  /* Phase 2: Bookmarks, Revision Lists, Mock Tests & Daily Challenges */
  isBookmarked: (questionId: string) => boolean;
  toggleBookmark: (questionId: string) => void;
  createRevisionList: (name: string, description?: string) => string;
  renameRevisionList: (listId: string, name: string) => void;
  deleteRevisionList: (listId: string) => void;
  toggleQuestionInList: (listId: string, questionId: string) => void;
  setRevisionStatus: (questionId: string, status: RevisionStatus) => void;
  saveMockResult: (result: Omit<MockTestResult, 'id' | 'completedAt'>) => MockTestResult;
  getMockResultById: (id: string) => MockTestResult | undefined;
  recordDailyChallenge: (entry: Omit<DailyChallengeRecord, 'completedAt'>) => void;
  getIncorrectQuestionIds: () => string[];
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const loadPrefs = (): AppPreferences => {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return defaultPrefs;
    return { ...defaultPrefs, ...(JSON.parse(raw) as Partial<AppPreferences>) };
  } catch {
    return defaultPrefs;
  }
};

/**
 * Safely hydrates Phase 1 localStorage state into Phase 2 schema without data loss.
 */
const loadUserState = (): UserState => {
  try {
    const raw = localStorage.getItem(STATE_KEY);
    if (!raw) return createDemoUserState();
    const parsed = JSON.parse(raw) as Partial<UserState>;
    const empty = createEmptyUserState();
    return {
      ...empty,
      ...parsed,
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      customLists: Array.isArray(parsed.customLists) ? parsed.customLists : [],
      revisionStatuses:
        parsed.revisionStatuses && typeof parsed.revisionStatuses === 'object'
          ? parsed.revisionStatuses
          : {},
      mockResults: Array.isArray(parsed.mockResults) ? parsed.mockResults : [],
      dailyChallenges: Array.isArray(parsed.dailyChallenges) ? parsed.dailyChallenges : [],
    };
  } catch {
    return createDemoUserState();
  }
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [prefs, setPrefs] = useState<AppPreferences>(loadPrefs);
  const [userState, setUserState] = useState<UserState>(loadUserState);

  useEffect(() => {
    const root = document.documentElement;
    if (prefs.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
    } catch {
      // ignore storage quota errors
    }
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STATE_KEY, JSON.stringify(userState));
    } catch {
      // ignore storage quota errors
    }
  }, [userState]);

  const toggleTheme = useCallback(() => {
    setPrefs((p) => ({ ...p, theme: p.theme === 'light' ? 'dark' : 'light' }));
  }, []);

  const setLanguage = useCallback((language: Language) => {
    setPrefs((p) => ({ ...p, language }));
  }, []);

  const toggleBilingualQuestion = useCallback(() => {
    setPrefs((p) => ({ ...p, showBilingualQuestion: !p.showBilingualQuestion }));
  }, []);

  const recordAttempt = useCallback(
    (q: Question, selectedOption: OptionKey, timeSpentSec: number, mode: 'instant' | 'exam') => {
      const isCorrect = selectedOption === q.correctOption;
      const attempt: AttemptRecord = {
        id: createAttemptId(),
        questionId: q.id,
        subjectId: q.subjectId,
        sectionId: q.sectionId,
        chapterId: q.chapterId,
        topicId: q.topicId,
        difficulty: q.difficulty,
        selectedOption,
        correctOption: q.correctOption,
        isCorrect,
        timeSpentSec: Math.max(1, Math.round(timeSpentSec)),
        mode,
        attemptedAt: new Date().toISOString(),
      };

      setUserState((prev) => {
        const today = todayKey();
        const yesterday = yesterdayKey();
        const hadToday = prev.attempts.some((a) => toLocalDateKey(a.attemptedAt) === today);
        const hadYesterday = prev.attempts.some((a) => toLocalDateKey(a.attemptedAt) === yesterday);

        // Accurate streak calculation:
        // - Already practised today: keep streak unchanged (never inflate on repeat/refresh)
        // - Practised yesterday: increment streak by 1
        // - Missed 1+ days: reset streak to 1
        const nextStreak = hadToday
          ? Math.max(1, prev.streakDays)
          : hadYesterday
          ? Math.max(1, prev.streakDays) + 1
          : 1;

        return {
          ...prev,
          streakDays: nextStreak,
          totalStudySeconds: prev.totalStudySeconds + attempt.timeSpentSec,
          attempts: [attempt, ...prev.attempts],
        };
      });
    },
    []
  );

  const recordSession = useCallback(
    (session: Omit<PracticeSession, 'id' | 'completedAt'>) => {
      const full: PracticeSession = {
        ...session,
        id: createSessionId(),
        completedAt: new Date().toISOString(),
      };
      setUserState((prev) => ({
        ...prev,
        sessions: [full, ...prev.sessions],
      }));
    },
    []
  );

  const setLastPractice = useCallback((pointer: LastPracticePointer) => {
    setUserState((prev) => ({ ...prev, lastPractice: pointer }));
  }, []);

  const answerQotd = useCallback(
    (q: Question, selectedOption: OptionKey) => {
      const today = todayKey();
      recordAttempt(q, selectedOption, 35, 'instant');
      setUserState((prev) => ({
        ...prev,
        qotdAnsweredDate: today,
        qotdSelectedOption: selectedOption,
      }));
    },
    [recordAttempt]
  );

  const submitQuestionReport = useCallback(
    (report: Omit<QuestionReport, 'id' | 'reportedAt'>) => {
      const full: QuestionReport = {
        ...report,
        id: `rep_${Date.now()}`,
        reportedAt: new Date().toISOString(),
      };
      setUserState((prev) => ({
        ...prev,
        reports: [full, ...prev.reports],
      }));
    },
    []
  );

  const updateDailyTarget = useCallback((dailyTarget: number) => {
    setUserState((prev) => ({ ...prev, dailyTarget }));
  }, []);

  const resetToDemoData = useCallback(() => {
    setUserState(createDemoUserState());
  }, []);

  const clearAllProgress = useCallback(() => {
    setUserState(createEmptyUserState());
  }, []);

  const getSubjectStats = useCallback(
    (subjectId: string): TopicStats => {
      const sub = userState.attempts.filter((a) => a.subjectId === subjectId);
      const attempted = sub.length;
      const correct = sub.filter((a) => a.isCorrect).length;
      const incorrect = attempted - correct;
      return {
        attempted,
        correct,
        incorrect,
        accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
      };
    },
    [userState.attempts]
  );

  const getTopicStats = useCallback(
    (topicId: string): TopicStats => {
      const list = userState.attempts.filter((a) => a.topicId === topicId);
      const attempted = list.length;
      const correct = list.filter((a) => a.isCorrect).length;
      const incorrect = attempted - correct;
      return {
        attempted,
        correct,
        incorrect,
        accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
      };
    },
    [userState.attempts]
  );

  /* Phase 2: Bookmarks */
  const isBookmarked = useCallback(
    (questionId: string) => userState.bookmarkedIds.includes(questionId),
    [userState.bookmarkedIds]
  );

  const toggleBookmark = useCallback((questionId: string) => {
    setUserState((prev) => {
      const exists = prev.bookmarkedIds.includes(questionId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== questionId)
          : [questionId, ...prev.bookmarkedIds],
      };
    });
  }, []);

  /* Phase 2: Custom Revision Lists */
  const createRevisionList = useCallback((name: string, description?: string) => {
    const id = `list_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const newList: CustomRevisionList = {
      id,
      name: name.trim(),
      description: description?.trim(),
      questionIds: [],
      createdAt: new Date().toISOString(),
    };
    setUserState((prev) => ({ ...prev, customLists: [newList, ...prev.customLists] }));
    return id;
  }, []);

  const renameRevisionList = useCallback((listId: string, name: string) => {
    setUserState((prev) => ({
      ...prev,
      customLists: prev.customLists.map((l) =>
        l.id === listId ? { ...l, name: name.trim() } : l
      ),
    }));
  }, []);

  const deleteRevisionList = useCallback((listId: string) => {
    setUserState((prev) => ({
      ...prev,
      customLists: prev.customLists.filter((l) => l.id !== listId),
    }));
  }, []);

  const toggleQuestionInList = useCallback((listId: string, questionId: string) => {
    setUserState((prev) => ({
      ...prev,
      customLists: prev.customLists.map((l) => {
        if (l.id !== listId) return l;
        const exists = l.questionIds.includes(questionId);
        return {
          ...l,
          questionIds: exists
            ? l.questionIds.filter((id) => id !== questionId)
            : [...l.questionIds, questionId],
        };
      }),
    }));
  }, []);

  const setRevisionStatus = useCallback((questionId: string, status: RevisionStatus) => {
    setUserState((prev) => ({
      ...prev,
      revisionStatuses: { ...prev.revisionStatuses, [questionId]: status },
    }));
  }, []);

  /* Phase 2: Mock Test Results */
  const saveMockResult = useCallback(
    (result: Omit<MockTestResult, 'id' | 'completedAt'>): MockTestResult => {
      const full: MockTestResult = {
        ...result,
        id: `mock_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        completedAt: new Date().toISOString(),
      };
      setUserState((prev) => ({
        ...prev,
        totalStudySeconds: prev.totalStudySeconds + full.timeTakenSec,
        mockResults: [full, ...prev.mockResults],
      }));
      return full;
    },
    []
  );

  const getMockResultById = useCallback(
    (id: string) => userState.mockResults.find((m) => m.id === id),
    [userState.mockResults]
  );

  /* Phase 2: Daily Challenge */
  const recordDailyChallenge = useCallback(
    (entry: Omit<DailyChallengeRecord, 'completedAt'>) => {
      const full: DailyChallengeRecord = {
        ...entry,
        completedAt: new Date().toISOString(),
      };
      setUserState((prev) => ({
        ...prev,
        dailyChallenges: [full, ...prev.dailyChallenges.filter((c) => c.date !== entry.date)],
      }));
    },
    []
  );

  /* Phase 2: Incorrect Question IDs (latest attempt wrong) */
  const getIncorrectQuestionIds = useCallback(() => {
    const latest = new Map<string, boolean>();
    for (const a of userState.attempts) {
      if (!latest.has(a.questionId)) {
        latest.set(a.questionId, a.isCorrect);
      }
    }
    return Array.from(latest.entries())
      .filter(([, isCorrect]) => !isCorrect)
      .map(([qid]) => qid);
  }, [userState.attempts]);

  const todayAttemptCount = userState.attempts.filter(
    (a) => toLocalDateKey(a.attemptedAt) === todayKey()
  ).length;

  return (
    <AppContext.Provider
      value={{
        prefs,
        userState,
        toggleTheme,
        setLanguage,
        toggleBilingualQuestion,
        recordAttempt,
        recordSession,
        setLastPractice,
        answerQotd,
        submitQuestionReport,
        updateDailyTarget,
        resetToDemoData,
        clearAllProgress,
        getSubjectStats,
        getTopicStats,
        todayAttemptCount,
        isBookmarked,
        toggleBookmark,
        createRevisionList,
        renameRevisionList,
        deleteRevisionList,
        toggleQuestionInList,
        setRevisionStatus,
        saveMockResult,
        getMockResultById,
        recordDailyChallenge,
        getIncorrectQuestionIds,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
};
