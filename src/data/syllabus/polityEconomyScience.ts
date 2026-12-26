import { Subject } from '@/types';
import { chapter, topic } from './helpers';

export const indianPolitySubject: Subject = {
  id: 'indian-polity',
  code: 'POL',
  title: { en: 'Indian Polity', hi: 'भारतीय राजव्यवस्था' },
  shortTitle: { en: 'Polity', hi: 'राजव्यवस्था' },
  description: {
    en: 'Indian Constitution, Fundamental Rights, Parliament, Judiciary, State Government, Panchayati Raj, Constitutional Bodies, and key Articles.',
    hi: 'भारतीय संविधान, मौलिक अधिकार, संसद, न्यायपालिका, राज्य सरकार, पंचायती राज, संवैधानिक निकाय और प्रमुख अनुच्छेद।',
  },
  icon: 'Scale',
  accentColor: '#1D4ED8',
  sections: [
    {
      id: 'constitutional-framework',
      title: { en: 'Constitutional Framework', hi: 'संवैधानिक ढाँचा' },
      chapters: [
        chapter('polity-foundations', 'Foundations & Rights', 'आधार एवं अधिकार', [
          topic('polity-historical-background', 'Historical Background', 'ऐतिहासिक पृष्ठभूमि'),
          topic('making-of-constitution', 'Making of the Constitution', 'संविधान का निर्माण'),
          topic('preamble', 'Preamble', 'प्रस्तावना'),
          topic('salient-features', 'Salient Features', 'प्रमुख विशेषताएँ'),
          topic('union-and-territory', 'Union and its Territory', 'संघ और उसका राज्यक्षेत्र'),
          topic('citizenship', 'Citizenship', 'नागरिकता'),
          topic('fundamental-rights', 'Fundamental Rights', 'मौलिक अधिकार'),
          topic('directive-principles', 'Directive Principles', 'राज्य के नीति निदेशक तत्व'),
          topic('fundamental-duties', 'Fundamental Duties', 'मौलिक कर्तव्य'),
        ]),
        chapter('polity-articles-amendments', 'Amendments, Emergency & Schedules', 'संशोधन, आपातकाल एवं अनुसूचियाँ', [
          topic('constitutional-amendments', 'Constitutional Amendments', 'संवैधानिक संशोधन'),
          topic('emergency-provisions', 'Emergency Provisions', 'आपातकालीन उपबंध'),
          topic('constitutional-schedules', 'Important Constitutional Schedules', 'महत्वपूर्ण संवैधानिक अनुसूचियाँ'),
          topic('important-articles', 'Important Articles', 'महत्वपूर्ण अनुच्छेद'),
        ]),
      ],
    },
    {
      id: 'union-state-gov',
      title: { en: 'Union & State Government', hi: 'संघ एवं राज्य सरकार' },
      chapters: [
        chapter('union-executive-legislature', 'Union Executive, Parliament & Judiciary', 'संघीय कार्यपालिका, संसद एवं न्यायपालिका', [
          topic('president', 'President', 'राष्ट्रपति'),
          topic('vice-president', 'Vice President', 'उपराष्ट्रपति'),
          topic('pm-council-ministers', 'Prime Minister and Council of Ministers', 'प्रधानमंत्री और मंत्रिपरिषद'),
          topic('parliament', 'Parliament', 'संसद'),
          topic('supreme-court', 'Supreme Court', 'सर्वोच्च न्यायालय'),
          topic('high-courts', 'High Courts', 'उच्च न्यायालय'),
        ]),
        chapter('state-local-gov', 'State Executive, Local Bodies & Federalism', 'राज्य सरकार, स्थानीय निकाय एवं संघवाद', [
          topic('governor', 'Governor', 'राज्यपाल'),
          topic('chief-minister', 'Chief Minister', 'मुख्यमंत्री'),
          topic('state-legislature', 'State Legislature', 'राज्य विधानमंडल'),
          topic('centre-state-relations', 'Centre-State Relations', 'केंद्र-राज्य संबंध'),
          topic('panchayati-raj', 'Panchayati Raj', 'पंचायती राज'),
          topic('municipalities', 'Municipalities', 'नगरपालिकाएँ'),
          topic('local-government', 'Local Government', 'स्थानीय स्वशासन'),
        ]),
      ],
    },
    {
      id: 'constitutional-bodies',
      title: { en: 'Constitutional Bodies', hi: 'संवैधानिक निकाय' },
      chapters: [
        chapter('commissions-watchdog', 'Key Commissions & Watchdogs', 'प्रमुख आयोग एवं निकाय', [
          topic('election-commission', 'Election Commission', 'निर्वाचन आयोग'),
          topic('upsc-state-psc', 'UPSC and State PSC', 'संघ और राज्य लोक सेवा आयोग'),
          topic('cag', 'CAG', 'नियंत्रक एवं महालेखा परीक्षक (CAG)'),
          topic('finance-commission', 'Finance Commission', 'वित्त आयोग'),
        ]),
      ],
    },
  ],
};

export const indianEconomySubject: Subject = {
  id: 'indian-economy',
  code: 'ECO',
  title: { en: 'Indian Economy', hi: 'भारतीय अर्थव्यवस्था' },
  shortTitle: { en: 'Economy', hi: 'अर्थव्यवस्था' },
  description: {
    en: 'Macroeconomics, RBI & banking, fiscal policy, Union Budget, GST, poverty, Five Year Plans, sectors of economy, and Economic Survey concepts.',
    hi: 'समष्टि अर्थशास्त्र, आरबीआई एवं बैंकिंग, राजकोषीय नीति, केंद्रीय बजट, जीएसटी, गरीबी, पंचवर्षीय योजनाएँ और आर्थिक सर्वेक्षण।',
  },
  icon: 'TrendingUp',
  accentColor: '#047857',
  sections: [
    {
      id: 'macro-monetary-fiscal',
      title: { en: 'Macro, Banking & Fiscal Policy', hi: 'समष्टि, बैंकिंग एवं राजकोषीय नीति' },
      chapters: [
        chapter('eco-basics-income', 'National Income & Inflation', 'राष्ट्रीय आय एवं मुद्रास्फीति', [
          topic('basic-economic-concepts', 'Basic Economic Concepts', 'बुनियादी आर्थिक अवधारणाएँ'),
          topic('national-income', 'National Income', 'राष्ट्रीय आय'),
          topic('gdp-and-gnp', 'GDP and GNP', 'जीडीपी और जीएनपी'),
          topic('inflation-deflation', 'Inflation and Deflation', 'मुद्रास्फीति और अपस्फीति'),
        ]),
        chapter('banking-fiscal', 'Banking, Budget & Taxation', 'बैंकिंग, बजट एवं कराधान', [
          topic('banking-system', 'Banking System', 'बैंकिंग प्रणाली'),
          topic('rbi', 'RBI', 'भारतीय रिजर्व बैंक (RBI)'),
          topic('monetary-policy', 'Monetary Policy', 'मौद्रिक नीति'),
          topic('fiscal-policy', 'Fiscal Policy', 'राजकोषीय नीति'),
          topic('union-budget', 'Union Budget', 'केंद्रीय बजट'),
          topic('taxation', 'Taxation', 'कराधान'),
          topic('gst', 'GST', 'वस्तु एवं सेवा कर (GST)'),
        ]),
      ],
    },
    {
      id: 'development-external',
      title: { en: 'Planning, Sectors & External Trade', hi: 'नियोजन, क्षेत्रक एवं बाह्य व्यापार' },
      chapters: [
        chapter('planning-inclusion', 'Planning, Poverty & Schemes', 'नियोजन, गरीबी एवं योजनाएँ', [
          topic('poverty-unemployment', 'Poverty and Unemployment', 'गरीबी और बेरोजगारी'),
          topic('economic-planning', 'Economic Planning', 'आर्थिक नियोजन'),
          topic('five-year-plans', 'Five Year Plans', 'पंचवर्षीय योजनाएँ'),
          topic('government-schemes-eco', 'Government Schemes', 'सरकारी योजनाएँ'),
          topic('inclusive-growth', 'Inclusive Growth', 'समावेशी विकास'),
          topic('economic-survey', 'Economic Survey', 'आर्थिक सर्वेक्षण'),
        ]),
        chapter('sectors-trade', 'Sectors & External Economy', 'प्रमुख क्षेत्रक एवं बाह्य अर्थव्यवस्था', [
          topic('eco-agriculture', 'Agriculture', 'कृषि'),
          topic('industrial-development', 'Industrial Development', 'औद्योगिक विकास'),
          topic('infrastructure', 'Infrastructure', 'बुनियादी ढाँचा'),
          topic('external-trade', 'External Trade', 'बाह्य व्यापार'),
          topic('balance-of-payments', 'Balance of Payments', 'भुगतान संतुलन'),
        ]),
      ],
    },
  ],
};

export const generalScienceSubject: Subject = {
  id: 'general-science',
  code: 'SCI',
  title: { en: 'General Science', hi: 'सामान्य विज्ञान' },
  shortTitle: { en: 'Science', hi: 'विज्ञान' },
  description: {
    en: 'NCERT-aligned Physics, Chemistry, and Biology concepts frequently tested in BPSC Prelims with everyday science applications.',
    hi: 'बीपीएससी प्रारंभिक परीक्षा में नियमित पूछे जाने वाले भौतिकी, रसायन और जीव विज्ञान के एनसीईआरटी आधारित तथा दैनिक विज्ञान के प्रश्न।',
  },
  icon: 'Atom',
  accentColor: '#7C3AED',
  sections: [
    {
      id: 'physics',
      title: { en: 'Physics', hi: 'भौतिक विज्ञान' },
      chapters: [
        chapter('physics-core', 'Core Physics Concepts', 'भौतिक विज्ञान के मूल अध्याय', [
          topic('motion', 'Motion', 'गति'),
          topic('force', 'Force', 'बल'),
          topic('work-energy', 'Work and Energy', 'कार्य और ऊर्जा'),
          topic('heat', 'Heat', 'ऊष्मा'),
          topic('light', 'Light', 'प्रकाश'),
          topic('sound', 'Sound', 'ध्वनि'),
          topic('electricity', 'Electricity', 'विद्युत'),
          topic('magnetism', 'Magnetism', 'चुंबकत्व'),
          topic('units-measurements', 'Units and Measurements', 'मात्रक और मापन'),
        ]),
      ],
    },
    {
      id: 'chemistry',
      title: { en: 'Chemistry', hi: 'रसायन विज्ञान' },
      chapters: [
        chapter('chemistry-core', 'Core Chemistry Concepts', 'रसायन विज्ञान के मूल अध्याय', [
          topic('atoms-molecules', 'Atoms and Molecules', 'परमाणु और अणु'),
          topic('elements-compounds', 'Elements and Compounds', 'तत्व और यौगिक'),
          topic('acids-bases-salts', 'Acids, Bases and Salts', 'अम्ल, क्षार और लवण'),
          topic('metals-non-metals', 'Metals and Non-metals', 'धातु और अधातु'),
          topic('chemical-reactions', 'Chemical Reactions', 'रासायनिक अभिक्रियाएँ'),
          topic('periodic-table', 'Periodic Table', 'आवर्त सारणी'),
          topic('everyday-chemistry', 'Everyday Chemistry', 'दैनिक जीवन में रसायन'),
        ]),
      ],
    },
    {
      id: 'biology',
      title: { en: 'Biology', hi: 'जीव विज्ञान' },
      chapters: [
        chapter('biology-core', 'Human Biology, Genetics & Botany', 'मानव शरीर, आनुवंशिकी एवं वनस्पति विज्ञान', [
          topic('cell-biology', 'Cell Biology', 'कोशिका विज्ञान'),
          topic('human-body', 'Human Body', 'मानव शरीर'),
          topic('digestive-system', 'Digestive System', 'पाचन तंत्र'),
          topic('respiratory-system', 'Respiratory System', 'श्वसन तंत्र'),
          topic('circulatory-system', 'Circulatory System', 'परिसंचरण तंत्र'),
          topic('nervous-system', 'Nervous System', 'तंत्रिका तंत्र'),
          topic('diseases', 'Diseases', 'रोग एवं उपचार'),
          topic('nutrition', 'Nutrition', 'पोषण'),
          topic('genetics', 'Genetics', 'आनुवंशिकी'),
          topic('plant-biology', 'Plant Biology', 'पादप विज्ञान'),
          topic('reproduction', 'Reproduction', 'प्रजनन'),
        ]),
      ],
    },
  ],
};

export const environmentSubject: Subject = {
  id: 'environment-ecology',
  code: 'ENV',
  title: { en: 'Environment & Ecology', hi: 'पर्यावरण एवं पारिस्थितिकी' },
  shortTitle: { en: 'Environment', hi: 'पर्यावरण' },
  description: {
    en: 'Ecosystems, biodiversity hotspots, protected areas, climate treaties, Ramsar sites, environmental statutes, and pollution control.',
    hi: 'पारिस्थितिकी तंत्र, जैव विविधता, संरक्षित क्षेत्र, जलवायु समझौते, रामसर स्थल, पर्यावरण कानून और प्रदूषण नियंत्रण।',
  },
  icon: 'Leaf',
  accentColor: '#16A34A',
  sections: [
    {
      id: 'ecology-biodiversity',
      title: { en: 'Ecology & Biodiversity', hi: 'पारिस्थितिकी एवं जैव विविधता' },
      chapters: [
        chapter('eco-systems-conservation', 'Ecosystems & Conservation', 'पारिस्थितिकी तंत्र एवं संरक्षण', [
          topic('ecosystem', 'Ecosystem', 'पारिस्थितिकी तंत्र'),
          topic('food-chain-web', 'Food Chain and Food Web', 'खाद्य श्रृंखला और खाद्य जाल'),
          topic('biodiversity', 'Biodiversity', 'जैव विविधता'),
          topic('national-parks', 'National Parks', 'राष्ट्रीय उद्यान'),
          topic('wildlife-sanctuaries', 'Wildlife Sanctuaries', 'वन्यजीव अभयारण्य'),
          topic('biosphere-reserves', 'Biosphere Reserves', 'बायोस्फीयर रिजर्व'),
          topic('endangered-species', 'Endangered Species', 'संकटग्रस्त प्रजातियाँ'),
          topic('ramsar-sites', 'Ramsar Sites', 'रामसर स्थल'),
        ]),
      ],
    },
    {
      id: 'climate-laws',
      title: { en: 'Climate, Pollution & Governance', hi: 'जलवायु, प्रदूषण एवं कानून' },
      chapters: [
        chapter('climate-agreements', 'Climate Change & Environmental Law', 'जलवायु परिवर्तन एवं पर्यावरण कानून', [
          topic('climate-change', 'Climate Change', 'जलवायु परिवर्तन'),
          topic('global-warming', 'Global Warming', 'ग्लोबल वार्मिंग'),
          topic('ozone-depletion', 'Ozone Depletion', 'ओजोन क्षरण'),
          topic('pollution', 'Pollution', 'प्रदूषण'),
          topic('environmental-laws', 'Environmental Laws', 'पर्यावरण कानून'),
          topic('env-international-agreements', 'International Environmental Agreements', 'अंतर्राष्ट्रीय पर्यावरण समझौते'),
          topic('environmental-organisations', 'Environmental Organisations', 'पर्यावरण संगठन'),
        ]),
      ],
    },
  ],
};
