import { DarogaPYQPaper } from '@/types/daroga';
import { OFFICIAL_BPSSC_PORTAL } from './examPattern';

/**
 * Verified recruitment cycle metadata ONLY.
 * Strictly zero fabricated official BPSSC questions.
 */
export const DAROGA_PYQ_PAPERS: DarogaPYQPaper[] = [
  {
    id: 'bpssc-si-2025-prelims',
    examName: { en: 'BPSSC Bihar Police SI Prelims (Advt. 2025 Cycle)', hi: 'BPSSC बिहार पुलिस दरोगा प्रारंभिक परीक्षा (2025 चक्र)' },
    year: 2025,
    stage: 'prelims',
    totalQuestions: 100,
    totalMarks: 200,
    durationMinutes: 120,
    negativeMark: 0.2,
    officialPortalUrl: OFFICIAL_BPSSC_PORTAL,
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'Official exam pattern verified (+2 correct, -0.2 wrong). Verbatim scanned question PDFs are awaiting Admin verification before import.',
      hi: 'आधिकारिक परीक्षा पैटर्न सत्यापित (+2 सही, -0.2 गलत)। मूल प्रश्न-पत्र एडमिन सत्यापन के बाद जोड़े जाएँगे।',
    },
  },
  {
    id: 'bpssc-si-2023-prelims',
    examName: { en: 'BPSSC Bihar Police SI Prelims (Advt. 02/2023)', hi: 'BPSSC बिहार पुलिस दरोगा प्रारंभिक परीक्षा (विज्ञापन 02/2023)' },
    year: 2023,
    stage: 'prelims',
    totalQuestions: 100,
    totalMarks: 200,
    durationMinutes: 120,
    negativeMark: 0.2,
    officialPortalUrl: OFFICIAL_BPSSC_PORTAL,
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: '100 MCQs • 200 marks • 2 hrs. Pattern simulation uses original practice questions until verified official keys are imported.',
      hi: '100 प्रश्न • 200 अंक • 2 घंटे। सत्यापित प्रश्न आयात होने तक मूल अभ्यास प्रश्नों का उपयोग होता है।',
    },
  },
  {
    id: 'bpssc-si-2024-mains-gs',
    examName: { en: 'BPSSC Bihar Police SI Mains Paper-II (Advt. 02/2023)', hi: 'BPSSC बिहार पुलिस दरोगा मुख्य पेपर-II (विज्ञापन 02/2023)' },
    year: 2024,
    stage: 'mains_gs',
    totalQuestions: 100,
    totalMarks: 200,
    durationMinutes: 120,
    negativeMark: 0.2,
    officialPortalUrl: OFFICIAL_BPSSC_PORTAL,
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'Merit-deciding GS + Math & Reasoning paper. Practice with an equivalent +2 / -0.2 simulation below.',
      hi: 'मेरिट निर्धारक सामान्य अध्ययन व गणित-तर्कशक्ति पेपर।',
    },
  },
  {
    id: 'bpssc-si-2024-mains-hindi',
    examName: { en: 'BPSSC Bihar Police SI Mains Paper-I General Hindi (02/2023)', hi: 'BPSSC बिहार पुलिस दरोगा मुख्य पेपर-I हिंदी (02/2023)' },
    year: 2024,
    stage: 'mains_hindi',
    totalQuestions: 100,
    totalMarks: 200,
    durationMinutes: 120,
    negativeMark: 0.2,
    officialPortalUrl: OFFICIAL_BPSSC_PORTAL,
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'Qualifying Hindi paper (30% minimum). Not counted in final merit.',
      hi: 'अर्हक हिंदी पेपर (न्यूनतम 30% अंक अनिवार्य)।',
    },
  },
  {
    id: 'bpssc-si-2021-prelims',
    examName: { en: 'BPSSC Bihar Police SI Prelims (Advt. 03/2020)', hi: 'BPSSC बिहार पुलिस दरोगा प्रारंभिक परीक्षा (विज्ञापन 03/2020)' },
    year: 2021,
    stage: 'prelims',
    totalQuestions: 100,
    totalMarks: 200,
    durationMinutes: 120,
    negativeMark: 0.2,
    officialPortalUrl: OFFICIAL_BPSSC_PORTAL,
    verificationStatus: 'metadata_verified_questions_pending',
    notes: {
      en: 'Held in December 2021. Historical question import pending verified source upload.',
      hi: 'दिसंबर 2021 में आयोजित। सत्यापित स्रोत अपलोड की प्रतीक्षा है।',
    },
  },
];
