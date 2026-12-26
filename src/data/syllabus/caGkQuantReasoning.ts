import { Subject } from '@/types';
import { chapter, topic } from './helpers';

export const currentAffairsSubject: Subject = {
  id: 'current-affairs',
  code: 'CA',
  title: { en: 'Current Affairs', hi: 'समसामयिकी' },
  shortTitle: { en: 'Current Affairs', hi: 'समसामयिकी' },
  description: {
    en: 'Date-wise, monthly, and year-wise current events with explicit source references. Strictly separated from Static GK.',
    hi: 'तिथि-वार, मासिक एवं वार्षिक समसामयिक घटनाएँ स्पष्ट स्रोत संदर्भों के साथ। स्टैटिक जीके से पूर्णतः पृथक।',
  },
  icon: 'Newspaper',
  accentColor: '#DC2626',
  isCurrentAffairs: true,
  sections: [
    {
      id: 'ca-regional-national-global',
      title: { en: 'Regional, National & International', hi: 'बिहार, राष्ट्रीय एवं अंतर्राष्ट्रीय' },
      chapters: [
        chapter('ca-core-affairs', 'Core Current Events', 'प्रमुख समसामयिक श्रेणियाँ', [
          topic('ca-bihar', 'Bihar Current Affairs', 'बिहार समसामयिकी'),
          topic('ca-national', 'National Current Affairs', 'राष्ट्रीय समसामयिकी'),
          topic('ca-international', 'International Affairs', 'अंतर्राष्ट्रीय घटनाक्रम'),
          topic('ca-schemes', 'Government Schemes', 'सरकारी योजनाएँ'),
          topic('ca-economy-banking', 'Economy and Banking', 'अर्थव्यवस्था एवं बैंकिंग'),
          topic('ca-sci-tech', 'Science and Technology', 'विज्ञान एवं प्रौद्योगिकी'),
          topic('ca-defence', 'Defence', 'रक्षा'),
        ]),
      ],
    },
    {
      id: 'ca-awards-misc',
      title: { en: 'Sports, Awards & Reports', hi: 'खेल, पुरस्कार एवं रिपोर्ट' },
      chapters: [
        chapter('ca-events-indices', 'Honours, Appointments & Summits', 'सम्मान, नियुक्तियाँ एवं सम्मेलन', [
          topic('ca-sports', 'Sports', 'खेल'),
          topic('ca-awards', 'Awards and Honours', 'पुरस्कार एवं सम्मान'),
          topic('ca-appointments', 'Important Appointments', 'प्रमुख नियुक्तियाँ'),
          topic('ca-reports-indexes', 'Reports and Indexes', 'रिपोर्ट एवं सूचकांक'),
          topic('ca-summits-conferences', 'Summits and Conferences', 'शिखर सम्मेलन'),
          topic('ca-books-authors', 'Books and Authors', 'पुस्तकें एवं लेखक'),
          topic('ca-important-days', 'Important Days', 'महत्वपूर्ण दिवस'),
        ]),
      ],
    },
  ],
};

export const generalKnowledgeSubject: Subject = {
  id: 'general-knowledge',
  code: 'GK',
  title: { en: 'General Knowledge', hi: 'सामान्य ज्ञान (स्टैटिक जीके)' },
  shortTitle: { en: 'Static GK', hi: 'सामान्य ज्ञान' },
  description: {
    en: 'Static GK essentials: international bodies, classical dances, UNESCO sites, capitals, awards, inventions, and famous personalities.',
    hi: 'स्टैटिक जीके के प्रमुख विषय: अंतर्राष्ट्रीय संगठन, शास्त्रीय नृत्य, यूनेस्को स्थल, राजधानियाँ, पुरस्कार, आविष्कार और प्रसिद्ध व्यक्तित्व।',
  },
  icon: 'BookOpenCheck',
  accentColor: '#B45309',
  sections: [
    {
      id: 'static-gk-core',
      title: { en: 'Static GK Essentials', hi: 'प्रमुख सामान्य ज्ञान' },
      chapters: [
        chapter('gk-institutions-world', 'Organisations, World & Days', 'संगठन, विश्व एवं दिवस', [
          topic('gk-important-days', 'Important Days', 'महत्वपूर्ण दिवस'),
          topic('gk-books-authors', 'Books and Authors', 'पुस्तकें और लेखक'),
          topic('gk-awards', 'Awards', 'पुरस्कार'),
          topic('gk-sports', 'Sports', 'खेल'),
          topic('gk-intl-organisations', 'International Organisations', 'अंतर्राष्ट्रीय संगठन'),
          topic('gk-natl-organisations', 'National Organisations', 'राष्ट्रीय संगठन'),
          topic('gk-countries-capitals', 'Countries and Capitals', 'देश और राजधानियाँ'),
        ]),
        chapter('gk-culture-firsts', 'Culture, Heritage & Milestones', 'संस्कृति, विरासत एवं प्रमुख उपलब्धियाँ', [
          topic('gk-personalities', 'Important Personalities', 'प्रमुख व्यक्तित्व'),
          topic('gk-first-in-india', 'First in India', 'भारत में प्रथम'),
          topic('gk-inventions', 'Important Inventions', 'प्रमुख आविष्कार'),
          topic('gk-art-culture', 'Art and Culture', 'कला और संस्कृति'),
          topic('gk-classical-dances', 'Indian Classical Dances', 'भारतीय शास्त्रीय नृत्य'),
          topic('gk-unesco-sites', 'UNESCO World Heritage Sites', 'यूनेस्को विश्व धरोहर स्थल'),
        ]),
      ],
    },
  ],
};

export const mathematicsSubject: Subject = {
  id: 'mathematics',
  code: 'MAT',
  title: { en: 'Mathematics', hi: 'गणित' },
  shortTitle: { en: 'Mathematics', hi: 'गणित' },
  description: {
    en: 'Quantitative aptitude and numerical problem-solving covering arithmetic, mensuration, and data interpretation for BPSC Prelims.',
    hi: 'बीपीएससी प्रारंभिक परीक्षा के लिए अंकगणित, क्षेत्रमिति और डेटा व्याख्या सहित संख्यात्मक योग्यता का अभ्यास।',
  },
  icon: 'Calculator',
  accentColor: '#4338CA',
  sections: [
    {
      id: 'arithmetic-di',
      title: { en: 'Arithmetic, Mensuration & DI', hi: 'अंकगणित, क्षेत्रमिति एवं DI' },
      chapters: [
        chapter('math-foundations', 'Numbers & Commercial Math', 'संख्या पद्धति एवं व्यावहारिक गणित', [
          topic('number-system', 'Number System', 'संख्या पद्धति'),
          topic('simplification', 'Simplification', 'सरलीकरण'),
          topic('hcf-lcm', 'HCF and LCM', 'महत्तम समापवर्तक एवं लघुत्तम समापवर्त्य'),
          topic('percentage', 'Percentage', 'प्रतिशत'),
          topic('ratio-proportion', 'Ratio and Proportion', 'अनुपात और समानुपात'),
          topic('average', 'Average', 'औसत'),
          topic('profit-loss', 'Profit and Loss', 'लाभ और हानि'),
          topic('simple-interest', 'Simple Interest', 'साधारण ब्याज'),
          topic('compound-interest', 'Compound Interest', 'चक्रवृद्धि ब्याज'),
        ]),
        chapter('math-applied', 'Time, Speed, Mensuration & DI', 'समय, चाल, क्षेत्रमिति एवं DI', [
          topic('time-work', 'Time and Work', 'समय और कार्य'),
          topic('time-speed-distance', 'Time, Speed and Distance', 'समय, चाल और दूरी'),
          topic('mensuration', 'Mensuration', 'क्षेत्रमिति'),
          topic('data-interpretation', 'Data Interpretation', 'डेटा व्याख्या'),
        ]),
      ],
    },
  ],
};

export const reasoningSubject: Subject = {
  id: 'reasoning',
  code: 'RSN',
  title: { en: 'Reasoning', hi: 'तर्कशक्ति' },
  shortTitle: { en: 'Reasoning', hi: 'तर्कशक्ति' },
  description: {
    en: 'Verbal, analytical, and logical reasoning questions covering series, coding, blood relations, syllogisms, calendars, clocks, and puzzles.',
    hi: 'श्रृंखला, कोडिंग-डिकोडिंग, रक्त संबंध, न्याय निगमन, कैलेंडर, घड़ी और पहेलियों सहित तार्किक एवं विश्लेषणात्मक प्रश्न।',
  },
  icon: 'BrainCircuit',
  accentColor: '#0F766E',
  sections: [
    {
      id: 'verbal-logical-reasoning',
      title: { en: 'Verbal & Analytical Reasoning', hi: 'भाषिक एवं विश्लेषणात्मक तर्कशक्ति' },
      chapters: [
        chapter('rsn-patterns', 'Patterns, Coding & Relations', 'पैटर्न, कोडिंग एवं संबंध', [
          topic('analogy', 'Analogy', 'सादृश्यता'),
          topic('classification', 'Classification', 'वर्गीकरण'),
          topic('number-series', 'Number Series', 'संख्या श्रृंखला'),
          topic('alphabet-series', 'Alphabet Series', 'अक्षर श्रृंखला'),
          topic('coding-decoding', 'Coding and Decoding', 'कोडिंग और डिकोडिंग'),
          topic('blood-relations', 'Blood Relations', 'रक्त संबंध'),
          topic('direction-sense', 'Direction Sense', 'दिशा ज्ञान'),
          topic('ranking', 'Ranking', 'क्रम व्यवस्था (रैंकिंग)'),
        ]),
        chapter('rsn-logic', 'Logic, Time & Puzzles', 'तर्क, समय एवं पहेलियाँ', [
          topic('syllogism', 'Syllogism', 'न्याय निगमन'),
          topic('venn-diagrams', 'Venn Diagrams', 'वेन आरेख'),
          topic('statement-conclusion', 'Statement and Conclusion', 'कथन और निष्कर्ष'),
          topic('calendar', 'Calendar', 'कैलेंडर'),
          topic('clock', 'Clock', 'घड़ी'),
          topic('logical-puzzles', 'Logical Puzzles', 'तार्किक पहेलियाँ'),
        ]),
      ],
    },
  ],
};
