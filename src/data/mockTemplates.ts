import { MockTestType, Question } from '@/types';
import { QUESTION_BANK, getQuestionsBySubject } from '@/data/questions';

export interface MockTemplateMeta {
  type: MockTestType;
  title: { en: string; hi: string };
  tagline: { en: string; hi: string };
  description: { en: string; hi: string };
  defaultQuestions: number;
  maxQuestions: number;
  defaultDurationMin: number;
  defaultNegative: number;
  accent: string;
  badge: { en: string; hi: string };
}

export const MOCK_TEMPLATES: MockTemplateMeta[] = [
  {
    type: 'mini',
    title: { en: 'Mini Mock Test', hi: 'मिनी मॉक टेस्ट' },
    tagline: { en: 'Quick daily exam-temperament sprint', hi: 'त्वरित दैनिक परीक्षा अभ्यास स्प्रिंट' },
    description: {
      en: 'Short balanced mix across History, Bihar Special, Polity, Geography, Science, Economy, and Reasoning.',
      hi: 'इतिहास, बिहार विशेष, राजव्यवस्था, भूगोल, विज्ञान, अर्थव्यवस्था और तर्कशक्ति का संक्षिप्त संतुलित सेट।',
    },
    defaultQuestions: 15,
    maxQuestions: 30,
    defaultDurationMin: 15,
    defaultNegative: 1 / 3,
    accent: '#0E7490',
    badge: { en: 'QUICK • 15 MIN', hi: 'त्वरित • 15 मि' },
  },
  {
    type: 'subject',
    title: { en: 'Subject-wise Mock Test', hi: 'विषय-वार मॉक टेस्ट' },
    tagline: { en: 'Focused mastery check for one subject', hi: 'एक विषय में दक्षता का गहन मूल्यांकन' },
    description: {
      en: 'Select any of the 12 BPSC subjects and simulate a timed, negatively marked test from its complete question pool.',
      hi: 'किसी भी एक विषय का चयन करें और उसके संपूर्ण प्रश्न पूल से समयबद्ध नकारात्मक अंकन सहित टेस्ट दें।',
    },
    defaultQuestions: 20,
    maxQuestions: 24,
    defaultDurationMin: 20,
    defaultNegative: 1 / 3,
    accent: '#1E3A6E',
    badge: { en: 'TARGETED', hi: 'विषय केंद्रित' },
  },
  {
    type: 'full',
    title: { en: 'Full-Length BPSC Mock Test', hi: 'पूर्ण-लंबाई बीपीएससी मॉक टेस्ट' },
    tagline: { en: 'Simulated Prelims blueprint across all 12 subjects', hi: 'सभी 12 विषयों का संपूर्ण प्रारंभिक परीक्षा मॉडल' },
    description: {
      en: 'Comprehensive multi-subject mock test following BPSC Prelims negative marking (-1/3 or -1/4) and strict countdown timer.',
      hi: 'बीपीएससी प्रारंभिक परीक्षा के नकारात्मक अंकन और सख्त टाइमर पर आधारित व्यापक बहु-विषयक मॉक टेस्ट।',
    },
    defaultQuestions: 60,
    maxQuestions: 150,
    defaultDurationMin: 55,
    defaultNegative: 1 / 3,
    accent: '#E86C1A',
    badge: { en: 'FLAGSHIP', hi: 'प्रमुख टेस्ट' },
  },
  {
    type: 'advanced',
    title: { en: 'Advanced Mock Test', hi: 'उन्नत विश्लेषणात्मक मॉक टेस्ट' },
    tagline: { en: 'Statement, Assertion-Reason & Chronology heavy', hi: 'कथन, कारण एवं कालक्रम आधारित कठिन प्रश्न' },
    description: {
      en: 'Prioritizes Advanced and Intermediate analytical questions mirroring the evolving BPSC CCE Prelims difficulty.',
      hi: 'बीपीएससी के बढ़ते स्तर के अनुरूप उन्नत एवं मध्यम विश्लेषणात्मक प्रश्नों को प्राथमिकता देता है।',
    },
    defaultQuestions: 25,
    maxQuestions: 50,
    defaultDurationMin: 30,
    defaultNegative: 1 / 3,
    accent: '#7C3AED',
    badge: { en: 'HIGH DIFFICULTY', hi: 'उच्च स्तर' },
  },
];

const seededShuffle = <T,>(items: T[], seed: number): T[] => {
  const arr = [...items];
  let s = seed;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

export const generateMockQuestionIds = (
  type: MockTestType,
  count: number,
  subjectId?: string,
  seed = Date.now()
): string[] => {
  let pool: Question[];

  if (type === 'subject' && subjectId) {
    pool = getQuestionsBySubject(subjectId);
  } else if (type === 'advanced') {
    const adv = QUESTION_BANK.filter((q) => q.difficulty === 'advanced');
    const inter = QUESTION_BANK.filter((q) => q.difficulty === 'intermediate');
    const beg = QUESTION_BANK.filter((q) => q.difficulty === 'beginner');
    return [
      ...seededShuffle(adv, seed),
      ...seededShuffle(inter, seed + 1),
      ...seededShuffle(beg, seed + 2),
    ]
      .slice(0, Math.min(count, QUESTION_BANK.length))
      .map((q) => q.id);
  } else {
    pool = QUESTION_BANK;
  }

  return seededShuffle(pool, seed)
    .slice(0, Math.min(count, pool.length))
    .map((q) => q.id);
};

/** Deterministic daily curated question set (mixed across subjects) */
export const getDailyPracticeSet = (dateKey: string, count = 20): Question[] => {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return seededShuffle(QUESTION_BANK, hash).slice(0, Math.min(count, QUESTION_BANK.length));
};

/** Deterministic 10-question Daily Challenge sprint */
export const getDailyChallengeSet = (dateKey: string): Question[] => {
  let hash = 1337;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 37 + dateKey.charCodeAt(i)) >>> 0;
  }
  const harder = QUESTION_BANK.filter((q) => q.difficulty !== 'beginner');
  return seededShuffle(harder, hash).slice(0, 10);
};
