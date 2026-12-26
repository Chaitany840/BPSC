import React from 'react';
import { Info } from 'lucide-react';
import { Language } from '@/types';

export const SyllabusDisclaimer: React.FC<{ lang: Language; compact?: boolean }> = ({
  lang,
  compact = false,
}) => (
  <div
    className={`flex items-start gap-2.5 rounded-xl border border-blue-200/80 bg-[#EBF2FA]/80 text-[#0F2547] dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-100 ${
      compact ? 'px-3 py-2 text-xs' : 'px-4 py-3 text-xs sm:text-sm'
    }`}
  >
    <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2B5094] dark:text-blue-400" />
    <p className="leading-relaxed">
      {lang === 'hi' ? (
        <>
          <strong>पाठ्यक्रम सूचना:</strong> यह एक व्यापक तैयारी विषय-संरचना है। कृपया विषय कवरेज को
          लागू आधिकारिक बीपीएससी (BPSC) अधिसूचना और पाठ्यक्रम से सत्यापित करें; प्रत्येक उप-विषय को
          आधिकारिक स्वतंत्र पाठ्यक्रम शीर्षक न मानें।
        </>
      ) : (
        <>
          <strong>Syllabus Note:</strong> This is a comprehensive preparation topic structure.
          Validate topic coverage against the applicable official BPSC notification and syllabus.
          Individual subtopics are organized for structured study and not represented as official
          standalone syllabus headings.
        </>
      )}
    </p>
  </div>
);
