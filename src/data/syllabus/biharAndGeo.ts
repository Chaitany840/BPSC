import { Subject } from '@/types';
import { chapter, topic } from './helpers';

export const biharHistorySubject: Subject = {
  id: 'bihar-history',
  code: 'BHIS',
  title: { en: 'Bihar History & Special', hi: 'बिहार इतिहास एवं विशेष' },
  shortTitle: { en: 'Bihar Special', hi: 'बिहार विशेष' },
  description: {
    en: 'Dedicated high-yield BPSC module covering Ancient Magadha, Medieval Bihar, 1857 Revolt, Freedom Movement, Personalities, and Art & Culture.',
    hi: 'प्राचीन मगध, मध्यकालीन बिहार, 1857 का विद्रोह, स्वतंत्रता आंदोलन, प्रमुख व्यक्तित्व तथा कला एवं संस्कृति का विशेष बीपीएससी मॉड्यूल।',
  },
  icon: 'Castle',
  accentColor: '#E86C1A',
  sections: [
    {
      id: 'bihar-ancient',
      title: { en: 'Ancient Bihar', hi: 'प्राचीन बिहार' },
      chapters: [
        chapter('ancient-bihar-polities', 'Ancient Kingdoms & Republics', 'प्राचीन महाजनपद एवं गणराज्य', [
          topic('ancient-magadha', 'Ancient Magadha', 'प्राचीन मगध'),
          topic('anga-mahajanapada', 'Anga Mahajanapada', 'अंग महाजनपद'),
          topic('vajji-confederacy', 'Vajji Confederacy', 'वज्जि संघ'),
          topic('vaishali', 'Vaishali', 'वैशाली'),
          topic('pataliputra', 'Pataliputra', 'पाटलिपुत्र'),
        ]),
        chapter('ancient-bihar-empires', 'Empires & Learning Centres', 'साम्राज्य एवं शिक्षा केंद्र', [
          topic('mauryan-bihar', 'Mauryan Empire and Bihar', 'मौर्य साम्राज्य और बिहार'),
          topic('ashoka-bihar', 'Ashoka', 'अशोक'),
          topic('gupta-bihar', 'Gupta Empire and Bihar', 'गुप्त साम्राज्य और बिहार'),
          topic('nalanda-university', 'Nalanda University', 'नालंदा विश्वविद्यालय'),
          topic('vikramashila-university', 'Vikramashila University', 'विक्रमशिला विश्वविद्यालय'),
          topic('pala-dynasty-bihar', 'Pala Dynasty', 'पाल वंश'),
        ]),
      ],
    },
    {
      id: 'bihar-medieval-modern',
      title: { en: 'Medieval & Modern Bihar', hi: 'मध्यकालीन एवं आधुनिक बिहार' },
      chapters: [
        chapter('medieval-bihar-ch', 'Medieval Bihar', 'मध्यकालीन बिहार', [
          topic('medieval-bihar', 'Medieval Bihar', 'मध्यकालीन बिहार'),
          topic('sher-shah-suri', 'Sher Shah Suri', 'शेरशाह सूरी'),
          topic('sasaram-tomb', 'Sasaram Tomb', 'सासाराम मकबरा'),
          topic('bihar-mughal-rule', 'Bihar under Mughal Rule', 'मुगल शासन के अधीन बिहार'),
        ]),
        chapter('modern-bihar-ch', 'British Rule & Freedom Struggle in Bihar', 'ब्रिटिश शासन एवं स्वतंत्रता संग्राम में बिहार', [
          topic('bihar-british-rule', 'Bihar under British Rule', 'ब्रिटिश शासन के अधीन बिहार'),
          topic('permanent-settlement-bihar', 'Permanent Settlement in Bihar', 'बिहार में स्थायी बंदोबस्त'),
          topic('revolt-1857-bihar', 'Revolt of 1857 in Bihar', 'बिहार में 1857 का विद्रोह'),
          topic('veer-kunwar-singh', 'Veer Kunwar Singh', 'वीर कुंवर सिंह'),
          topic('champaran-satyagraha-bihar', 'Champaran Satyagraha', 'चंपारण सत्याग्रह'),
          topic('gandhi-first-satyagraha', "Gandhi's first Satyagraha in India", 'भारत में गांधी का प्रथम सत्याग्रह'),
          topic('bihar-national-movement', 'Bihar and Indian National Movement', 'बिहार और भारतीय राष्ट्रीय आंदोलन'),
          topic('bihar-provincial-congress', 'Bihar Provincial Congress', 'बिहार प्रांतीय कांग्रेस'),
          topic('bihar-formation-1912', 'Formation of Bihar Province in 1912', '1912 में बिहार प्रांत का गठन'),
          topic('bihar-after-independence', 'Bihar after Independence', 'स्वतंत्रता के बाद बिहार'),
          topic('bihar-personalities', 'Important Personalities of Bihar', 'बिहार के प्रमुख व्यक्तित्व'),
        ]),
      ],
    },
    {
      id: 'bihar-culture',
      title: { en: 'Bihar Art & Culture', hi: 'बिहार कला एवं संस्कृति' },
      chapters: [
        chapter('bihar-heritage-arts', 'Heritage, Arts & Traditions', 'विरासत, कला एवं परंपराएँ', [
          topic('bihar-art-culture', 'Bihar Art and Culture', 'बिहार कला और संस्कृति'),
          topic('madhubani-painting', 'Madhubani Painting', 'मधुबनी चित्रकला'),
          topic('bihar-folk-dances', 'Folk Dances', 'लोक नृत्य'),
          topic('bihar-folk-music', 'Folk Music', 'लोक संगीत'),
          topic('bihar-festivals', 'Festivals', 'त्यौहार एवं पर्व'),
          topic('bihar-historical-sites', 'Important Historical Sites', 'प्रमुख ऐतिहासिक स्थल'),
        ]),
      ],
    },
  ],
};

export const indianGeographySubject: Subject = {
  id: 'indian-geography',
  code: 'GEO',
  title: { en: 'Indian Geography', hi: 'भारतीय भूगोल' },
  shortTitle: { en: 'Geography', hi: 'भूगोल' },
  description: {
    en: 'Physical, human, and economic geography of India covering physiography, monsoon, drainage, soils, agriculture, census, and resources.',
    hi: 'भारत का भौतिक, मानव एवं आर्थिक भूगोल—भू-आकृति विज्ञान, मानसून, अपवाह तंत्र, मृदा, कृषि, जनगणना और संसाधन।',
  },
  icon: 'Globe2',
  accentColor: '#0E7490',
  sections: [
    {
      id: 'physical-world-india',
      title: { en: 'Physical Geography', hi: 'भौतिक भूगोल' },
      chapters: [
        chapter('geo-fundamentals', 'Earth, Lithosphere & Tectonics', 'पृथ्वी, स्थलमंडल एवं विवर्तनिकी', [
          topic('earth-and-universe', 'Earth and Universe', 'पृथ्वी और ब्रह्मांड'),
          topic('latitude-longitude', 'Latitude and Longitude', 'अक्षांश और देशांतर'),
          topic('interior-of-earth', 'Interior of Earth', 'पृथ्वी की आंतरिक संरचना'),
          topic('rocks-and-minerals', 'Rocks and Minerals', 'चट्टानें और खनिज'),
          topic('plate-tectonics', 'Plate Tectonics', 'प्लेट विवर्तनिकी'),
        ]),
        chapter('india-physiography-climate', 'Physiography, Rivers & Climate', 'भू-आकृति, नदियाँ एवं जलवायु', [
          topic('mountains-and-plateaus', 'Mountains and Plateaus', 'पर्वत और पठार'),
          topic('rivers-drainage-systems', 'Rivers and Drainage Systems', 'नदियाँ और अपवाह तंत्र'),
          topic('indian-climate-monsoon', 'Indian Climate and Monsoon', 'भारतीय जलवायु और मानसून'),
          topic('indian-soils', 'Indian Soils', 'भारत की मृदा'),
          topic('natural-vegetation', 'Natural Vegetation', 'प्राकृतिक वनस्पति'),
        ]),
      ],
    },
    {
      id: 'economic-human-geo',
      title: { en: 'Economic & Human Geography', hi: 'आर्थिक एवं मानव भूगोल' },
      chapters: [
        chapter('india-resources-agri', 'Agriculture, Resources & Industries', 'कृषि, संसाधन एवं उद्योग', [
          topic('agriculture-cropping-patterns', 'Agriculture and Cropping Patterns', 'कृषि और फसल प्रारूप'),
          topic('irrigation', 'Irrigation', 'सिंचाई'),
          topic('minerals-energy-resources', 'Minerals and Energy Resources', 'खनिज और ऊर्जा संसाधन'),
          topic('industries-india', 'Industries', 'उद्योग'),
        ]),
        chapter('india-demo-infra', 'Demography, Transport & States', 'जनसांख्यिकी, परिवहन एवं राज्य', [
          topic('population-and-census', 'Population and Census', 'जनसंख्या और जनगणना'),
          topic('transport-communication', 'Transport and Communication', 'परिवहन और संचार'),
          topic('natural-disasters', 'Natural Disasters', 'प्राकृतिक आपदाएँ'),
          topic('indian-states-features', 'Indian States and Geographical Features', 'भारतीय राज्य और भौगोलिक विशेषताएँ'),
        ]),
      ],
    },
  ],
};

export const biharGeographySubject: Subject = {
  id: 'bihar-geography',
  code: 'BGEO',
  title: { en: 'Bihar Geography', hi: 'बिहार का भूगोल' },
  shortTitle: { en: 'Bihar Geo', hi: 'बिहार भूगोल' },
  description: {
    en: 'State-specific physical divisions, Ganga river system, floods & droughts, soils, agriculture, wildlife sanctuaries, districts, and Census 2011.',
    hi: 'बिहार के भौतिक विभाग, गंगा नदी तंत्र, बाढ़ व सूखा, मृदा, कृषि, वन्यजीव अभयारण्य, जिले और जनगणना से जुड़े महत्वपूर्ण तथ्य।',
  },
  icon: 'MapPinned',
  accentColor: '#15803D',
  sections: [
    {
      id: 'bihar-physical-geo',
      title: { en: 'Physical Geography of Bihar', hi: 'बिहार का भौतिक भूगोल' },
      chapters: [
        chapter('bihar-land-rivers', 'Location, Physiography & Rivers', 'स्थिति, भौतिक विभाग एवं नदियाँ', [
          topic('bihar-location-boundaries', 'Geographical Location and Boundaries', 'भौगोलिक स्थिति और सीमाएँ'),
          topic('bihar-physical-divisions', 'Physical Divisions of Bihar', 'बिहार के भौतिक विभाग'),
          topic('bihar-major-rivers', 'Major Rivers', 'प्रमुख नदियाँ'),
          topic('ganga-river-system-bihar', 'Ganga River System', 'गंगा नदी तंत्र'),
          topic('bihar-floods-droughts', 'Floods and Droughts', 'बाढ़ और सूखा'),
          topic('bihar-climate', 'Climate', 'जलवायु'),
          topic('bihar-soil-types', 'Soil Types', 'मृदा के प्रकार'),
        ]),
        chapter('bihar-nature-wildlife', 'Forests & Protected Areas', 'वन एवं संरक्षित क्षेत्र', [
          topic('bihar-forests-wildlife', 'Forests and Wildlife', 'वन और वन्यजीव'),
          topic('bihar-parks-sanctuaries', 'National Parks and Sanctuaries', 'राष्ट्रीय उद्यान और अभयारण्य'),
        ]),
      ],
    },
    {
      id: 'bihar-economic-geo',
      title: { en: 'Resources, Economy & Districts', hi: 'संसाधन, अर्थव्यवस्था एवं जिले' },
      chapters: [
        chapter('bihar-agri-resources', 'Agriculture, Irrigation & Minerals', 'कृषि, सिंचाई एवं खनिज', [
          topic('bihar-agriculture-crops', 'Agriculture and Crops', 'कृषि और फसलें'),
          topic('bihar-irrigation-projects', 'Irrigation Projects', 'सिंचाई परियोजनाएँ'),
          topic('bihar-minerals-resources', 'Minerals and Natural Resources', 'खनिज और प्राकृतिक संसाधन'),
          topic('bihar-industries', 'Industries', 'उद्योग'),
          topic('bihar-transport', 'Transport', 'परिवहन'),
        ]),
        chapter('bihar-admin-demo', 'Districts, Census & Key Sites', 'जिले, जनगणना एवं प्रमुख स्थल', [
          topic('bihar-districts-divisions', 'Districts and Divisions', 'जिले और प्रमंडल'),
          topic('bihar-population-census', 'Population and Census', 'जनसंख्या और जनगणना'),
          topic('bihar-geo-locations', 'Important Geographical Locations', 'प्रमुख भौगोलिक स्थल'),
        ]),
      ],
    },
  ],
};
