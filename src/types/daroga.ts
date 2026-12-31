import { BilingualText, Difficulty, OptionKey, QuestionCategory } from './index';

export type ExamId = 'BPSC' | 'BIHAR_DAROGA';

export type DarogaStage = 'prelims' | 'mains_hindi' | 'mains_gs' | 'both';

export interface DarogaTopic {
  id: string;
  title: BilingualText;
  objectives: BilingualText;
  notes: BilingualText;
  isSupplementary?: boolean;
}

export interface DarogaChapter {
  id: string;
  title: BilingualText;
  topics: DarogaTopic[];
}

export interface DarogaSubject {
  id: string;
  code: string;
  title: BilingualText;
  shortTitle: BilingualText;
  description: BilingualText;
  stage: DarogaStage;
  isOfficialHeading: boolean;
  accentColor: string;
  chapters: DarogaChapter[];
}

export interface DarogaQuestion {
  id: string;
  examId: 'BIHAR_DAROGA';
  subjectId: string;
  chapterId: string;
  topicId: string;
  stage: DarogaStage;
  difficulty: Difficulty;
  category: QuestionCategory;
  questionText: BilingualText;
  options: Record<OptionKey, BilingualText>;
  correctOption: OptionKey;
  explanation: BilingualText;
  sourceRef: string;
  needsReview?: boolean;
}

export interface DarogaPYQPaper {
  id: string;
  examName: BilingualText;
  year: number;
  stage: 'prelims' | 'mains_gs' | 'mains_hindi';
  totalQuestions: number;
  totalMarks: number;
  durationMinutes: number;
  negativeMark: number;
  officialPortalUrl: string;
  verificationStatus: 'metadata_verified_questions_pending' | 'verified';
  notes: BilingualText;
}

export interface DarogaMockResult {
  id: string;
  title: string;
  type: 'full_prelims' | 'mains_hindi' | 'mains_gs' | 'subject' | 'chapter';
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
  accuracy: number;
  timeTakenSec: number;
  autoSubmitted: boolean;
  completedAt: string;
  subjectBreakdown: { subjectId: string; total: number; correct: number; incorrect: number; accuracy: number }[];
}

export interface DarogaAttempt {
  id: string;
  questionId: string;
  subjectId: string;
  chapterId: string;
  topicId: string;
  selectedOption: OptionKey;
  correctOption: OptionKey;
  isCorrect: boolean;
  timeSpentSec: number;
  attemptedAt: string;
}

export type LessonStatus =
  | 'pending'
  | 'generating_script'
  | 'generating_narration'
  | 'generating_visuals'
  | 'generating_subtitles'
  | 'rendering'
  | 'uploading'
  | 'awaiting_approval'
  | 'published'
  | 'failed';

export interface DarogaLesson {
  id: string;
  examId: 'BIHAR_DAROGA';
  subjectId: string;
  chapterId: string;
  topicId: string;
  title: BilingualText;
  summary: BilingualText;
  language: 'en' | 'hi';
  durationLabel: string;
  status: LessonStatus;
  /** Real Cloudflare R2 HTTPS URL when rendered & approved */
  videoUrl480p?: string;
  videoUrl720p?: string;
  thumbnailUrl?: string;
  subtitleVttUrl?: string;
  notesPdfUrl?: string;
  keyPoints: BilingualText[];
  needsAdminRender: boolean;
}

export interface PhysicalLogEntry {
  id: string;
  date: string; // YYYY-MM-DD
  runDistanceKm: number;
  runTimeSec: number;
  highJumpFt: number;
  longJumpFt: number;
  shotPutFt: number;
  notes?: string;
}

export interface DarogaUserState {
  dailyTarget: number;
  streakDays: number;
  totalStudySeconds: number;
  attempts: DarogaAttempt[];
  mockResults: DarogaMockResult[];
  bookmarkedIds: string[];
  completedLessonIds: string[];
  completedTopicIds: string[];
  physicalGender: 'male' | 'female';
  physicalCategory: 'gen_bc' | 'ebc' | 'sc_st';
  physicalLogs: PhysicalLogEntry[];
  reports: { id: string; questionId: string; reason: string; details: string; reportedAt: string }[];
}
