import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, Shield } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { QUESTION_BANK } from '@/data/questions';
import { DAROGA_QUESTION_BANK } from '@/data/daroga';
import { DAROGA_SYLLABUS } from '@/data/daroga/syllabus';

export const ExamSwitchCards: React.FC = () => {
  const { prefs } = useApp();
  const lang = prefs.language;

  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="flex flex-col justify-between rounded-2xl border border-[#0F2547]/15 bg-gradient-to-br from-[#0F2547] to-[#1E3A6E] p-5 text-white shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-200">
            <GraduationCap className="h-3.5 w-3.5" /> BPSC
          </div>
          <h2 className="mt-2.5 text-lg font-extrabold">
            {lang === 'hi' ? 'BPSC तैयारी (सिविल सेवा)' : 'BPSC Preparation (CCE)'}
          </h2>
          <p className="mt-1 text-xs text-blue-100/90">
            {lang === 'hi'
              ? `12 विषय • 411 टॉपिक • ${QUESTION_BANK.length} द्विभाषी MCQ • PYQ व मॉक टेस्ट`
              : `12 Subjects • 411 Topics • ${QUESTION_BANK.length} Bilingual MCQs • PYQs & Mocks`}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/subjects" className="inline-flex items-center gap-1 rounded-xl bg-[#E86C1A] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#D65B12]">
            {lang === 'hi' ? 'तैयारी जारी रखें' : 'Continue BPSC'} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/bpsc/syllabus" className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20">
            {lang === 'hi' ? 'पाठ्यक्रम' : 'Syllabus'}
          </Link>
        </div>
      </div>

      <div className="flex flex-col justify-between rounded-2xl border border-violet-500/20 bg-gradient-to-br from-[#2E1065] to-[#6D28D9] p-5 text-white shadow-sm">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-violet-100">
            <Shield className="h-3.5 w-3.5" /> BPSSC SI • NEW
          </div>
          <h2 className="mt-2.5 text-lg font-extrabold">
            {lang === 'hi' ? 'बिहार दरोगा (SI) अकादमी' : 'Bihar Daroga (Police SI) Academy'}
          </h2>
          <p className="mt-1 text-xs text-violet-100/90">
            {lang === 'hi'
              ? `${DAROGA_SYLLABUS.length} विषय • ${DAROGA_QUESTION_BANK.length} MCQ • +2/-0.2 मॉक • AI क्लासरूम व PET ट्रैकर`
              : `${DAROGA_SYLLABUS.length} Subjects • ${DAROGA_QUESTION_BANK.length} MCQs • +2/-0.2 Mocks • AI Classroom & PET Tracker`}
          </p>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/daroga/dashboard" className="inline-flex items-center gap-1 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-[#4C1D95] hover:bg-violet-50">
            {lang === 'hi' ? 'दरोगा अकादमी खोलें' : 'Open Daroga Academy'} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <Link to="/daroga/syllabus" className="rounded-xl border border-white/25 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/20">
            {lang === 'hi' ? 'पाठ्यक्रम' : 'Syllabus'}
          </Link>
        </div>
      </div>
    </section>
  );
};
