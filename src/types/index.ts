export type Language = 'en' | 'hi';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced';
export type PracticeMode = 'instant' | 'exam';
export type OptionKey = 'A' | 'B' | 'C' | 'D';
export type QuestionType =
  | 'single_choice'
  | 'statement'
  | 'assertion_reason'
  | 'match_following'
  | 'chronology';

/**
 * Strictly distinguish verified PYQs from authored practice/model questions.
 * Never label authored questions as verified_pyq.
 */
export type QuestionCategory = 'original' | 'model' | 'verified_pyq';

export interface BilingualText {
  en: string;
  hi: string;
}

export interface Topic {
  id: string;
  title: BilingualText;
  overview: BilingualText;
}

export interface Chapter {
  id: string;
  title: BilingualText;
  topics: Topic[];
}

export interface Section {
  id: string;
  title: BilingualText;
  chapters: Chapter[];
}

export interface Subject {
  id: string;
  code: string;
  title: BilingualText;
  shortTitle: BilingualText;
  description: BilingualText;
  icon: string;
  accentColor: string;
  isCurrentAffairs?: boolean;
  sections: Section[];
}

export interface Question {
  id: string;
  subjectId: string;
  sectionId: string;
  chapterId: string;
  topicId: string;
  difficulty: Difficulty;
  questionType: QuestionType;
  category: QuestionCategory;
  questionText: BilingualText;
  options: Record<OptionKey, BilingualText>;
  correctOption: OptionKey;
  explanation: BilingualText;
  optionExplanations: Record<OptionKey, BilingualText>;
  additionalFacts: BilingualText;
  sourceRef: string;
  /** YYYY-MM-DD, used for Current Affairs */
  date?: string;
  /** Category label for Current Affairs filtering */
  caCategory?: string;
  tags?: string[];
  /** Optional official exam paper metadata when strictly verified */
  pyqExamId?: string;
  pyqYear?: number;
}

export interface AttemptRecord {
  id: string;
  questionId: string;
  subjectId: string;
  sectionId: string;
  chapterId: string;
  topicId: string;
  difficulty: Difficulty;
  selectedOption: OptionKey;
  correctOption: OptionKey;
  isCorrect: boolean;
  timeSpentSec: number;
  mode: PracticeMode;
  attemptedAt: string; // ISO string
}

export interface PracticeSession {
  id: string;
  title: string;
  subjectId: string;
  sectionId?: string;
  chapterId?: string;
  topicId?: string;
  difficulty: Difficulty | 'all';
  mode: PracticeMode;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  durationSec: number;
  completedAt: string; // ISO string
}

export interface QuestionReport {
  id: string;
  questionId: string;
  reason: 'incorrect_answer' | 'typo' | 'explanation_issue' | 'translation' | 'other';
  details: string;
  reportedAt: string;
}

export interface LastPracticePointer {
  subjectId: string;
  sectionId?: string;
  chapterId?: string;
  topicId?: string;
  difficulty?: Difficulty | 'all';
  mode?: PracticeMode;
  label: BilingualText;
}

export interface DailyChartPoint {
  date: string; // YYYY-MM-DD
  label: string;
  attempted: number;
  correct: number;
  accuracy: number;
  minutes: number;
}

/* ==================== PHASE 2 TYPES ==================== */

export type RevisionStatus = 'new' | 'reviewing' | 'mastered';

export interface CustomRevisionList {
  id: string;
  name: string;
  description?: string;
  questionIds: string[];
  createdAt: string;
}

export type MockTestType = 'mini' | 'subject' | 'full' | 'advanced';

export interface MockTestConfig {
  id: string;
  type: MockTestType;
  title: string;
  subjectId?: string;
  questionCount: number;
  durationMinutes: number;
  marksPerCorrect: number;
  /** e.g., 0, 0.25, or 0.3333 */
  negativeMark: number;
  questionIds: string[];
}

export interface MockSubjectBreakdown {
  subjectId: string;
  total: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  marks: number;
  maxMarks: number;
  accuracy: number;
}

export interface MockTopicBreakdown {
  topicId: string;
  subjectId: string;
  total: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  accuracy: number;
}

export interface MockTestResult {
  id: string;
  configId: string;
  type: MockTestType;
  title: string;
  subjectId?: string;
  totalQuestions: number;
  attempted: number;
  correct: number;
  incorrect: number;
  unattempted: number;
  marksPerCorrect: number;
  negativeMark: number;
  negativeDeducted: number;
  totalMarks: number;
  maxMarks: number;
  percentage: number;
  accuracy: number;
  durationLimitSec: number;
  timeTakenSec: number;
  autoSubmitted: boolean;
  questionIds: string[];
  responses: Record<string, OptionKey>;
  subjectBreakdown: MockSubjectBreakdown[];
  topicBreakdown: MockTopicBreakdown[];
  completedAt: string;
}

export interface DailyChallengeRecord {
  date: string; // YYYY-MM-DD
  correct: number;
  total: number;
  accuracy: number;
  durationSec: number;
  completedAt: string;
}

export interface PYQPaperRecord {
  id: string;
  examName: BilingualText;
  year: number;
  examDate: string;
  totalQuestionsOfficial: number;
  effectiveEvaluated?: number;
  durationMinutes: number;
  negativeMarkingLabel: BilingualText;
  negativeMarkValue: number;
  officialPortalUrl: string;
  verificationStatus: 'metadata_verified_questions_pending' | 'verified';
  notes: BilingualText;
  /** Subject weightage blueprint for pattern-aligned practice simulation */
  blueprint: { subjectId: string; count: number }[];
}

export interface UserState {
  studentName: string;
  targetExam: string;
  dailyTarget: number;
  streakDays: number;
  totalStudySeconds: number;
  attempts: AttemptRecord[];
  sessions: PracticeSession[];
  reports: QuestionReport[];
  lastPractice: LastPracticePointer | null;
  qotdAnsweredDate: string | null;
  qotdSelectedOption: OptionKey | null;
  isDemoSeeded: boolean;
  /* Phase 2 state (optional during hydration for seamless upgrade from Phase 1) */
  bookmarkedIds: string[];
  customLists: CustomRevisionList[];
  revisionStatuses: Record<string, RevisionStatus>;
  mockResults: MockTestResult[];
  dailyChallenges: DailyChallengeRecord[];
}

export interface AppPreferences {
  theme: 'light' | 'dark';
  language: Language;
  showBilingualQuestion: boolean;
}

export interface TopicStats {
  attempted: number;
  correct: number;
  incorrect: number;
  accuracy: number;
}

export interface PracticeQueryParams {
  subjectId: string;
  sectionId?: string;
  chapterId?: string;
  topicId?: string;
  difficulty?: Difficulty | 'all';
  mode?: PracticeMode;
  scope?: 'topic' | 'chapter' | 'section' | 'subject';
  limit?: number;
}
