import { AttemptRecord, MockTestResult, Question } from '@/types';
import { SUBJECTS, getTopicPath } from '@/data/syllabus';
import { QUESTION_BANK, getQuestionsBySubject } from '@/data/questions';

export interface SubjectRecommendation {
  subjectId: string;
  attempted: number;
  correct: number;
  accuracy: number;
  urgencyScore: number; // Higher = needs more attention
  reason: { en: string; hi: string };
}

export interface TopicRecommendation {
  topicId: string;
  subjectId: string;
  sectionId: string;
  chapterId: string;
  attempted: number;
  correct: number;
  accuracy: number;
}

export interface RecommendationReport {
  engine: 'rule_based_v1' | 'hybrid_llm_ready';
  weakSubjects: SubjectRecommendation[];
  strongSubjects: SubjectRecommendation[];
  weakTopics: TopicRecommendation[];
  untouchedSubjects: string[];
  recommendedRevisionIds: string[];
  recommendedQuestionIds: string[];
  suggestedNextTopic: TopicRecommendation | null;
  actionPlan: { en: string; hi: string }[];
  generatedAt: string;
}

/**
 * Pure rule-based AI recommendation engine (no paid AI API required).
 * Structured cleanly so an LLM enhancer (Gemini / OpenAI) can be plugged in later
 * via VITE_LLM_ENABLED=true without changing any consumer component.
 */
export const computeRecommendations = ({
  attempts,
  mockResults,
  bookmarkedIds,
}: {
  attempts: AttemptRecord[];
  mockResults: MockTestResult[];
  bookmarkedIds: string[];
}): RecommendationReport => {
  const subMap = new Map<string, { attempted: number; correct: number }>();
  const topMap = new Map<
    string,
    { subjectId: string; sectionId: string; chapterId: string; attempted: number; correct: number }
  >();

  for (const a of attempts) {
    const s = subMap.get(a.subjectId) ?? { attempted: 0, correct: 0 };
    s.attempted += 1;
    if (a.isCorrect) s.correct += 1;
    subMap.set(a.subjectId, s);

    const t = topMap.get(a.topicId) ?? {
      subjectId: a.subjectId,
      sectionId: a.sectionId,
      chapterId: a.chapterId,
      attempted: 0,
      correct: 0,
    };
    t.attempted += 1;
    if (a.isCorrect) t.correct += 1;
    topMap.set(a.topicId, t);
  }

  for (const mr of mockResults) {
    for (const sb of mr.subjectBreakdown) {
      const s = subMap.get(sb.subjectId) ?? { attempted: 0, correct: 0 };
      s.attempted += sb.attempted;
      s.correct += sb.correct;
      subMap.set(sb.subjectId, s);
    }
  }

  const evaluatedSubjects: SubjectRecommendation[] = Array.from(subMap.entries()).map(
    ([subjectId, st]) => {
      const accuracy = st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0;
      const urgencyScore = Math.max(0, 100 - accuracy) + Math.min(20, st.attempted);
      return {
        subjectId,
        attempted: st.attempted,
        correct: st.correct,
        accuracy,
        urgencyScore,
        reason:
          accuracy < 50
            ? {
                en: `Critical gap (${accuracy}% accuracy across ${st.attempted} attempts). Focus on core concepts & Beginner/Intermediate sets first.`,
                hi: `गंभीर कमजोरी (${st.attempted} प्रयासों में ${accuracy}% सटीकता)। पहले बुनियादी अवधारणाओं का अभ्यास करें।`,
              }
            : accuracy < 70
            ? {
                en: `Moderate gap (${accuracy}% accuracy). Targeted chapter practice will lift this above 75%.`,
                hi: `मध्यम सुधार क्षेत्र (${accuracy}% सटीकता)। लक्षित अध्याय अभ्यास से यह 75%+ पहुँच सकता है।`,
              }
            : {
                en: `Strong command (${accuracy}% accuracy). Maintain with weekly revision and Advanced mocks.`,
                hi: `मजबूत पकड़ (${accuracy}% सटीकता)। साप्ताहिक रिवीजन व उन्नत मॉक से इसे बनाए रखें।`,
              },
      };
    }
  );

  const weakSubjects = evaluatedSubjects
    .filter((s) => s.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);

  const strongSubjects = evaluatedSubjects
    .filter((s) => s.accuracy >= 70)
    .sort((a, b) => b.accuracy - a.accuracy);

  const weakTopics: TopicRecommendation[] = Array.from(topMap.entries())
    .map(([topicId, st]) => ({
      topicId,
      subjectId: st.subjectId,
      sectionId: st.sectionId,
      chapterId: st.chapterId,
      attempted: st.attempted,
      correct: st.correct,
      accuracy: Math.round((st.correct / st.attempted) * 100),
    }))
    .filter((t) => t.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
    .slice(0, 8);

  const untouchedSubjects = SUBJECTS.filter((s) => !subMap.has(s.id)).map((s) => s.id);

  // Incorrect questions (latest attempt wrong)
  const latestMap = new Map<string, boolean>();
  for (const a of attempts) {
    if (!latestMap.has(a.questionId)) {
      latestMap.set(a.questionId, a.isCorrect);
    }
  }
  const incorrectIds = Array.from(latestMap.entries())
    .filter(([, ok]) => !ok)
    .map(([qid]) => qid);

  const recommendedRevisionIds = Array.from(new Set([...incorrectIds, ...bookmarkedIds])).slice(
    0,
    15
  );

  // Curate a targeted 15-question recommended practice set from weak + untouched subjects
  const pickedIds = new Set<string>();
  const addFrom = (qs: Question[], max: number) => {
    let added = 0;
    for (const q of qs) {
      if (added >= max || pickedIds.size >= 15) break;
      if (!pickedIds.has(q.id)) {
        pickedIds.add(q.id);
        added++;
      }
    }
  };

  for (const ws of weakSubjects.slice(0, 3)) {
    addFrom(getQuestionsBySubject(ws.subjectId), 4);
  }
  for (const us of untouchedSubjects.slice(0, 2)) {
    addFrom(getQuestionsBySubject(us), 3);
  }
  if (pickedIds.size < 10) {
    addFrom(QUESTION_BANK, 10 - pickedIds.size);
  }

  const suggestedNextTopic: TopicRecommendation | null = weakTopics[0] ?? null;

  const actionPlan: { en: string; hi: string }[] = [];
  if (weakSubjects.length > 0) {
    const topTwoEn = weakSubjects
      .slice(0, 2)
      .map((s) => `${SUBJECTS.find((x) => x.id === s.subjectId)?.shortTitle.en ?? s.subjectId} (${s.accuracy}%)`)
      .join(' & ');
    const topTwoHi = weakSubjects
      .slice(0, 2)
      .map((s) => `${SUBJECTS.find((x) => x.id === s.subjectId)?.shortTitle.hi ?? s.subjectId} (${s.accuracy}%)`)
      .join(' और ');
    actionPlan.push({
      en: `Focus your next study block on ${topTwoEn} to maximize Prelims score gain.`,
      hi: `प्रारंभिक परीक्षा में सर्वाधिक अंक सुधार हेतु अगला सत्र ${topTwoHi} पर केंद्रित करें।`,
    });
  }
  if (suggestedNextTopic) {
    const ref = getTopicPath(suggestedNextTopic.topicId);
    if (ref) {
      actionPlan.push({
        en: `Re-practice "${ref.topic.title.en}" (${suggestedNextTopic.accuracy}% accuracy) with Instant Explanations turned on.`,
        hi: `तुरंत व्याख्या मोड में "${ref.topic.title.hi}" (${suggestedNextTopic.accuracy}% सटीकता) का पुनः अभ्यास करें।`,
      });
    }
  }
  if (untouchedSubjects.length > 0) {
    const firstUntouched = SUBJECTS.find((s) => s.id === untouchedSubjects[0]);
    actionPlan.push({
      en: `Start exploring ${firstUntouched?.title.en ?? untouchedSubjects[0]} to close syllabus coverage gaps.`,
      hi: `पाठ्यक्रम कवरेज पूरा करने के लिए ${firstUntouched?.title.hi ?? untouchedSubjects[0]} की शुरुआत करें।`,
    });
  }
  if (recommendedRevisionIds.length > 0) {
    actionPlan.push({
      en: `Complete a ${recommendedRevisionIds.length}-question Revision Session combining your incorrect and bookmarked items.`,
      hi: `अपने गलत एवं बुकमार्क प्रश्नों को मिलाकर ${recommendedRevisionIds.length} प्रश्नों का रिवीजन सत्र पूरा करें।`,
    });
  }

  return {
    engine:
      import.meta.env.VITE_LLM_ENABLED === 'true' ? 'hybrid_llm_ready' : 'rule_based_v1',
    weakSubjects,
    strongSubjects,
    weakTopics,
    untouchedSubjects,
    recommendedRevisionIds,
    recommendedQuestionIds: Array.from(pickedIds),
    suggestedNextTopic,
    actionPlan,
    generatedAt: new Date().toISOString(),
  };
};
