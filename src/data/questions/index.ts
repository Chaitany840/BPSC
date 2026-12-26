import { Difficulty, Question } from '@/types';
import { indianHistoryQuestions } from './indianHistory';
import { biharHistoryQuestions } from './biharHistory';
import { indianGeographyQuestions } from './indianGeography';
import { biharGeographyQuestions } from './biharGeography';
import { indianPolityQuestions } from './indianPolity';
import { indianEconomyQuestions } from './indianEconomy';
import { generalScienceQuestions } from './generalScience';
import { environmentQuestions } from './environmentEcology';
import { currentAffairsQuestions } from './currentAffairs';
import { generalKnowledgeQuestions } from './generalKnowledge';
import { mathematicsQuestions } from './mathematics';
import { reasoningQuestions } from './reasoning';
import { ancientHistoryExpQuestions } from './expansion/ancientHistoryExp';
import { medievalHistoryExpQuestions } from './expansion/medievalHistoryExp';
import { modernHistoryExpQuestions } from './expansion/modernHistoryExp';
import { biharHistoryExpQuestions } from './expansion/biharHistoryExp';
import { polityEconomyExpQuestions } from './expansion/polityEconomyExp';
import { geoScienceExpQuestions } from './expansion/geoScienceExp';
import { envCaGkMathRsnExpQuestions } from './expansion/envCaGkMathRsnExp';
import { historyTopicCloserQuestions } from './expansion/historyTopicCloser';

export const QUESTION_BANK: Question[] = [
  ...indianHistoryQuestions,
  ...biharHistoryQuestions,
  ...indianGeographyQuestions,
  ...biharGeographyQuestions,
  ...indianPolityQuestions,
  ...indianEconomyQuestions,
  ...generalScienceQuestions,
  ...environmentQuestions,
  ...currentAffairsQuestions,
  ...generalKnowledgeQuestions,
  ...mathematicsQuestions,
  ...reasoningQuestions,
  ...ancientHistoryExpQuestions,
  ...medievalHistoryExpQuestions,
  ...modernHistoryExpQuestions,
  ...biharHistoryExpQuestions,
  ...polityEconomyExpQuestions,
  ...geoScienceExpQuestions,
  ...envCaGkMathRsnExpQuestions,
  ...historyTopicCloserQuestions,
];

export const getQuestionById = (id: string): Question | undefined =>
  QUESTION_BANK.find((q) => q.id === id);

export const getQuestionsBySubject = (subjectId: string): Question[] =>
  QUESTION_BANK.filter((q) => q.subjectId === subjectId);

export const getQuestionsBySection = (subjectId: string, sectionId: string): Question[] =>
  QUESTION_BANK.filter((q) => q.subjectId === subjectId && q.sectionId === sectionId);

export const getQuestionsByChapter = (
  subjectId: string,
  sectionId: string,
  chapterId: string
): Question[] =>
  QUESTION_BANK.filter(
    (q) =>
      q.subjectId === subjectId &&
      q.sectionId === sectionId &&
      q.chapterId === chapterId
  );

export const getQuestionsByTopic = (topicId: string): Question[] =>
  QUESTION_BANK.filter((q) => q.topicId === topicId);

export const filterByDifficulty = (
  questions: Question[],
  difficulty: Difficulty | 'all'
): Question[] => {
  if (difficulty === 'all') return questions;
  return questions.filter((q) => q.difficulty === difficulty);
};

export const countByDifficulty = (questions: Question[]) => ({
  all: questions.length,
  beginner: questions.filter((q) => q.difficulty === 'beginner').length,
  intermediate: questions.filter((q) => q.difficulty === 'intermediate').length,
  advanced: questions.filter((q) => q.difficulty === 'advanced').length,
});

/** Deterministic daily Question of the Day selection from static knowledge subjects */
export const getQuestionOfTheDay = (dateKey: string): Question => {
  const eligible = QUESTION_BANK.filter((q) => q.subjectId !== 'current-affairs');
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return eligible[hash % eligible.length];
};
