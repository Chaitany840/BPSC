import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  DarogaAttempt,
  DarogaMockResult,
  DarogaUserState,
  LessonProgressEntry,
  PhysicalLogEntry,
} from '@/types/daroga';
import { toLocalDateKey, todayKey, yesterdayKey } from '@/utils/format';

const DAROGA_STATE_KEY = 'pz_daroga_state_v1';

const defaultDarogaState: DarogaUserState = {
  dailyTarget: 25,
  streakDays: 0,
  totalStudySeconds: 0,
  attempts: [],
  mockResults: [],
  bookmarkedIds: [],
  completedLessonIds: [],
  completedTopicIds: [],
  lessonProgress: {},
  physicalGender: 'male',
  physicalCategory: 'gen_bc',
  physicalLogs: [],
  reports: [],
};

const hydrateDarogaState = (): DarogaUserState => {
  try {
    const raw = localStorage.getItem(DAROGA_STATE_KEY);
    if (!raw) return defaultDarogaState;
    const parsed = JSON.parse(raw);
    return {
      ...defaultDarogaState,
      ...parsed,
      lessonProgress: parsed.lessonProgress ?? {},
    };
  } catch {
    return defaultDarogaState;
  }
};

interface DarogaContextValue {
  state: DarogaUserState;
  recordAttempt: (attempt: Omit<DarogaAttempt, 'id' | 'attemptedAt'>) => void;
  recordMockResult: (result: Omit<DarogaMockResult, 'id' | 'completedAt'>) => DarogaMockResult;
  toggleBookmark: (questionId: string) => void;
  toggleLessonComplete: (lessonId: string) => void;
  toggleTopicComplete: (topicId: string) => void;
  saveLessonProgress: (lessonId: string, entry: Omit<LessonProgressEntry, 'lastWatchedAt' | 'maxWatchedSec'>) => void;
  setDailyTarget: (target: number) => void;
  setPhysicalProfile: (gender: 'male' | 'female', category: 'gen_bc' | 'ebc' | 'sc_st') => void;
  addPhysicalLog: (entry: Omit<PhysicalLogEntry, 'id'>) => void;
  deletePhysicalLog: (id: string) => void;
  reportQuestion: (questionId: string, reason: string, details: string) => void;
  resetDarogaProgress: () => void;
}

const DarogaContext = createContext<DarogaContextValue | undefined>(undefined);

export const DarogaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DarogaUserState>(hydrateDarogaState);

  useEffect(() => {
    try {
      localStorage.setItem(DAROGA_STATE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const recordAttempt = useCallback((input: Omit<DarogaAttempt, 'id' | 'attemptedAt'>) => {
    setState((prev) => {
      const today = todayKey();
      const yest = yesterdayKey();
      const hadToday = prev.attempts.some((a) => toLocalDateKey(a.attemptedAt) === today);
      const hadYest = prev.attempts.some((a) => toLocalDateKey(a.attemptedAt) === yest);
      const nextStreak = hadToday ? prev.streakDays : hadYest ? prev.streakDays + 1 : 1;

      const entry: DarogaAttempt = {
        ...input,
        id: `da-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        attemptedAt: new Date().toISOString(),
      };
      return {
        ...prev,
        streakDays: nextStreak,
        totalStudySeconds: prev.totalStudySeconds + Math.max(1, input.timeSpentSec),
        attempts: [entry, ...prev.attempts],
      };
    });
  }, []);

  const recordMockResult = useCallback(
    (input: Omit<DarogaMockResult, 'id' | 'completedAt'>): DarogaMockResult => {
      const full: DarogaMockResult = {
        ...input,
        id: `dm-${Date.now()}`,
        completedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        totalStudySeconds: prev.totalStudySeconds + input.timeTakenSec,
        mockResults: [full, ...prev.mockResults],
      }));
      return full;
    },
    []
  );

  const toggleBookmark = useCallback((questionId: string) => {
    setState((prev) => ({
      ...prev,
      bookmarkedIds: prev.bookmarkedIds.includes(questionId)
        ? prev.bookmarkedIds.filter((id) => id !== questionId)
        : [...prev.bookmarkedIds, questionId],
    }));
  }, []);

  const toggleLessonComplete = useCallback((lessonId: string) => {
    setState((prev) => ({
      ...prev,
      completedLessonIds: prev.completedLessonIds.includes(lessonId)
        ? prev.completedLessonIds.filter((id) => id !== lessonId)
        : [...prev.completedLessonIds, lessonId],
    }));
  }, []);

  const toggleTopicComplete = useCallback((topicId: string) => {
    setState((prev) => ({
      ...prev,
      completedTopicIds: prev.completedTopicIds.includes(topicId)
        ? prev.completedTopicIds.filter((id) => id !== topicId)
        : [...prev.completedTopicIds, topicId],
    }));
  }, []);

  const saveLessonProgress = useCallback(
    (lessonId: string, entry: Omit<LessonProgressEntry, 'lastWatchedAt' | 'maxWatchedSec'>) => {
      setState((prev) => {
        const existing = prev.lessonProgress[lessonId];
        return {
          ...prev,
          lessonProgress: {
            ...prev.lessonProgress,
            [lessonId]: {
              lastPositionSec: Math.max(0, Math.floor(entry.lastPositionSec)),
              maxWatchedSec: Math.max(
                existing?.maxWatchedSec ?? 0,
                Math.floor(entry.lastPositionSec)
              ),
              durationSec: Math.max(0, Math.floor(entry.durationSec)),
              language: entry.language,
              lastWatchedAt: new Date().toISOString(),
            },
          },
        };
      });
    },
    []
  );

  const setDailyTarget = useCallback((dailyTarget: number) => {
    setState((prev) => ({ ...prev, dailyTarget }));
  }, []);

  const setPhysicalProfile = useCallback(
    (physicalGender: 'male' | 'female', physicalCategory: 'gen_bc' | 'ebc' | 'sc_st') => {
      setState((prev) => ({ ...prev, physicalGender, physicalCategory }));
    },
    []
  );

  const addPhysicalLog = useCallback((entry: Omit<PhysicalLogEntry, 'id'>) => {
    setState((prev) => ({
      ...prev,
      physicalLogs: [{ ...entry, id: `pl-${Date.now()}` }, ...prev.physicalLogs],
    }));
  }, []);

  const deletePhysicalLog = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      physicalLogs: prev.physicalLogs.filter((l) => l.id !== id),
    }));
  }, []);

  const reportQuestion = useCallback((questionId: string, reason: string, details: string) => {
    setState((prev) => ({
      ...prev,
      reports: [
        { id: `dr-${Date.now()}`, questionId, reason, details, reportedAt: new Date().toISOString() },
        ...prev.reports,
      ],
    }));
  }, []);

  const resetDarogaProgress = useCallback(() => {
    setState(defaultDarogaState);
  }, []);

  return (
    <DarogaContext.Provider
      value={{
        state,
        recordAttempt,
        recordMockResult,
        toggleBookmark,
        toggleLessonComplete,
        toggleTopicComplete,
        saveLessonProgress,
        setDailyTarget,
        setPhysicalProfile,
        addPhysicalLog,
        deletePhysicalLog,
        reportQuestion,
        resetDarogaProgress,
      }}
    >
      {children}
    </DarogaContext.Provider>
  );
};

export const useDaroga = () => {
  const ctx = useContext(DarogaContext);
  if (!ctx) throw new Error('useDaroga must be used inside DarogaProvider');
  return ctx;
};
