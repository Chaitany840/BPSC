import {
  AttemptRecord,
  CustomRevisionList,
  DailyChallengeRecord,
  MockSubjectBreakdown,
  MockTestResult,
  MockTopicBreakdown,
  OptionKey,
  PracticeSession,
  UserState,
} from '@/types';
import { getQuestionById } from '@/data/questions';

const isoDaysAgo = (daysAgo: number, hourOffset = 0): string => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(10 + hourOffset, (daysAgo * 13) % 55, 0, 0);
  return d.toISOString();
};

const pickWrong = (correct: OptionKey): OptionKey => {
  const order: OptionKey[] = ['A', 'B', 'C', 'D'];
  return order[(order.indexOf(correct) + 1) % 4];
};

const seedAttempt = (
  idx: number,
  questionId: string,
  isCorrect: boolean,
  daysAgo: number,
  timeSpentSec: number
): AttemptRecord | null => {
  const q = getQuestionById(questionId);
  if (!q) return null;
  return {
    id: `demo_att_${idx}`,
    questionId: q.id,
    subjectId: q.subjectId,
    sectionId: q.sectionId,
    chapterId: q.chapterId,
    topicId: q.topicId,
    difficulty: q.difficulty,
    selectedOption: isCorrect ? q.correctOption : pickWrong(q.correctOption),
    correctOption: q.correctOption,
    isCorrect,
    timeSpentSec,
    mode: idx % 4 === 0 ? 'exam' : 'instant',
    attemptedAt: isoDaysAgo(daysAgo, idx % 6),
  };
};

/**
 * Realistic sample starter data so the Phase 1 Dashboard charts, streaks,
 * weak topics, and recent activity look alive immediately on first load.
 * Users can reset or clear demo data at any time.
 */
const buildDemoMockResult = (
  id: string,
  title: string,
  type: MockTestResult['type'],
  qEntries: [string, boolean | null][],
  negativeMark: number,
  durationLimitSec: number,
  timeTakenSec: number,
  daysAgo: number
): MockTestResult => {
  const questionIds: string[] = [];
  const responses: Record<string, OptionKey> = {};
  const subMap = new Map<string, MockSubjectBreakdown>();
  const topMap = new Map<string, MockTopicBreakdown>();
  let correct = 0;
  let incorrect = 0;
  let unattempted = 0;

  for (const [qid, status] of qEntries) {
    const q = getQuestionById(qid);
    if (!q) continue;
    questionIds.push(qid);

    const sb = subMap.get(q.subjectId) ?? {
      subjectId: q.subjectId,
      total: 0,
      attempted: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      marks: 0,
      maxMarks: 0,
      accuracy: 0,
    };
    sb.total += 1;
    sb.maxMarks += 1;

    const tb = topMap.get(q.topicId) ?? {
      topicId: q.topicId,
      subjectId: q.subjectId,
      total: 0,
      correct: 0,
      incorrect: 0,
      unattempted: 0,
      accuracy: 0,
    };
    tb.total += 1;

    if (status === null) {
      unattempted += 1;
      sb.unattempted += 1;
      tb.unattempted += 1;
    } else if (status) {
      responses[qid] = q.correctOption;
      correct += 1;
      sb.attempted += 1;
      sb.correct += 1;
      sb.marks += 1;
      tb.correct += 1;
    } else {
      responses[qid] = pickWrong(q.correctOption);
      incorrect += 1;
      sb.attempted += 1;
      sb.incorrect += 1;
      sb.marks -= negativeMark;
      tb.incorrect += 1;
    }

    subMap.set(q.subjectId, sb);
    topMap.set(q.topicId, tb);
  }

  const subjectBreakdown = Array.from(subMap.values()).map((s) => ({
    ...s,
    marks: Math.round(s.marks * 100) / 100,
    accuracy: s.attempted > 0 ? Math.round((s.correct / s.attempted) * 100) : 0,
  }));
  const topicBreakdown = Array.from(topMap.values()).map((t) => ({
    ...t,
    accuracy:
      t.correct + t.incorrect > 0
        ? Math.round((t.correct / (t.correct + t.incorrect)) * 100)
        : 0,
  }));

  const attempted = correct + incorrect;
  const maxMarks = questionIds.length;
  const negativeDeducted = Math.round(incorrect * negativeMark * 100) / 100;
  const totalMarks = Math.round((correct - negativeDeducted) * 100) / 100;

  return {
    id,
    configId: `cfg_${id}`,
    type,
    title,
    totalQuestions: questionIds.length,
    attempted,
    correct,
    incorrect,
    unattempted,
    marksPerCorrect: 1,
    negativeMark,
    negativeDeducted,
    totalMarks,
    maxMarks,
    percentage: maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 1000) / 10 : 0,
    accuracy: attempted > 0 ? Math.round((correct / attempted) * 100) : 0,
    durationLimitSec,
    timeTakenSec,
    autoSubmitted: false,
    questionIds,
    responses,
    subjectBreakdown,
    topicBreakdown,
    completedAt: isoDaysAgo(daysAgo, 2),
  };
};

export const createDemoUserState = (): UserState => {
  const raw: [string, boolean, number, number][] = [
    // Today (0 days ago) -> 12 questions toward 30 target
    ['HIS-ANC-001', true, 0, 42],
    ['HIS-ANC-002', false, 0, 75],
    ['HIS-ANC-003', true, 0, 51],
    ['BHIS-001', true, 0, 38],
    ['BHIS-005', true, 0, 44],
    ['BHIS-012', false, 0, 68],
    ['POL-001', true, 0, 35],
    ['POL-003', true, 0, 29],
    ['SCI-BIO-001', true, 0, 32],
    ['MAT-004', false, 0, 95],
    ['ECO-003', false, 0, 82],
    ['ENV-002', true, 0, 40],

    // 1 day ago
    ['HIS-MOD-001', true, 1, 49],
    ['HIS-MOD-004', true, 1, 61],
    ['HIS-MOD-005', true, 1, 36],
    ['BHIS-011', true, 1, 34],
    ['BHIS-013', true, 1, 41],
    ['GEO-001', true, 1, 30],
    ['GEO-006', false, 1, 58],
    ['POL-007', true, 1, 52],
    ['POL-009', true, 1, 33],
    ['SCI-PHY-002', true, 1, 48],

    // 2 days ago
    ['GEO-008', false, 2, 62],
    ['GEO-012', false, 2, 70],
    ['BGEO-001', true, 2, 31],
    ['BGEO-004', true, 2, 28],
    ['BGEO-008', true, 2, 37],
    ['ECO-001', true, 2, 46],
    ['ECO-006', false, 2, 77],
    ['SCI-CHM-001', true, 2, 33],
    ['RSN-001', true, 2, 42],

    // 3 days ago
    ['HIS-MED-001', true, 3, 55],
    ['HIS-MED-002', false, 3, 88],
    ['POL-004', true, 3, 47],
    ['POL-010', true, 3, 39],
    ['ENV-003', true, 3, 35],
    ['ENV-005', false, 3, 64],
    ['GK-001', true, 3, 29],
    ['CA-2024-001', true, 3, 37],

    // 4 days ago
    ['BHIS-006', false, 4, 59],
    ['BHIS-008', false, 4, 66],
    ['GEO-005', true, 4, 41],
    ['MAT-001', true, 4, 44],
    ['MAT-009', false, 4, 98],
    ['RSN-006', true, 4, 53],
    ['SCI-BIO-004', true, 4, 45],

    // 5 days ago
    ['HIS-ANC-006', true, 5, 67],
    ['HIS-ANC-008', true, 5, 43],
    ['ECO-002', true, 5, 39],
    ['ECO-007', false, 5, 71],
    ['BGEO-007', false, 5, 68],
    ['GK-003', true, 5, 31],
    ['CA-2024-002', true, 5, 34],

    // 6 days ago
    ['POL-002', true, 6, 36],
    ['POL-005', true, 6, 40],
    ['SCI-PHY-003', true, 6, 30],
    ['ENV-001', true, 6, 28],
    ['RSN-009', true, 6, 56],
    ['MAT-007', true, 6, 47],

    // Earlier weeks for weekly chart richness
    ['HIS-MOD-007', false, 10, 91],
    ['HIS-MOD-002', true, 11, 37],
    ['BGEO-012', true, 12, 42],
    ['GEO-013', true, 14, 33],
    ['ECO-004', true, 15, 31],
    ['GK-006', true, 18, 28],
    ['SCI-CHM-002', true, 20, 29],
    ['RSN-011', false, 22, 85],
    ['CA-2024-004', true, 25, 32],
    ['ENV-010', true, 28, 38],
  ];

  const attempts: AttemptRecord[] = raw
    .map(([qid, ok, daysAgo, sec], i) => seedAttempt(i + 1, qid, ok, daysAgo, sec))
    .filter((a): a is AttemptRecord => a !== null);

  const sessions: PracticeSession[] = [
    {
      id: 'demo_ses_1',
      title: 'Indus Valley Civilization — Town Planning',
      subjectId: 'indian-history',
      sectionId: 'ancient-history',
      chapterId: 'indus-valley-civilization',
      topicId: 'town-planning',
      difficulty: 'all',
      mode: 'instant',
      totalQuestions: 5,
      attempted: 5,
      correct: 4,
      incorrect: 1,
      accuracy: 80,
      durationSec: 265,
      completedAt: isoDaysAgo(0, 1),
    },
    {
      id: 'demo_ses_2',
      title: 'Bihar History & Special — Modern Bihar',
      subjectId: 'bihar-history',
      sectionId: 'bihar-medieval-modern',
      difficulty: 'intermediate',
      mode: 'exam',
      totalQuestions: 8,
      attempted: 8,
      correct: 6,
      incorrect: 2,
      accuracy: 75,
      durationSec: 412,
      completedAt: isoDaysAgo(1, 2),
    },
    {
      id: 'demo_ses_3',
      title: 'Indian Polity — Constitutional Framework',
      subjectId: 'indian-polity',
      sectionId: 'constitutional-framework',
      difficulty: 'all',
      mode: 'instant',
      totalQuestions: 6,
      attempted: 6,
      correct: 5,
      incorrect: 1,
      accuracy: 83,
      durationSec: 280,
      completedAt: isoDaysAgo(2, 3),
    },
    {
      id: 'demo_ses_4',
      title: 'Indian Economy — Banking & Fiscal Policy',
      subjectId: 'indian-economy',
      sectionId: 'macro-monetary-fiscal',
      difficulty: 'intermediate',
      mode: 'instant',
      totalQuestions: 5,
      attempted: 5,
      correct: 2,
      incorrect: 3,
      accuracy: 40,
      durationSec: 345,
      completedAt: isoDaysAgo(4, 1),
    },
  ];

  const totalStudySeconds = attempts.reduce((acc, a) => acc + a.timeSpentSec, 0) + 1800;

  const bookmarkedIds = ['HIS-ANC-002', 'BHIS-006', 'POL-004', 'ECO-003', 'BGEO-007', 'SCI-BIO-004'];

  const customLists: CustomRevisionList[] = [
    {
      id: 'list_high_yield_bihar',
      name: 'High-Yield Bihar Special',
      description: 'Key Bihar history, geography, and Ramsar questions to revise before Prelims.',
      questionIds: ['BHIS-001', 'BHIS-006', 'BGEO-007', 'BGEO-008', 'CA-2024-001'],
      createdAt: isoDaysAgo(3, 0),
    },
    {
      id: 'list_polity_articles',
      name: 'Polity Articles & Amendments',
      description: 'Essential constitutional articles, writs, and amendments.',
      questionIds: ['POL-002', 'POL-003', 'POL-004', 'POL-010', 'POL-017'],
      createdAt: isoDaysAgo(5, 0),
    },
  ];

  const mockResults: MockTestResult[] = [
    buildDemoMockResult(
      'demo_mock_1',
      'Mini Mock Test #1',
      'mini',
      [
        ['HIS-ANC-001', true],
        ['HIS-MOD-001', true],
        ['BHIS-001', true],
        ['BHIS-012', false],
        ['GEO-001', true],
        ['BGEO-004', true],
        ['POL-003', true],
        ['POL-008', false],
        ['ECO-002', true],
        ['ECO-006', false],
        ['SCI-PHY-002', true],
        ['SCI-BIO-001', true],
        ['ENV-002', true],
        ['MAT-004', null],
        ['RSN-001', true],
      ],
      1 / 3,
      900,
      740,
      6
    ),
    buildDemoMockResult(
      'demo_mock_2',
      'Mini Mock Test #2',
      'mini',
      [
        ['HIS-ANC-003', true],
        ['HIS-MED-001', true],
        ['BHIS-005', true],
        ['BHIS-011', true],
        ['GEO-006', true],
        ['BGEO-008', true],
        ['POL-004', true],
        ['POL-009', true],
        ['ECO-001', true],
        ['ECO-003', false],
        ['SCI-CHM-001', true],
        ['SCI-BIO-004', true],
        ['ENV-003', true],
        ['MAT-007', false],
        ['RSN-006', true],
      ],
      1 / 3,
      900,
      695,
      2
    ),
  ];

  const dailyChallenges: DailyChallengeRecord[] = [
    {
      date: isoDaysAgo(2, 0).slice(0, 10),
      correct: 7,
      total: 10,
      accuracy: 70,
      durationSec: 390,
      completedAt: isoDaysAgo(2, 4),
    },
    {
      date: isoDaysAgo(1, 0).slice(0, 10),
      correct: 8,
      total: 10,
      accuracy: 80,
      durationSec: 355,
      completedAt: isoDaysAgo(1, 4),
    },
  ];

  return {
    studentName: 'Aspirant',
    targetExam: '71st BPSC CCE Prelims',
    dailyTarget: 30,
    streakDays: 7,
    totalStudySeconds,
    attempts,
    sessions,
    reports: [],
    lastPractice: {
      subjectId: 'indian-history',
      sectionId: 'ancient-history',
      chapterId: 'indus-valley-civilization',
      topicId: 'town-planning',
      difficulty: 'all',
      mode: 'instant',
      label: { en: 'Town Planning (Indus Valley)', hi: 'नगर नियोजन (सिंधु घाटी सभ्यता)' },
    },
    qotdAnsweredDate: null,
    qotdSelectedOption: null,
    isDemoSeeded: true,
    bookmarkedIds,
    customLists,
    revisionStatuses: {
      'HIS-ANC-002': 'reviewing',
      'BHIS-001': 'mastered',
      'POL-004': 'reviewing',
    },
    mockResults,
    dailyChallenges,
  };
};

export const createEmptyUserState = (): UserState => ({
  studentName: 'Aspirant',
  targetExam: '71st BPSC CCE Prelims',
  dailyTarget: 30,
  streakDays: 0,
  totalStudySeconds: 0,
  attempts: [],
  sessions: [],
  reports: [],
  lastPractice: null,
  qotdAnsweredDate: null,
  qotdSelectedOption: null,
  isDemoSeeded: false,
  bookmarkedIds: [],
  customLists: [],
  revisionStatuses: {},
  mockResults: [],
  dailyChallenges: [],
});
