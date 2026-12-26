import { PYQPaperRecord } from '@/types';

/**
 * Official metadata verified from published BPSC exam records.
 * IMPORTANT HONESTY POLICY:
 * Full verbatim question papers from bpsc.bihar.gov.in are NOT embedded locally yet.
 * We never fabricate questions and label them as official BPSC PYQs.
 * Instead, each paper clearly shows its verification status and allows aspirants to
 * launch a pattern-aligned practice simulation (same negative marking & subject mix)
 * using explicitly labelled Original Practice / Model Questions.
 */
export const BPSC_PYQ_PAPERS: PYQPaperRecord[] = [
  {
    id: 'bpsc-71-prelims',
    examName: {
      en: '71st BPSC Integrated CCE Prelims',
      hi: '71वीं बीपीएससी संयुक्त प्रारंभिक परीक्षा',
    },
    year: 2025,
    examDate: '13 September 2025',
    totalQuestionsOfficial: 150,
    effectiveEvaluated: 145,
    durationMinutes: 120,
    negativeMarkingLabel: { en: '-1/3 mark per wrong answer', hi: '-1/3 अंक प्रति गलत उत्तर' },
    negativeMarkValue: 1 / 3,
    officialPortalUrl: 'https://bpsc.bihar.gov.in',
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'Official 150-question GS paper (5 questions officially dropped in final key; evaluated out of 145). Verbatim official PDF question import is scheduled for Phase 3 Admin CSV/PDF uploader.',
      hi: 'आधिकारिक 150 प्रश्नों का सामान्य अध्ययन पत्र (अंतिम उत्तर कुंजी में 5 प्रश्न निरस्त; 145 में से मूल्यांकन)। आधिकारिक प्रश्नों का सत्यापित आयात फेज़ 3 एडमिन पैनल के लिए निर्धारित है।',
    },
    blueprint: [
      { subjectId: 'indian-history', count: 8 },
      { subjectId: 'bihar-history', count: 6 },
      { subjectId: 'indian-geography', count: 5 },
      { subjectId: 'bihar-geography', count: 4 },
      { subjectId: 'indian-polity', count: 5 },
      { subjectId: 'indian-economy', count: 5 },
      { subjectId: 'general-science', count: 7 },
      { subjectId: 'environment-ecology', count: 3 },
      { subjectId: 'current-affairs', count: 6 },
      { subjectId: 'mathematics', count: 3 },
      { subjectId: 'reasoning', count: 3 },
    ],
  },
  {
    id: 'bpsc-70-prelims',
    examName: {
      en: '70th BPSC Integrated CCE Prelims',
      hi: '70वीं बीपीएससी संयुक्त प्रारंभिक परीक्षा',
    },
    year: 2024,
    examDate: '13 December 2024 (Re-exam: 4 Jan 2025)',
    totalQuestionsOfficial: 150,
    durationMinutes: 120,
    negativeMarkingLabel: { en: '-1/3 mark per wrong answer', hi: '-1/3 अंक प्रति गलत उत्तर' },
    negativeMarkValue: 1 / 3,
    officialPortalUrl: 'https://bpsc.bihar.gov.in',
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'Official GS Prelims held on 13 Dec 2024 with localized re-examination on 4 Jan 2025 (Sets E–H final keys published by BPSC). Use the pattern simulator below to practise with original BPSC-level MCQs.',
      hi: '13 दिसंबर 2024 को आयोजित (4 जनवरी 2025 को पुनर्परीक्षा)। नीचे दिए गए पैटर्न सिमुलेटर से मूल अभ्यास प्रश्नों के साथ सटीक नकारात्मक अंकन में अभ्यास करें।',
    },
    blueprint: [
      { subjectId: 'indian-history', count: 7 },
      { subjectId: 'bihar-history', count: 6 },
      { subjectId: 'indian-geography', count: 4 },
      { subjectId: 'bihar-geography', count: 4 },
      { subjectId: 'indian-polity', count: 4 },
      { subjectId: 'indian-economy', count: 4 },
      { subjectId: 'general-science', count: 7 },
      { subjectId: 'current-affairs', count: 6 },
      { subjectId: 'general-knowledge', count: 3 },
      { subjectId: 'mathematics', count: 3 },
      { subjectId: 'reasoning', count: 2 },
    ],
  },
  {
    id: 'bpsc-69-prelims',
    examName: {
      en: '69th BPSC Integrated CCE Prelims',
      hi: '69वीं बीपीएससी संयुक्त प्रारंभिक परीक्षा',
    },
    year: 2023,
    examDate: '30 September 2023',
    totalQuestionsOfficial: 150,
    durationMinutes: 120,
    negativeMarkingLabel: { en: '-1/3 mark per wrong answer', hi: '-1/3 अंक प्रति गलत उत्तर' },
    negativeMarkValue: 1 / 3,
    officialPortalUrl: 'https://bpsc.bihar.gov.in',
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'First integrated Prelims introducing the stricter -1/3 negative marking system (Series A–D final answer keys released by BPSC). Practise below with analytical and statement-based questions.',
      hi: 'सख्त -1/3 नकारात्मक अंकन लागू करने वाली प्रथम एकीकृत प्रारंभिक परीक्षा (सीरीज़ A–D आधिकारिक कुंजी जारी)। नीचे विश्लेषणात्मक प्रश्नों से पैटर्न अभ्यास करें।',
    },
    blueprint: [
      { subjectId: 'indian-history', count: 7 },
      { subjectId: 'bihar-history', count: 5 },
      { subjectId: 'indian-geography', count: 4 },
      { subjectId: 'bihar-geography', count: 4 },
      { subjectId: 'indian-polity', count: 4 },
      { subjectId: 'indian-economy', count: 4 },
      { subjectId: 'general-science', count: 6 },
      { subjectId: 'environment-ecology', count: 3 },
      { subjectId: 'current-affairs', count: 5 },
      { subjectId: 'mathematics', count: 2 },
      { subjectId: 'reasoning', count: 3 },
    ],
  },
  {
    id: 'bpsc-68-prelims',
    examName: {
      en: '68th BPSC CCE Prelims',
      hi: '68वीं बीपीएससी संयुक्त प्रारंभिक परीक्षा',
    },
    year: 2023,
    examDate: '12 February 2023',
    totalQuestionsOfficial: 150,
    durationMinutes: 120,
    negativeMarkingLabel: { en: '-1/4 mark per wrong answer', hi: '-1/4 अंक प्रति गलत उत्तर' },
    negativeMarkValue: 0.25,
    officialPortalUrl: 'https://bpsc.bihar.gov.in',
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'Landmark exam cycle that introduced negative marking (-0.25) for the first time in BPSC Prelims history.',
      hi: 'बीपीएससी प्रारंभिक परीक्षा के इतिहास में पहली बार नकारात्मक अंकन (-0.25) प्रारंभ करने वाली परीक्षा।',
    },
    blueprint: [
      { subjectId: 'indian-history', count: 6 },
      { subjectId: 'bihar-history', count: 5 },
      { subjectId: 'indian-geography', count: 4 },
      { subjectId: 'bihar-geography', count: 3 },
      { subjectId: 'indian-polity', count: 4 },
      { subjectId: 'indian-economy', count: 3 },
      { subjectId: 'general-science', count: 6 },
      { subjectId: 'current-affairs', count: 5 },
      { subjectId: 'general-knowledge', count: 3 },
      { subjectId: 'mathematics', count: 3 },
      { subjectId: 'reasoning', count: 3 },
    ],
  },
];
