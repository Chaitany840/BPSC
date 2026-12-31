import { DarogaLesson } from '@/types/daroga';

/**
 * Structured AI Classroom lesson catalog.
 * Honest policy: lessons without rendered & admin-approved Cloudflare R2 MP4s
 * show status 'pending' / 'awaiting_approval' with full study summary & pipeline trigger command —
 * never fake broken video URLs.
 */
export const DAROGA_LESSONS: DarogaLesson[] = [
  {
    id: 'dar-les-001',
    examId: 'BIHAR_DAROGA',
    subjectId: 'dar-history',
    chapterId: 'dar-freedom-struggle',
    topicId: 'dar-gandhian-era',
    title: {
      en: 'Champaran Satyagraha (1917): Complete Visual Class',
      hi: 'चंपारण सत्याग्रह (1917): संपूर्ण विज़ुअल क्लास',
    },
    summary: {
      en: 'Tinkathia system, Raj Kumar Shukla’s invitation at Lucknow (1916), Gandhi’s inquiry committee, and key Daroga/BPSC exam takeaways.',
      hi: 'तिनकठिया प्रणाली, राजकुमार शुक्ल का निमंत्रण, गांधीजी की जाँच समिति और परीक्षा हेतु प्रमुख बिंदु।',
    },
    language: 'hi',
    durationLabel: '12 min • 720p',
    status: 'pending',
    needsAdminRender: true,
    keyPoints: [
      { en: 'Tinkathia forced indigo cultivation on 3/20th of a bigha.', hi: 'तिनकठिया: प्रति बीघा 3/20 हिस्से पर नील की अनिवार्य खेती।' },
      { en: 'Bihar leaders: Dr. Rajendra Prasad, Anugrah Narayan Sinha, Brajkishore Prasad.', hi: 'प्रमुख सहयोगी: डॉ. राजेंद्र प्रसाद, अनुग्रह नारायण सिन्हा, ब्रजकिशोर प्रसाद।' },
      { en: 'Champaran Agrarian Act (1918) abolished the Tinkathia system.', hi: 'चंपारण कृषि अधिनियम (1918) से तिनकठिया प्रथा समाप्त हुई।' },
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
    durationLabel: '15 min • 720p',
    status: 'pending',
    needsAdminRender: true,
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
    durationLabel: '10 min • 720p',
    status: 'pending',
    needsAdminRender: true,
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
    durationLabel: '14 min • 720p',
    status: 'pending',
    needsAdminRender: true,
    keyPoints: [
      { en: 'Paper-I requires 30% qualifying marks (60/200) — aim for 60%+ questions right.', hi: 'पेपर-I में न्यूनतम 30% (60/200) अंक अनिवार्य हैं।' },
      { en: 'Samas types: Avyayibhav, Tatpurush, Karmadharaya, Dvigu, Dvandva, Bahuvrihi.', hi: 'समास के 6 भेद: अव्ययीभाव, तत्पुरुष, कर्मधारय, द्विगु, द्वंद्व, बहुव्रीहि।' },
    ],
  },
];
