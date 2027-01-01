import { DarogaLesson } from '@/types/daroga';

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
const FR_BASE = 'INDIAN_POLITY/CONSTITUTION_RIGHTS/FUNDAMENTAL_RIGHTS_WRITS';
const BIO_BASE = 'BIOLOGY/BIO_CORE/BIO_VITAMINS_DISEASES';
const HINDI_BASE = 'GENERAL_HINDI/HINDI_VYAKARAN/HINDI_SANDHI_SAMAS';

export const DAROGA_LESSONS: DarogaLesson[] = [
  {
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
      en: '3D virtual classroom + historical reconstruction: India–Bihar–Champaran map, indigo farming & Tinkathia (3/20), Raj Kumar Shukla’s 1916 Lucknow invitation, Mahatma Gandhi’s 1917 inquiry, and the 1918 Agrarian Act.',
      hi: '3D वर्चुअल क्लासरूम व ऐतिहासिक पुनर्निर्माण: भारत–बिहार–चंपारण मानचित्र, नील खेती व तिनकठिया (3/20), राजकुमार शुक्ल का निमंत्रण, गांधीजी की जाँच समिति और 1918 कृषि अधिनियम।',
    },
    language: 'hi',
    durationLabel: '3D Class • 720p / 480p',
    status: 'awaiting_approval',
    is3D: true,
    needsAdminRender: false,
    sourceRef: 'NCERT Modern India (Class XII) • Bihar Gazettes & Historical Archives • Verified for BPSSC SI Prep',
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
      { id: 'sc-intro', label: { en: '1. 3D Classroom Intro', hi: '1. 3D क्लासरूम परिचय' }, startSec: 0, kind: 'classroom' },
      { id: 'sc-map', label: { en: '2. 3D Map: India → Bihar → Champaran', hi: '2. 3D मानचित्र: भारत → बिहार → चंपारण' }, startSec: 8, kind: 'map' },
      { id: 'sc-indigo', label: { en: '3. Indigo Village & Tinkathia (3/20)', hi: '3. नील गाँव व तिनकठिया (3/20)' }, startSec: 18, kind: 'indigo' },
      { id: 'sc-gandhi', label: { en: '4. Gandhi & Farmers Movement', hi: '4. गांधीजी एवं किसान आंदोलन' }, startSec: 28, kind: 'gandhi' },
      { id: 'sc-timeline', label: { en: '5. 1916–1918 Timeline Pillars', hi: '5. 1916–1918 समयरेखा' }, startSec: 38, kind: 'timeline' },
      { id: 'sc-recap', label: { en: '6. Exam Recap & MCQs', hi: '6. परीक्षा पुनरावृत्ति व MCQ' }, startSec: 46, kind: 'recap' },
    ],
    keyPoints: [
      { en: 'Tinkathia forced indigo cultivation on 3/20th of every bigha.', hi: 'तिनकठिया: प्रति बीघा 3/20 हिस्से पर नील की अनिवार्य खेती।' },
      { en: 'Raj Kumar Shukla invited Mahatma Gandhi at the Lucknow INC Session (Dec 1916).', hi: 'राजकुमार शुक्ल ने लखनऊ अधिवेशन (दिसंबर 1916) में गांधीजी को आमंत्रित किया।' },
      { en: 'Key associates: Dr. Rajendra Prasad, Anugrah Narayan Sinha, Brajkishore Prasad, J.B. Kripalani.', hi: 'प्रमुख सहयोगी: डॉ. राजेंद्र प्रसाद, अनुग्रह नारायण सिन्हा, ब्रजकिशोर प्रसाद, जे.बी. कृपलानी।' },
      { en: 'Champaran Agrarian Act (1918) abolished the Tinkathia system and ordered 25% illegal dues refund.', hi: 'चंपारण कृषि अधिनियम (1918) से तिनकठिया प्रथा समाप्त हुई और 25% अवैध वसूली लौटाई गई।' },
    ],
  },
  {
    id: 'dar-les-002',
    examId: 'BIHAR_DAROGA',
    subjectId: 'dar-polity',
    chapterId: 'dar-constitution-core',
    topicId: 'dar-preamble-rights',
    title: {
      en: 'Fundamental Rights (Articles 12–35) & Five Writs',
      hi: 'मौलिक अधिकार (अनुच्छेद 12–35) और पाँच रिट',
    },
    summary: {
      en: 'Easy visual breakdown of all 6 Fundamental Rights, Article 32 Constitutional Remedies, and Supreme Court / High Court writs.',
      hi: 'सभी 6 मौलिक अधिकार, अनुच्छेद 32 संवैधानिक उपचार और पाँचों रिट की सरल व्याख्या।',
    },
    language: 'hi',
    durationLabel: '720p / 480p • Notes Ready',
    status: 'awaiting_approval',
    is3D: false,
    needsAdminRender: false,
    sourceRef: 'Constitution of India (Part III) • Standard Polity Reference',
    verificationStatus: 'awaiting_admin_review',
    videoUrlHi720p: mediaUrl(`${FR_BASE}/video-hi-720p.mp4`),
    videoUrlHi480p: mediaUrl(`${FR_BASE}/video-hi-480p.mp4`),
    videoUrlEn720p: mediaUrl(`${FR_BASE}/video-en-720p.mp4`),
    videoUrlEn480p: mediaUrl(`${FR_BASE}/video-en-480p.mp4`),
    thumbnailHiUrl: mediaUrl(`${FR_BASE}/thumbnail-hi.jpg`),
    thumbnailEnUrl: mediaUrl(`${FR_BASE}/thumbnail-en.jpg`),
    subtitleVttHiUrl: mediaUrl(`${FR_BASE}/subtitles-hi.vtt`),
    subtitleVttEnUrl: mediaUrl(`${FR_BASE}/subtitles-en.vtt`),
    notesPdfHiUrl: mediaUrl(`${FR_BASE}/notes-hi.pdf`),
    notesPdfEnUrl: mediaUrl(`${FR_BASE}/notes-en.pdf`),
    revisionPdfHiUrl: mediaUrl(`${FR_BASE}/revision-hi.pdf`),
    revisionPdfEnUrl: mediaUrl(`${FR_BASE}/revision-en.pdf`),
    keyPoints: [
      { en: 'Art 17: Abolition of Untouchability • Art 21A: Right to Education (86th Amend.)', hi: 'अनुच्छेद 17: अस्पृश्यता उन्मूलन • अनुच्छेद 21A: शिक्षा का अधिकार (86वाँ संशोधन)' },
      { en: '5 Writs: Habeas Corpus, Mandamus, Prohibition, Certiorari, Quo Warranto.', hi: '5 रिट: बंदी प्रत्यक्षीकरण, परमादेश, प्रतिषेध, उत्प्रेषण, अधिकार पृच्छा।' },
      { en: 'Art 32 (SC) vs Art 226 (HC) writ jurisdiction difference.', hi: 'अनुच्छेद 32 (सुप्रीम कोर्ट) बनाम अनुच्छेद 226 (हाई कोर्ट) में अंतर।' },
    ],
  },
  {
    id: 'dar-les-003',
    examId: 'BIHAR_DAROGA',
    subjectId: 'dar-science',
    chapterId: 'dar-pcb',
    topicId: 'dar-bio-env',
    title: {
      en: 'Vitamins, Deficiency Diseases & Blood Groups',
      hi: 'विटामिन, कमी से रोग एवं रक्त समूह',
    },
    summary: {
      en: 'High-yield rapid revision table covering fat/water-soluble vitamins, chemical names, and ABO blood compatibility.',
      hi: 'वसा/जल में घुलनशील विटामिन, रासायनिक नाम और ABO रक्त समूह की त्वरित पुनरावृत्ति।',
    },
    language: 'en',
    durationLabel: '720p / 480p • Notes Ready',
    status: 'awaiting_approval',
    is3D: false,
    needsAdminRender: false,
    sourceRef: 'NCERT Science (Class IX–X) • Biology Standard Reference',
    verificationStatus: 'awaiting_admin_review',
    videoUrlHi720p: mediaUrl(`${BIO_BASE}/video-hi-720p.mp4`),
    videoUrlHi480p: mediaUrl(`${BIO_BASE}/video-hi-480p.mp4`),
    videoUrlEn720p: mediaUrl(`${BIO_BASE}/video-en-720p.mp4`),
    videoUrlEn480p: mediaUrl(`${BIO_BASE}/video-en-480p.mp4`),
    thumbnailHiUrl: mediaUrl(`${BIO_BASE}/thumbnail-hi.jpg`),
    thumbnailEnUrl: mediaUrl(`${BIO_BASE}/thumbnail-en.jpg`),
    subtitleVttHiUrl: mediaUrl(`${BIO_BASE}/subtitles-hi.vtt`),
    subtitleVttEnUrl: mediaUrl(`${BIO_BASE}/subtitles-en.vtt`),
    notesPdfHiUrl: mediaUrl(`${BIO_BASE}/notes-hi.pdf`),
    notesPdfEnUrl: mediaUrl(`${BIO_BASE}/notes-en.pdf`),
    revisionPdfHiUrl: mediaUrl(`${BIO_BASE}/revision-hi.pdf`),
    revisionPdfEnUrl: mediaUrl(`${BIO_BASE}/revision-en.pdf`),
    keyPoints: [
      { en: 'Fat-soluble: A, D, E, K • Water-soluble: B-complex, C.', hi: 'वसा में घुलनशील: A, D, E, K • जल में घुलनशील: B, C।' },
      { en: 'Universal donor: O⁻ • Universal recipient: AB⁺.', hi: 'सर्वदाता: O⁻ • सर्वग्राही: AB⁺।' },
      { en: 'Night blindness (A), Beriberi (B1), Scurvy (C), Rickets (D).', hi: 'रतौंधी (A), बेरीबेरी (B1), स्कर्वी (C), रिकेट्स (D)।' },
    ],
  },
  {
    id: 'dar-les-004',
    examId: 'BIHAR_DAROGA',
    subjectId: 'dar-hindi',
    chapterId: 'dar-hindi-grammar',
    topicId: 'dar-sandhi-samas',
    title: {
      en: 'Hindi Paper-I Masterclass: Sandhi & Samas Tricks',
      hi: 'हिंदी पेपर-I मास्टरक्लास: संधि और समास ट्रिक्स',
    },
    summary: {
      en: 'Qualify Mains Paper-I confidently with crisp recognition rules for Swar/Vyanjan/Visarg Sandhi and all 6 Samas types.',
      hi: 'स्वर, व्यंजन, विसर्ग संधि और सभी 6 समास भेदों के आसान नियम।',
    },
    language: 'hi',
    durationLabel: '720p / 480p • Notes Ready',
    status: 'awaiting_approval',
    is3D: false,
    needsAdminRender: false,
    sourceRef: 'Standard Hindi Grammar (Vyakaran) • BPSSC SI Mains Paper-I',
    verificationStatus: 'awaiting_admin_review',
    videoUrlHi720p: mediaUrl(`${HINDI_BASE}/video-hi-720p.mp4`),
    videoUrlHi480p: mediaUrl(`${HINDI_BASE}/video-hi-480p.mp4`),
    videoUrlEn720p: mediaUrl(`${HINDI_BASE}/video-en-720p.mp4`),
    videoUrlEn480p: mediaUrl(`${HINDI_BASE}/video-en-480p.mp4`),
    thumbnailHiUrl: mediaUrl(`${HINDI_BASE}/thumbnail-hi.jpg`),
    thumbnailEnUrl: mediaUrl(`${HINDI_BASE}/thumbnail-en.jpg`),
    subtitleVttHiUrl: mediaUrl(`${HINDI_BASE}/subtitles-hi.vtt`),
    subtitleVttEnUrl: mediaUrl(`${HINDI_BASE}/subtitles-en.vtt`),
    notesPdfHiUrl: mediaUrl(`${HINDI_BASE}/notes-hi.pdf`),
    notesPdfEnUrl: mediaUrl(`${HINDI_BASE}/notes-en.pdf`),
    revisionPdfHiUrl: mediaUrl(`${HINDI_BASE}/revision-hi.pdf`),
    revisionPdfEnUrl: mediaUrl(`${HINDI_BASE}/revision-en.pdf`),
    keyPoints: [
      { en: 'Paper-I requires 30% qualifying marks (60/200) — aim for 60%+ questions right.', hi: 'पेपर-I में न्यूनतम 30% (60/200) अंक अनिवार्य हैं।' },
      { en: 'Samas types: Avyayibhav, Tatpurush, Karmadharaya, Dvigu, Dvandva, Bahuvrihi.', hi: 'समास के 6 भेद: अव्ययीभाव, तत्पुरुष, कर्मधारय, द्विगु, द्वंद्व, बहुव्रीहि।' },
    ],
  },
];
