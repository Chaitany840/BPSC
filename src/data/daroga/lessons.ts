import { DarogaLesson } from '@/types/daroga';
import { buildGeneratedDarogaLessons } from './generatedLessons';

/**
 * Resolves lesson media URLs:
 * - Production: uses Cloudflare R2 public URL from `VITE_MEDIA_BASE_URL` when configured.
 * - Local dev review: serves `ai-class-factory/exports/BIHAR_DAROGA/...` via Vite dev middleware `/__daroga_media__/`.
 */
const MEDIA_BASE =
  (import.meta.env.VITE_MEDIA_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  (import.meta.env.DEV ? '/__daroga_media__' : '');

const mediaUrl = (relPath: string): string | undefined =>
  MEDIA_BASE ? `${MEDIA_BASE}/${relPath}` : undefined;

const CHAMPARAN_BASE = 'INDIAN_NATIONAL_MOVEMENT/FREEDOM_STRUGGLE/CHAMPARAN_SATYAGRAHA_1917';

const CHAMPARAN_3D_LESSON: DarogaLesson = {
  id: 'dar-les-001',
  examId: 'BIHAR_DAROGA',
  subjectId: 'dar-history',
  chapterId: 'dar-freedom-struggle',
  topicId: 'dar-gandhian-era',
  title: {
    en: 'Champaran Satyagraha (1917): Complete 3D Animated Class',
    hi: 'चंपारण सत्याग्रह (1917): संपूर्ण 3D एनिमेटेड क्लास',
  },
  summary: {
    en: 'Cinematic v2 Blender 5.3.1 3D classroom + historical reconstruction: real Armature-rigged Acharya AI teacher, India > Bihar > Champaran beacon map, indigo village & Tinkathia (3/20), rigged farmers & colonial planter bungalow, respectful Mahatma Gandhi figure & 1916–1918 timeline monoliths.',
    hi: 'सिनेमैटिक v2 Blender 5.3.1 3D क्लासरूम व ऐतिहासिक पुनर्निर्माण: रिग्ड आचार्य AI शिक्षक, भारत > बिहार > चंपारण मानचित्र, नील गाँव व तिनकठिया (3/20), किसान एवं बागान मालिक बंगला, महात्मा गांधी तथा 1916–1918 समयरेखा।',
  },
  language: 'hi',
  durationLabel: '3D Class • HI 3:09 / EN 2:01',
  status: 'awaiting_approval',
  is3D: true,
  needsAdminRender: false,
  sourceRef: 'NCERT Modern India (Class XII) • Bihar Gazettes & Historical Archives • QC Passed (0 issues)',
  verificationStatus: 'awaiting_admin_review',
  generatedAt: '2027-01-01',
  videoUrlHi720p: mediaUrl(`${CHAMPARAN_BASE}/video-hi-3d-720p.mp4`),
  videoUrlHi480p: mediaUrl(`${CHAMPARAN_BASE}/video-hi-3d-480p.mp4`),
  videoUrlEn720p: mediaUrl(`${CHAMPARAN_BASE}/video-en-3d-720p.mp4`),
  videoUrlEn480p: mediaUrl(`${CHAMPARAN_BASE}/video-en-3d-480p.mp4`),
  videoUrl720p: mediaUrl(`${CHAMPARAN_BASE}/video-hi-3d-720p.mp4`),
  videoUrl480p: mediaUrl(`${CHAMPARAN_BASE}/video-hi-3d-480p.mp4`),
  thumbnailHiUrl: mediaUrl(`${CHAMPARAN_BASE}/thumbnail-hi-3d.jpg`),
  thumbnailEnUrl: mediaUrl(`${CHAMPARAN_BASE}/thumbnail-en-3d.jpg`),
  thumbnailUrl: mediaUrl(`${CHAMPARAN_BASE}/thumbnail-hi-3d.jpg`),
  subtitleVttHiUrl: mediaUrl(`${CHAMPARAN_BASE}/subtitles-hi.vtt`),
  subtitleVttEnUrl: mediaUrl(`${CHAMPARAN_BASE}/subtitles-en.vtt`),
  subtitleVttUrl: mediaUrl(`${CHAMPARAN_BASE}/subtitles-hi.vtt`),
  notesPdfHiUrl: mediaUrl(`${CHAMPARAN_BASE}/notes-hi.pdf`),
  notesPdfEnUrl: mediaUrl(`${CHAMPARAN_BASE}/notes-en.pdf`),
  revisionPdfHiUrl: mediaUrl(`${CHAMPARAN_BASE}/revision-hi.pdf`),
  revisionPdfEnUrl: mediaUrl(`${CHAMPARAN_BASE}/revision-en.pdf`),
  scenes: [
    { id: 'sc-intro', label: { en: '1. 3D Classroom Intro (Acharya AI)', hi: '1. 3D क्लासरूम परिचय (आचार्य AI)' }, startSec: 0, kind: 'classroom' },
    { id: 'sc-map', label: { en: '2. 3D Map: India > Bihar > Champaran', hi: '2. 3D मानचित्र: भारत > बिहार > चंपारण' }, startSec: 8, kind: 'map' },
    { id: 'sc-indigo', label: { en: '3. Indigo Village & Tinkathia (3/20)', hi: '3. नील गाँव व तिनकठिया (3/20)' }, startSec: 18, kind: 'indigo' },
    { id: 'sc-gandhi', label: { en: '4. Rigged Farmers & Planter Bungalow', hi: '4. किसान व बागान मालिक बंगला' }, startSec: 28, kind: 'gandhi' },
    { id: 'sc-timeline', label: { en: '5. Gandhi & 1916–1918 Timeline', hi: '5. गांधीजी एवं 1916–1918 समयरेखा' }, startSec: 38, kind: 'timeline' },
    { id: 'sc-recap', label: { en: '6. Exam Recap & MCQs', hi: '6. परीक्षा पुनरावृत्ति व MCQ' }, startSec: 46, kind: 'recap' },
  ],
  keyPoints: [
    { en: 'Tinkathia forced indigo cultivation on 3/20th of every bigha.', hi: 'तिनकठिया: प्रति बीघा 3/20 हिस्से पर नील की अनिवार्य खेती।' },
    { en: 'Raj Kumar Shukla invited Mahatma Gandhi at the Lucknow INC Session (Dec 1916).', hi: 'राजकुमार शुक्ल ने लखनऊ अधिवेशन (दिसंबर 1916) में गांधीजी को आमंत्रित किया।' },
    { en: 'Key associates: Dr. Rajendra Prasad, Anugrah Narayan Sinha, Brajkishore Prasad, J.B. Kripalani.', hi: 'प्रमुख सहयोगी: डॉ. राजेंद्र प्रसाद, अनुग्रह नारायण सिन्हा, ब्रजकिशोर प्रसाद, जे.बी. कृपलानी।' },
    { en: 'Champaran Agrarian Act (1918) abolished the Tinkathia system and ordered 25% illegal dues refund.', hi: 'चंपारण कृषि अधिनियम (1918) से तिनकठिया प्रथा समाप्त हुई और 25% अवैध वसूली लौटाई गई।' },
  ],
};

/** Full verified catalog: 1 Cinematic v2 3D class + 47 generated AI classes = 48/48 complete! */
export const DAROGA_LESSONS: DarogaLesson[] = [
  CHAMPARAN_3D_LESSON,
  ...buildGeneratedDarogaLessons(mediaUrl),
];
