import React from 'react';
import { CheckCircle2, Clock, Layers, Lock } from 'lucide-react';
import { useApp } from '@/context/AppContext';

export const RoadmapPage: React.FC = () => {
  const { prefs } = useApp();
  const lang = prefs.language;

  const phases = [
    {
      id: 'phase-1',
      status: 'completed',
      badge: { en: 'LIVE • ACTIVE', hi: 'सक्रिय • पूर्ण' },
      title: { en: 'Phase 1: Core Practice Platform', hi: 'फेज़ 1: मुख्य अभ्यास मंच' },
      items: [
        { en: 'Responsive Navy & Saffron EdTech Dashboard with KPIs & Recharts', hi: 'KPI और Recharts सहित डैशबोर्ड' },
        { en: 'Complete 12-Subject BPSC Syllabus Hierarchy (Subject → Section → Chapter → Topic)', hi: '12 विषयों का संपूर्ण पाठ्यक्रम पदानुक्रम' },
        { en: '240+ Bilingual (English & Hindi Devanagari) Verified MCQs with Option-wise Explanations', hi: '240+ द्विभाषी MCQ एवं सभी विकल्पों की व्याख्या' },
        { en: 'Instant Practice & Exam Practice Modes with Question Palette & Timer', hi: 'इंस्टेंट और एग्जाम प्रैक्टिस मोड, पैलेट व टाइमर' },
        { en: 'Difficulty Selection (Beginner, Intermediate, Advanced)', hi: 'कठिनाई स्तर चयन (प्रारंभिक, मध्यम, उन्नत)' },
        { en: 'Dedicated Current Affairs View (separate from Static GK) with dates & sources', hi: 'तिथि व स्रोत सहित पृथक समसामयिकी अनुभाग' },
        { en: 'Light/Dark Mode, Language Toggle, Question Reporting & localStorage Persistence', hi: 'डार्क/लाइट मोड, भाषा स्विच, रिपोर्ट व स्थानीय डेटा बचत' },
      ],
    },
    {
      id: 'phase-2',
      status: 'completed',
      badge: { en: 'LIVE • ACTIVE', hi: 'सक्रिय • पूर्ण' },
      title: { en: 'Phase 2: PYQs, Mock Tests & Analytics', hi: 'फेज़ 2: PYQ, मॉक टेस्ट एवं विश्लेषण' },
      items: [
        { en: 'Verified Previous Year Questions (69th, 70th, 71st BPSC)', hi: 'सत्यापित पूर्व वर्ष प्रश्न (69वीं, 70वीं, 71वीं BPSC)' },
        { en: 'Full-Length, Subject-wise, Mini & Advanced Mock Test Engine with Negative Marking', hi: 'नकारात्मक अंकन सहित मॉक टेस्ट प्रणाली' },
        { en: 'Detailed Test Result Breakdown & Attempt Comparisons', hi: 'विस्तृत परिणाम एवं तुलनात्मक विश्लेषण' },
        { en: 'Expanded Performance Analytics Dashboard', hi: 'विस्तृत प्रदर्शन विश्लेषण डैशबोर्ड' },
        { en: 'Bookmarks, Saved Questions & Revision Mode', hi: 'बुकमार्क, सहेजे गए प्रश्न और रिवीजन मोड' },
        { en: 'Structured Daily Practice Challenge Sets', hi: 'दैनिक अभ्यास चुनौती सेट' },
      ],
    },
    {
      id: 'phase-3',
      status: 'completed',
      badge: { en: 'LIVE • ACTIVE', hi: 'सक्रिय • पूर्ण' },
      title: { en: 'Phase 3: Backend, Auth, Admin & AI', hi: 'फेज़ 3: बैकएंड, प्रमाणीकरण, एडमिन व AI' },
      items: [
        { en: 'Node.js, Express.js & MongoDB Atlas REST APIs', hi: 'Node.js, Express व MongoDB Atlas APIs' },
        { en: 'JWT Authentication, bcrypt & HTTP-only Cookies', hi: 'JWT प्रमाणीकरण व सुरक्षित खाते' },
        { en: 'Protected Admin Panel (CRUD, CSV Upload, Reported Issues Review)', hi: 'सुरक्षित एडमिन डैशबोर्ड व CSV अपलोड' },
        { en: 'Rule-based AI Performance Recommendation Engine (LLM-ready)', hi: 'प्रदर्शन-आधारित AI अनुशंसा प्रणाली' },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EBF2FA] px-3 py-1 text-xs font-semibold text-[#1E3A6E] dark:bg-blue-950/60 dark:text-blue-300">
          <Layers className="h-3.5 w-3.5" />
          DEVELOPMENT_STATUS.md
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#0F2547] dark:text-white sm:text-3xl">
          {lang === 'hi' ? 'विकास चरण रोडमैप' : 'Three-Phase Development Roadmap'}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          {lang === 'hi'
            ? 'बीपीएससी प्रेपज़ोन का निर्माण अनुमोदित तीन चरणों में किया जा रहा है।'
            : 'BPSC PrepZone is strictly delivered in three verified phases. Phase 2 and Phase 3 begin only after explicit sign-off.'}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        {phases.map((p) => {
          const isLive = p.status === 'completed';
          return (
            <div
              key={p.id}
              className={`pz-card flex flex-col p-6 ${
                isLive ? 'border-emerald-300 ring-1 ring-emerald-200 dark:border-emerald-700/70' : ''
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                    isLive
                      ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  {isLive ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : p.status === 'upcoming' ? (
                    <Clock className="h-3 w-3" />
                  ) : (
                    <Lock className="h-3 w-3" />
                  )}
                  {p.badge[lang]}
                </span>
              </div>

              <h2 className="text-lg font-bold text-[#0F2547] dark:text-white">{p.title[lang]}</h2>

              <ul className="mt-4 space-y-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                {p.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span
                      className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                        isLive ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-600'
                      }`}
                    />
                    <span className={lang === 'hi' ? 'font-hi' : ''}>{item[lang]}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </div>
  );
};
