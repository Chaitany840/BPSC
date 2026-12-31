import { BilingualText } from '@/types';

export interface ExamStageInfo {
  id: string;
  title: BilingualText;
  mode: BilingualText;
  questions: number;
  totalMarks: number;
  marksPerCorrect: number;
  negativeMark: number;
  durationMinutes: number;
  qualifyingRule: BilingualText;
  countsInMerit: boolean;
}

export const DAROGA_EXAM_STAGES: ExamStageInfo[] = [
  {
    id: 'prelims',
    title: { en: 'Preliminary Exam (Screening)', hi: 'प्रारंभिक परीक्षा (स्क्रीनिंग)' },
    mode: { en: 'Offline OMR • Objective MCQs', hi: 'ऑफ़लाइन OMR • वस्तुनिष्ठ प्रश्न' },
    questions: 100,
    totalMarks: 200,
    marksPerCorrect: 2,
    negativeMark: 0.2,
    durationMinutes: 120,
    qualifyingRule: {
      en: 'Minimum 30% required; ~20× vacancies shortlisted for Mains.',
      hi: 'न्यूनतम 30% अंक आवश्यक; रिक्तियों का लगभग 20 गुना मुख्य परीक्षा हेतु चयनित।',
    },
    countsInMerit: false,
  },
  {
    id: 'mains_hindi',
    title: { en: 'Mains Paper-I: General Hindi', hi: 'मुख्य परीक्षा पेपर-I: सामान्य हिंदी' },
    mode: { en: 'Offline OMR • Qualifying', hi: 'ऑफ़लाइन OMR • अर्हक (क्वालिफाइंग)' },
    questions: 100,
    totalMarks: 200,
    marksPerCorrect: 2,
    negativeMark: 0.2,
    durationMinutes: 120,
    qualifyingRule: {
      en: 'Minimum 30% qualifying marks mandatory; NOT added to final merit.',
      hi: 'न्यूनतम 30% अर्हक अंक अनिवार्य; अंतिम मेरिट सूची में नहीं जोड़े जाते।',
    },
    countsInMerit: false,
  },
  {
    id: 'mains_gs',
    title: { en: 'Mains Paper-II: GS, Math & Reasoning', hi: 'मुख्य परीक्षा पेपर-II: सामान्य अध्ययन एवं तर्कशक्ति' },
    mode: { en: 'Offline OMR • Merit-Deciding Paper', hi: 'ऑफ़लाइन OMR • मेरिट निर्धारक पेपर' },
    questions: 100,
    totalMarks: 200,
    marksPerCorrect: 2,
    negativeMark: 0.2,
    durationMinutes: 120,
    qualifyingRule: {
      en: 'Final merit list is prepared solely on Mains Paper-II marks (after passing Hindi & PET/PST).',
      hi: 'अंतिम मेरिट सूची केवल मुख्य परीक्षा पेपर-II के अंकों पर आधारित होती है (हिंदी व PET/PST उत्तीर्ण होने पर)।',
    },
    countsInMerit: true,
  },
];

export const DAROGA_PST_STANDARDS = [
  {
    category: { en: 'General / BC Male', hi: 'सामान्य / पिछड़ा वर्ग (BC) पुरुष' },
    height: '165 cm',
    chest: '81 cm – 86 cm (min 5 cm expansion)',
    weight: '—',
  },
  {
    category: { en: 'EBC Male', hi: 'अत्यंत पिछड़ा वर्ग (EBC) पुरुष' },
    height: '160 cm',
    chest: '81 cm – 86 cm (min 5 cm expansion)',
    weight: '—',
  },
  {
    category: { en: 'SC / ST Male', hi: 'अनुसूचित जाति / जनजाति पुरुष' },
    height: '160 cm',
    chest: '79 cm – 84 cm (min 5 cm expansion)',
    weight: '—',
  },
  {
    category: { en: 'All Female Candidates', hi: 'सभी वर्ग की महिला अभ्यर्थी' },
    height: '155 cm',
    chest: 'N/A',
    weight: '48 kg minimum (general rule)',
  },
];

export const DAROGA_PET_STANDARDS = {
  male: {
    runDistanceKm: 1.6,
    runMaxSec: 390, // 6m 30s
    runLabel: { en: '1.6 km in 6 min 30 sec', hi: '1.6 किमी — 6 मिनट 30 सेकंड' },
    highJumpFt: 4,
    longJumpFt: 12,
    shotPutLabel: { en: '16 lb shot put → min 16 ft', hi: '16 पौंड गोला फेंक → न्यूनतम 16 फीट' },
    shotPutFt: 16,
  },
  female: {
    runDistanceKm: 1.0,
    runMaxSec: 360, // 6m 00s
    runLabel: { en: '1 km in 6 min 00 sec', hi: '1 किमी — 6 मिनट 00 सेकंड' },
    highJumpFt: 3,
    longJumpFt: 9,
    shotPutLabel: { en: '12 lb shot put → min 10 ft', hi: '12 पौंड गोला फेंक → न्यूनतम 10 फीट' },
    shotPutFt: 10,
  },
};

export const OPTIONAL_TRAINING_PLAN = [
  {
    week: { en: 'Weeks 1–2: Base Endurance', hi: 'सप्ताह 1–2: आधारभूत सहनशक्ति' },
    detail: {
      en: 'Easy jog 20–25 min 4 days/week + dynamic stretching, core planks, and walking recovery.',
      hi: 'सप्ताह में 4 दिन 20–25 मिनट धीमी दौड़ + स्ट्रेचिंग, प्लैंक और रिकवरी वॉक।',
    },
  },
  {
    week: { en: 'Weeks 3–5: Tempo & Strides', hi: 'सप्ताह 3–5: गति और स्ट्राइड्स' },
    detail: {
      en: 'Add 4×400m timed intervals + progressive long jump approach drills and basic medicine-ball/shot drills.',
      hi: '4×400 मीटर समयबद्ध दौड़ + लंबी कूद का अभ्यास और गोला फेंक तकनीक।',
    },
  },
  {
    week: { en: 'Weeks 6–8: Mock PET Trials', hi: 'सप्ताह 6–8: मॉक PET ट्रायल' },
    detail: {
      en: 'One full simulated PET trial weekly (timed run + high jump + long jump + shot put) with adequate rest.',
      hi: 'सप्ताह में एक बार पूरा सिम्युलेटेड PET ट्रायल (दौड़ + ऊँची/लंबी कूद + गोला फेंक) और पर्याप्त विश्राम।',
    },
  },
];

export const OFFICIAL_BPSSC_PORTAL = 'https://bpssc.bihar.gov.in';
