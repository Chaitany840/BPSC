import { DarogaQuestion } from '@/types/daroga';
import { DAROGA_QUESTIONS_PART1 } from './questions';
import { DAROGA_QUESTIONS_PART2 } from './questionsPart2';

export const DAROGA_QUESTION_BANK: DarogaQuestion[] = [
  ...DAROGA_QUESTIONS_PART1,
  ...DAROGA_QUESTIONS_PART2,
];

export const getDarogaQuestionsBySubject = (subjectId: string) =>
  DAROGA_QUESTION_BANK.filter((q) => q.subjectId === subjectId);

export const getDarogaQuestionsByStage = (stage: 'prelims' | 'mains_hindi' | 'mains_gs') => {
  if (stage === 'mains_hindi') {
    return DAROGA_QUESTION_BANK.filter((q) => q.stage === 'mains_hindi');
  }
  if (stage === 'prelims') {
    return DAROGA_QUESTION_BANK.filter((q) => q.stage === 'prelims' || q.stage === 'both');
  }
  return DAROGA_QUESTION_BANK.filter((q) => q.stage === 'mains_gs' || q.stage === 'both');
};
