import { Chapter, Section, Subject, Topic } from '@/types';
import { indianHistorySubject } from './indianHistory';
import {
  biharHistorySubject,
  indianGeographySubject,
  biharGeographySubject,
} from './biharAndGeo';
import {
  indianPolitySubject,
  indianEconomySubject,
  generalScienceSubject,
  environmentSubject,
} from './polityEconomyScience';
import {
  currentAffairsSubject,
  generalKnowledgeSubject,
  mathematicsSubject,
  reasoningSubject,
} from './caGkQuantReasoning';

export const SUBJECTS: Subject[] = [
  indianHistorySubject,
  biharHistorySubject,
  indianGeographySubject,
  biharGeographySubject,
  indianPolitySubject,
  indianEconomySubject,
  generalScienceSubject,
  environmentSubject,
  currentAffairsSubject,
  generalKnowledgeSubject,
  mathematicsSubject,
  reasoningSubject,
];

export const getSubjectById = (subjectId: string): Subject | undefined =>
  SUBJECTS.find((s) => s.id === subjectId);

export const getSectionById = (subject: Subject, sectionId: string): Section | undefined =>
  subject.sections.find((sec) => sec.id === sectionId);

export const getChapterById = (
  subject: Subject,
  sectionId: string,
  chapterId: string
): Chapter | undefined =>
  getSectionById(subject, sectionId)?.chapters.find((c) => c.id === chapterId);

export const getTopicById = (
  subject: Subject,
  sectionId: string,
  chapterId: string,
  topicId: string
): Topic | undefined =>
  getChapterById(subject, sectionId, chapterId)?.topics.find((t) => t.id === topicId);

export interface FlatTopicRef {
  subject: Subject;
  section: Section;
  chapter: Chapter;
  topic: Topic;
}

export const getTopicPath = (topicId: string): FlatTopicRef | undefined => {
  for (const subject of SUBJECTS) {
    for (const section of subject.sections) {
      for (const chapter of section.chapters) {
        const topic = chapter.topics.find((t) => t.id === topicId);
        if (topic) {
          return { subject, section, chapter, topic };
        }
      }
    }
  }
  return undefined;
};

export const countSubjectStructure = (subject: Subject) => {
  let chapters = 0;
  let topics = 0;
  for (const section of subject.sections) {
    chapters += section.chapters.length;
    for (const chapter of section.chapters) {
      topics += chapter.topics.length;
    }
  }
  return { sections: subject.sections.length, chapters, topics };
};
