import { Topic, Chapter } from '@/types';

export const topic = (
  id: string,
  en: string,
  hi: string,
  overviewEn?: string,
  overviewHi?: string
): Topic => ({
  id,
  title: { en, hi },
  overview: {
    en:
      overviewEn ??
      `Focused BPSC preparation module covering key facts, chronology, conceptual linkages, and exam-relevant dimensions of ${en}.`,
    hi:
      overviewHi ??
      `${hi} से संबंधित प्रमुख तथ्य, कालक्रम, अवधारणात्मक पहलू और बीपीएससी परीक्षा-उपयोगी बिंदुओं का केंद्रित अभ्यास मॉड्यूल।`,
  },
});

export const chapter = (id: string, en: string, hi: string, topics: Topic[]): Chapter => ({
  id,
  title: { en, hi },
  topics,
});
