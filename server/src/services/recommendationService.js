/**
 * Rule-based AI Recommendation Engine (zero paid API required).
 * Designed with a pluggable LLM adapter interface so Gemini/OpenAI can be
 * connected later via LLM_ENABLED=true & LLM_API_KEY without changing callers.
 */
export const generateRecommendations = ({
  attempts = [],
  mockResults = [],
  bookmarkedCodes = [],
  allSubjectSlugs = [],
}) => {
  const subjectStats = new Map();
  const topicStats = new Map();

  for (const a of attempts) {
    const s = subjectStats.get(a.subjectId) || { attempted: 0, correct: 0 };
    s.attempted += 1;
    if (a.isCorrect) s.correct += 1;
    subjectStats.set(a.subjectId, s);

    const t = topicStats.get(a.topicId) || {
      subjectId: a.subjectId,
      attempted: 0,
      correct: 0,
    };
    t.attempted += 1;
    if (a.isCorrect) t.correct += 1;
    topicStats.set(a.topicId, t);
  }

  // Factor mock test subject breakdowns gently into subject accuracy
  for (const m of mockResults) {
    for (const sb of m.subjectBreakdown || []) {
      const s = subjectStats.get(sb.subjectId) || { attempted: 0, correct: 0 };
      s.attempted += sb.attempted || 0;
      s.correct += sb.correct || 0;
      subjectStats.set(sb.subjectId, s);
    }
  }

  const weakSubjects = Array.from(subjectStats.entries())
    .map(([subjectId, st]) => ({
      subjectId,
      attempted: st.attempted,
      correct: st.correct,
      accuracy: st.attempted > 0 ? Math.round((st.correct / st.attempted) * 100) : 0,
      priority: st.attempted > 0 ? Math.max(0, 100 - Math.round((st.correct / st.attempted) * 100)) : 50,
    }))
    .filter((s) => s.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted);

  const weakTopics = Array.from(topicStats.entries())
    .map(([topicId, st]) => ({
      topicId,
      subjectId: st.subjectId,
      attempted: st.attempted,
      correct: st.correct,
      accuracy: Math.round((st.correct / st.attempted) * 100),
    }))
    .filter((t) => t.accuracy < 70)
    .sort((a, b) => a.accuracy - b.accuracy || b.attempted - a.attempted)
    .slice(0, 8);

  const untouchedSubjects = allSubjectSlugs.filter((slug) => !subjectStats.has(slug));

  const latestMap = new Map();
  for (const a of attempts) {
    if (!latestMap.has(a.questionCode || a.questionId)) {
      latestMap.set(a.questionCode || a.questionId, a.isCorrect);
    }
  }
  const incorrectCodes = Array.from(latestMap.entries())
    .filter(([, ok]) => !ok)
    .map(([code]) => code);

  const revisionCodes = Array.from(new Set([...incorrectCodes, ...bookmarkedCodes])).slice(0, 15);

  const actionPlan = [];
  if (weakSubjects.length > 0) {
    actionPlan.push(
      `Prioritize ${weakSubjects
        .slice(0, 2)
        .map((s) => `${s.subjectId} (${s.accuracy}% accuracy)`)
        .join(' and ')} in today’s practice block.`
    );
  }
  if (untouchedSubjects.length > 0) {
    actionPlan.push(
      `Explore untouched subject${untouchedSubjects.length > 1 ? 's' : ''}: ${untouchedSubjects
        .slice(0, 2)
        .join(', ')}.`
    );
  }
  if (revisionCodes.length > 0) {
    actionPlan.push(
      `Revise ${revisionCodes.length} combined incorrect/bookmarked questions using Flashcard Revision Mode.`
    );
  }

  return {
    engine: process.env.LLM_ENABLED === 'true' && process.env.LLM_API_KEY ? 'hybrid_llm_ready' : 'rule_based_v1',
    weakSubjects,
    weakTopics,
    untouchedSubjects,
    revisionQuestionCodes: revisionCodes,
    suggestedNextSubject: weakSubjects[0]?.subjectId || untouchedSubjects[0] || allSubjectSlugs[0] || 'indian-history',
    actionPlan,
    generatedAt: new Date().toISOString(),
  };
};
