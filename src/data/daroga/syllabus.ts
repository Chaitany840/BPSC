import { DarogaSubject } from '@/types/daroga';

/**
 * Structured BPSSC Bihar Police SI (Daroga) preparation syllabus.
 * Explicitly marks official core headings vs supplementary recommended preparation topics.
 */
export const DAROGA_SYLLABUS: DarogaSubject[] = [
  {
    id: 'dar-gk-ca',
    code: 'GK-CA',
    title: { en: 'General Knowledge & Current Affairs', hi: 'सामान्य ज्ञान एवं समसामयिकी' },
    shortTitle: { en: 'GK & Current Affairs', hi: 'सामान्य ज्ञान' },
    description: {
      en: 'High-weightage Prelims & Mains area covering national/international events, awards, sports, books, and organizations.',
      hi: 'राष्ट्रीय-अंतर्राष्ट्रीय घटनाएँ, पुरस्कार, खेल, पुस्तकें और प्रमुख संगठन।',
    },
    stage: 'both',
    isOfficialHeading: true,
    accentColor: '#7C3AED',
    chapters: [
      {
        id: 'dar-national-intl-ca',
        title: { en: 'National & International Events', hi: 'राष्ट्रीय एवं अंतर्राष्ट्रीय समसामयिकी' },
        topics: [
          {
            id: 'dar-awards-sports',
            title: { en: 'Awards, Sports & Honours', hi: 'पुरस्कार, खेल एवं सम्मान' },
            objectives: { en: 'Track major national honours, Padma awards, Khel Ratna, and championships.', hi: 'पद्म पुरस्कार, खेल रत्न और प्रमुख प्रतियोगिताओं को याद करें।' },
            notes: { en: 'Focus on awards announced within the last 12 months before the BPSSC notification.', hi: 'परीक्षा से पूर्व के 12 महीनों के पुरस्कारों पर विशेष ध्यान दें।' },
          },
          {
            id: 'dar-summits-orgs',
            title: { en: 'Summits, Indexes & Organizations', hi: 'शिखर सम्मेलन, सूचकांक एवं संगठन' },
            objectives: { en: 'Understand headquarters and India’s rankings in key reports.', hi: 'मुख्यालय और प्रमुख सूचकांकों में भारत का स्थान जानें।' },
            notes: { en: 'Revise UN agencies, BRICS, G20, BIMSTEC, and SAARC.', hi: 'संयुक्त राष्ट्र एजेंसियाँ, ब्रिक्स, जी20, बिम्सटेक और सार्क का अभ्यास करें।' },
          },
        ],
      },
      {
        id: 'dar-static-gk',
        title: { en: 'Static GK Essentials', hi: 'स्टैटिक सामान्य ज्ञान' },
        topics: [
          {
            id: 'dar-books-days',
            title: { en: 'Books, Authors & Important Days', hi: 'पुस्तकें, लेखक एवं महत्वपूर्ण दिवस' },
            objectives: { en: 'Memorize frequently asked classic & modern Indian books and observances.', hi: 'प्रसिद्ध पुस्तकों और राष्ट्रीय-अंतर्राष्ट्रीय दिवसों की पुनरावृत्ति करें।' },
            notes: { en: 'Static GK consistently forms 8–12 direct questions in BPSSC SI Prelims.', hi: 'प्रारंभिक परीक्षा में 8–12 सीधे प्रश्न आते हैं।' },
          },
        ],
      },
    ],
  },
  {
    id: 'dar-history',
    code: 'HIST',
    title: { en: 'Indian History & National Movement', hi: 'भारतीय इतिहास एवं राष्ट्रीय आंदोलन' },
    shortTitle: { en: 'History', hi: 'इतिहास' },
    description: {
      en: 'Ancient, Medieval, Modern India, and the Indian Freedom Struggle with strong emphasis on Bihar linkages.',
      hi: 'प्राचीन, मध्यकालीन, आधुनिक भारत और स्वतंत्रता संग्राम।',
    },
    stage: 'both',
    isOfficialHeading: true,
    accentColor: '#6D28D9',
    chapters: [
      {
        id: 'dar-ancient-med',
        title: { en: 'Ancient & Medieval India', hi: 'प्राचीन एवं मध्यकालीन भारत' },
        topics: [
          {
            id: 'dar-ivc-vedic-buddha',
            title: { en: 'Indus Valley, Vedic Age, Buddhism & Jainism', hi: 'सिंधु घाटी, वैदिक काल, बौद्ध एवं जैन धर्म' },
            objectives: { en: 'Sites, archaeological discoveries, councils, and core doctrines.', hi: 'प्रमुख स्थल, संगीतियाँ और सिद्धांत समझें।' },
            notes: { en: 'Buddhism and Jainism have deep Bihar roots (Bodh Gaya, Vaishali, Pawapuri).', hi: 'बौद्ध और जैन धर्म का बिहार से गहरा संबंध है।' },
          },
          {
            id: 'dar-sultanate-mughal',
            title: { en: 'Delhi Sultanate & Mughal Empire', hi: 'दिल्ली सल्तनत एवं मुग़ल साम्राज्य' },
            objectives: { en: 'Key rulers, market reforms, battles, and administration.', hi: 'प्रमुख शासक, बाजार सुधार, युद्ध और प्रशासन।' },
            notes: { en: 'Compare Sher Shah Suri’s administrative reforms originating in Bihar.', hi: 'शेरशाह सूरी के प्रशासनिक सुधारों पर विशेष ध्यान दें।' },
          },
        ],
      },
      {
        id: 'dar-freedom-struggle',
        title: { en: 'Modern History & National Movement', hi: 'आधुनिक इतिहास एवं राष्ट्रीय आंदोलन' },
        topics: [
          {
            id: 'dar-1857-reforms',
            title: { en: 'Revolt of 1857 & Socio-Religious Reforms', hi: '1857 का विद्रोह एवं समाज सुधार आंदोलन' },
            objectives: { en: 'Leaders, centres, Brahmo Samaj, Arya Samaj, Satyashodhak Samaj.', hi: 'प्रमुख नेता, केंद्र और सुधार संगठन।' },
            notes: { en: 'Veer Kunwar Singh of Jagdishpur is a recurring Bihar SI topic.', hi: 'जगदीशपुर के वीर कुंवर सिंह से अक्सर प्रश्न पूछे जाते हैं।' },
          },
          {
            id: 'dar-gandhian-era',
            title: { en: 'Gandhian Era & Constitutional Acts', hi: 'गांधी युग एवं संवैधानिक विकास' },
            objectives: { en: 'Chronology from Champaran (1917) to Quit India (1942) and 1947 Act.', hi: 'चंपारण (1917) से भारत छोड़ो (1942) तक का क्रम।' },
            notes: { en: 'Focus on dates, INC sessions, slogans, and Viceroys.', hi: 'तिथियाँ, कांग्रेस अधिवेशन और वायसराय याद रखें।' },
          },
        ],
      },
    ],
  },
  {
    id: 'dar-geography',
    code: 'GEOG',
    title: { en: 'Indian & World Geography', hi: 'भारतीय एवं विश्व भूगोल' },
    shortTitle: { en: 'Geography', hi: 'भूगोल' },
    description: {
      en: 'Physical divisions, rivers, climate, soils, agriculture, minerals, passes, straits, and biosphere reserves.',
      hi: 'भौतिक विभाजन, नदियाँ, जलवायु, मृदा, कृषि, खनिज और दर्रे।',
    },
    stage: 'both',
    isOfficialHeading: true,
    accentColor: '#0284C7',
    chapters: [
      {
        id: 'dar-india-geo',
        title: { en: 'Physical Geography of India', hi: 'भारत का भौतिक भूगोल' },
        topics: [
          {
            id: 'dar-rivers-mountains',
            title: { en: 'Mountains, Passes & Drainage Systems', hi: 'पर्वत, दर्रे एवं अपवाह तंत्र' },
            objectives: { en: 'Himalayan & Peninsular rivers, tributaries, and major passes.', hi: 'हिमालयी और प्रायद्वीपीय नदियाँ, सहायक नदियाँ एवं दर्रे।' },
            notes: { en: 'Pay attention to east- vs west-flowing rivers and dams.', hi: 'पूर्व और पश्चिम की ओर बहने वाली नदियों के अंतर याद रखें।' },
          },
          {
            id: 'dar-climate-soils',
            title: { en: 'Monsoon, Soils & National Parks', hi: 'मानसून, मृदा एवं राष्ट्रीय उद्यान' },
            objectives: { en: 'Soil types, cropping seasons, and wildlife sanctuaries.', hi: 'मिट्टी के प्रकार, फसल ऋतुएँ और वन्यजीव अभयारण्य।' },
            notes: { en: 'Match major national parks and Ramsar wetlands to their states.', hi: 'राष्ट्रीय उद्यानों और रामसर स्थलों का राज्य-वार मिलान करें।' },
          },
        ],
      },
    ],
  },
  {
    id: 'dar-polity',
    code: 'POL',
    title: { en: 'Indian Polity & Constitution', hi: 'भारतीय राजव्यवस्था एवं संविधान' },
    shortTitle: { en: 'Polity', hi: 'राजव्यवस्था' },
    description: {
      en: 'Preamble, Fundamental Rights, DPSPs, Parliament, Judiciary, Panchayati Raj, Constitutional Bodies, and Amendments.',
      hi: 'प्रस्तावना, मौलिक अधिकार, संसद, न्यायपालिका, पंचायती राज और संशोधन।',
    },
    stage: 'both',
    isOfficialHeading: true,
    accentColor: '#0F766E',
    chapters: [
      {
        id: 'dar-constitution-core',
        title: { en: 'Constitutional Framework', hi: 'संवैधानिक ढाँचा' },
        topics: [
          {
            id: 'dar-preamble-rights',
            title: { en: 'Preamble, Fundamental Rights & Duties', hi: 'प्रस्तावना, मौलिक अधिकार एवं कर्तव्य' },
            objectives: { en: 'Articles 12–51A, writs, and key amendments (42nd, 44th, 86th).', hi: 'अनुच्छेद 12–51A, रिट और प्रमुख संशोधन।' },
            notes: { en: 'High-yield topic in both Prelims and Mains Paper-II.', hi: 'दोनों चरणों में सर्वाधिक उपयोगी विषय।' },
          },
          {
            id: 'dar-parliament-panchayat',
            title: { en: 'Parliament, Executive & Panchayati Raj', hi: 'संसद, कार्यपालिका एवं पंचायती राज' },
            objectives: { en: 'President, PM, Governor, 73rd/74th Amendments, and Constitutional bodies.', hi: 'राष्ट्रपति, राज्यपाल, 73वाँ/74वाँ संशोधन और संवैधानिक निकाय।' },
            notes: { en: 'Remember Articles 243–243O, EC (Art 324), CAG (Art 148).', hi: 'अनुच्छेद 243, 324 और 148 महत्वपूर्ण हैं।' },
          },
        ],
      },
    ],
  },
  {
    id: 'dar-economy',
    code: 'ECON',
    title: { en: 'Indian Economy', hi: 'भारतीय अर्थव्यवस्था' },
    shortTitle: { en: 'Economy', hi: 'अर्थव्यवस्था' },
    description: {
      en: 'GDP, Five-Year Plans, NITI Aayog, RBI monetary policy, inflation, Budget, GST, poverty, and flagship schemes.',
      hi: 'जीडीपी, पंचवर्षीय योजनाएँ, नीति आयोग, आरबीआई, बजट और सरकारी योजनाएँ।',
    },
    stage: 'both',
    isOfficialHeading: true,
    accentColor: '#059669',
    chapters: [
      {
        id: 'dar-eco-core',
        title: { en: 'Macro & Development Economics', hi: 'समष्टि एवं विकास अर्थशास्त्र' },
        topics: [
          {
            id: 'dar-rbi-budget-plans',
            title: { en: 'RBI, Monetary Policy, Plans & Budget', hi: 'आरबीआई, मौद्रिक नीति, योजनाएँ एवं बजट' },
            objectives: { en: 'Repo/CRR/SLR, Finance Commission, NITI Aayog, and Five-Year Plans.', hi: 'रेपो/सीआरआर/एसएलआर, वित्त आयोग और नीति आयोग।' },
            notes: { en: 'Keep track of key Bihar Budget highlights alongside the Union Budget.', hi: 'केंद्रीय बजट के साथ बिहार बजट की मुख्य बातें भी पढ़ें।' },
          },
        ],
      },
    ],
  },
  {
    id: 'dar-science',
    code: 'SCI',
    title: { en: 'General Science & Environment', hi: 'सामान्य विज्ञान एवं पर्यावरण' },
    shortTitle: { en: 'Science & Env', hi: 'विज्ञान एवं पर्यावरण' },
    description: {
      en: 'NCERT Class 9–10 Physics, Chemistry, Biology, human diseases, vitamins, SI units, and Ecology.',
      hi: 'भौतिकी, रसायन, जीव विज्ञान (कक्षा 9–10 स्तर) और पर्यावरण।',
    },
    stage: 'both',
    isOfficialHeading: true,
    accentColor: '#EA580C',
    chapters: [
      {
        id: 'dar-pcb',
        title: { en: 'Physics, Chemistry & Biology', hi: 'भौतिकी, रसायन एवं जीव विज्ञान' },
        topics: [
          {
            id: 'dar-units-light-chem',
            title: { en: 'SI Units, Optics, Electricity & Everyday Chemistry', hi: 'SI मात्रक, प्रकाशिकी, विद्युत एवं दैनिक रसायन' },
            objectives: { en: 'Units, mirrors/lenses, pH scale, alloys, acids & bases.', hi: 'मात्रक, दर्पण/लेंस, pH मान, मिश्रधातु, अम्ल और क्षार।' },
            notes: { en: 'Direct conceptual questions dominate BPSSC Science.', hi: 'सीधे तथ्यात्मक एवं अवधारणात्मक प्रश्न आते हैं।' },
          },
          {
            id: 'dar-bio-env',
            title: { en: 'Human Body, Vitamins, Diseases & Ecology', hi: 'मानव शरीर, विटामिन, रोग एवं पारिस्थितिकी' },
            objectives: { en: 'Deficiency diseases, blood groups, cell organelles, biodiversity.', hi: 'कमी से होने वाले रोग, रक्त समूह, कोशिका और जैव विविधता।' },
            notes: { en: 'Learn chemical names of Vitamins A–K and vaccine pioneers.', hi: 'विटामिन A–K के रासायनिक नाम अवश्य याद रखें।' },
          },
        ],
      },
    ],
  },
  {
    id: 'dar-bihar-special',
    code: 'BIHAR',
    title: { en: 'Bihar Special (History, Geo & Economy)', hi: 'बिहार विशेष (इतिहास, भूगोल व अर्थव्यवस्था)' },
    shortTitle: { en: 'Bihar Special', hi: 'बिहार विशेष' },
    description: {
      en: 'State-specific high-priority module: Magadha, Nalanda, Kunwar Singh, Champaran, Ganga plain, Census, and Bihar schemes.',
      hi: 'मगध, नालंदा, कुंवर सिंह, चंपारण, नदियाँ, जनगणना और बिहार योजनाएँ।',
    },
    stage: 'both',
    isOfficialHeading: false,
    accentColor: '#D97706',
    chapters: [
      {
        id: 'dar-bihar-core',
        title: { en: 'Bihar Heritage, Geography & Administration', hi: 'बिहार की विरासत, भूगोल एवं प्रशासन' },
        topics: [
          {
            id: 'dar-bihar-hist-geo',
            title: { en: 'Bihar History, Rivers, Census & Districts', hi: 'बिहार इतिहास, नदियाँ, जनगणना एवं जिले' },
            objectives: { en: 'Master Bihar districts, divisions, rivers, Valmiki TR, and historical milestones.', hi: 'जिले, प्रमंडल, नदियाँ, वाल्मीकि टाइगर रिज़र्व और प्रमुख घटनाएँ।' },
            notes: { en: 'Supplementary focus area highly valuable for both Bihar Daroga & BPSC.', hi: 'बिहार दरोगा और बीपीएससी दोनों में अत्यंत उपयोगी पूरक विषय।' },
            isSupplementary: true,
          },
        ],
      },
    ],
  },
  {
    id: 'dar-math-reasoning',
    code: 'QUANT',
    title: { en: 'Mathematics & Mental Ability (Reasoning)', hi: 'गणित एवं मानसिक योग्यता (तर्कशक्ति)' },
    shortTitle: { en: 'Math & Reasoning', hi: 'गणित व तर्कशक्ति' },
    description: {
      en: 'Merit-deciding aptitude section in Mains Paper-II: Percentage, Ratio, Profit/Loss, Time & Work, Series, Coding, Blood Relations.',
      hi: 'मुख्य परीक्षा पेपर-II का स्कोरिंग भाग: प्रतिशत, अनुपात, लाभ-हानि, श्रृंखला, कोडिंग।',
    },
    stage: 'mains_gs',
    isOfficialHeading: true,
    accentColor: '#4F46E5',
    chapters: [
      {
        id: 'dar-aptitude-core',
        title: { en: 'Arithmetic & Logical Reasoning', hi: 'अंकगणित एवं तार्किक योग्यता' },
        topics: [
          {
            id: 'dar-arithmetic',
            title: { en: 'Percentage, Ratio, Profit/Loss & SI/CI', hi: 'प्रतिशत, अनुपात, लाभ-हानि एवं ब्याज' },
            objectives: { en: 'Solve 1-step & 2-step aptitude problems quickly under exam timing.', hi: 'समय सीमा के भीतर त्वरित अंकगणितीय हल का अभ्यास करें।' },
            notes: { en: 'Typically 15–20 combined Math & Reasoning questions appear in Mains Paper-II.', hi: 'मुख्य परीक्षा पेपर-II में लगभग 15–20 प्रश्न पूछे जाते हैं।' },
          },
          {
            id: 'dar-reasoning-topics',
            title: { en: 'Series, Coding-Decoding, Blood Relations & Direction', hi: 'श्रृंखला, कोडिंग-डिकोडिंग, रक्त संबंध एवं दिशा' },
            objectives: { en: 'Improve accuracy in analytical & verbal reasoning.', hi: 'तार्किक और शाब्दिक प्रश्नों में सटीकता बढ़ाएँ।' },
            notes: { en: 'Aim for 90%+ accuracy in this section to push your merit score above cutoff.', hi: 'मेरिट बढ़ाने के लिए 90%+ सटीकता का लक्ष्य रखें।' },
          },
        ],
      },
    ],
  },
  {
    id: 'dar-hindi',
    code: 'HINDI',
    title: { en: 'General Hindi (Mains Paper-I)', hi: 'सामान्य हिंदी (मुख्य परीक्षा पेपर-I)' },
    shortTitle: { en: 'General Hindi', hi: 'सामान्य हिंदी' },
    description: {
      en: 'Qualifying Mains Paper-I (min 30% mandatory): Sandhi, Samas, Vilom, Paryayvachi, Muhavare, Vakya Shuddhi, and Comprehension.',
      hi: 'मुख्य परीक्षा पेपर-I (न्यूनतम 30% अनिवार्य): संधि, समास, विलोम, पर्यायवाची, मुहावरे।',
    },
    stage: 'mains_hindi',
    isOfficialHeading: true,
    accentColor: '#DB2777',
    chapters: [
      {
        id: 'dar-hindi-grammar',
        title: { en: 'Hindi Grammar & Vocabulary', hi: 'हिंदी व्याकरण एवं शब्द भंडार' },
        topics: [
          {
            id: 'dar-sandhi-samas',
            title: { en: 'Sandhi, Samas, Upsarg & Pratyay', hi: 'संधि, समास, उपसर्ग एवं प्रत्यय' },
            objectives: { en: 'Identify types of Sandhi (Swar, Vyanjan, Visarg) and Samas accurately.', hi: 'संधि और समास के भेदों की सटीक पहचान करें।' },
            notes: { en: 'Scoring 60+ out of 100 easily clears the 30% qualifying bar with safety margin.', hi: 'सुरक्षित उत्तीर्ण होने हेतु 100 में से 60+ प्रश्नों का लक्ष्य रखें।' },
          },
          {
            id: 'dar-vilom-muhavare',
            title: { en: 'Vilom, Paryayvachi, Muhavare & Vakya Shuddhi', hi: 'विलोम, पर्यायवाची, मुहावरे एवं वाक्य शुद्धि' },
            objectives: { en: 'Build rapid recognition for synonyms, antonyms, idioms, and error spotting.', hi: 'विलोम, पर्यायवाची, मुहावरे और अशुद्धि शोधन का अभ्यास करें।' },
            notes: { en: 'Practice Hindi Paper-I timed mock tests regularly.', hi: 'नियमित रूप से हिंदी मॉक टेस्ट हल करें।' },
          },
        ],
      },
    ],
  },
];

export const getDarogaSubject = (id: string) => DAROGA_SYLLABUS.find((s) => s.id === id);

export const countDarogaTopics = () =>
  DAROGA_SYLLABUS.reduce(
    (sum, s) => sum + s.chapters.reduce((cs, ch) => cs + ch.topics.length, 0),
    0
  );
