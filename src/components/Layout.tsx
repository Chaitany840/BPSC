import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  Bookmark,
  BookOpen,
  Brain,
  CalendarCheck,
  CheckCircle2,
  FileCheck2,
  FileText,
  Flame,
  GraduationCap,
  History,
  Languages,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  Newspaper,
  RefreshCw,
  Shield,
  ShieldCheck,
  Sun,
  Target,
  User,
  Video,
  X,
} from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useAuth } from '@/context/AuthContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { prefs, userState, toggleTheme, setLanguage, todayAttemptCount } = useApp();
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const lang = prefs.language;

  const navItems = [
    {
      to: '/',
      icon: LayoutDashboard,
      label: { en: 'Dashboard', hi: 'डैशबोर्ड' },
    },
    {
      to: '/subjects',
      icon: BookOpen,
      label: { en: 'Subject-wise Practice', hi: 'विषय-वार अभ्यास' },
    },
    {
      to: '/pyqs',
      icon: FileText,
      label: { en: 'Previous Year Questions', hi: 'पिछले वर्षों के प्रश्न' },
    },
    {
      to: '/mock-tests',
      icon: FileCheck2,
      label: { en: 'Mock Tests', hi: 'मॉक टेस्ट' },
    },
    {
      to: '/daily-practice',
      icon: CalendarCheck,
      label: { en: 'Daily Practice', hi: 'दैनिक अभ्यास' },
    },
    {
      to: '/bookmarks',
      icon: Bookmark,
      label: { en: 'Bookmarks', hi: 'बुकमार्क' },
    },
    {
      to: '/revision',
      icon: RefreshCw,
      label: { en: 'Revision Mode', hi: 'रिवीजन मोड' },
    },
    {
      to: '/analytics',
      icon: BarChart3,
      label: { en: 'Performance Analytics', hi: 'प्रदर्शन विश्लेषण' },
    },
    {
      to: '/recommendations',
      icon: Brain,
      label: { en: 'AI Recommendations', hi: 'AI अनुशंसाएँ' },
    },
    {
      to: '/current-affairs',
      icon: Newspaper,
      label: { en: 'Current Affairs', hi: 'समसामयिकी' },
    },
    {
      to: '/profile',
      icon: User,
      label: { en: 'My Profile', hi: 'मेरी प्रोफ़ाइल' },
    },
    {
      to: '/history',
      icon: History,
      label: { en: 'Practice History', hi: 'अभ्यास इतिहास' },
    },
    {
      to: '/roadmap',
      icon: Layers,
      label: { en: 'Phase Roadmap', hi: 'विकास चरण' },
    },
    ...(user?.role === 'admin'
      ? [
          {
            to: '/admin',
            icon: ShieldCheck,
            label: { en: 'Admin Dashboard', hi: 'एडमिन डैशबोर्ड' },
          },
        ]
      : []),
  ];

  const isDaroga = location.pathname.startsWith('/daroga');

  const darogaNavItems = [
    { to: '/daroga/dashboard', icon: LayoutDashboard, label: { en: 'Daroga Dashboard', hi: 'दरोगा डैशबोर्ड' } },
    { to: '/daroga/syllabus', icon: BookOpen, label: { en: 'Daroga Syllabus', hi: 'दरोगा पाठ्यक्रम' } },
    { to: '/daroga/classroom', icon: Video, label: { en: 'AI Classroom', hi: 'AI क्लासरूम' } },
    { to: '/daroga/practice', icon: Target, label: { en: 'MCQ Practice', hi: 'MCQ अभ्यास' } },
    { to: '/daroga/pyq', icon: FileText, label: { en: 'Daroga PYQs', hi: 'दरोगा PYQ' } },
    { to: '/daroga/mock-tests', icon: FileCheck2, label: { en: 'Mock Tests (+2/-0.2)', hi: 'मॉक टेस्ट (+2/-0.2)' } },
    { to: '/daroga/bookmarks', icon: Bookmark, label: { en: 'Bookmarks & Revision', hi: 'बुकमार्क व रिवीज़न' } },
    { to: '/daroga/physical', icon: Activity, label: { en: 'Physical (PST/PET)', hi: 'शारीरिक (PST/PET)' } },
    { to: '/daroga/analytics', icon: BarChart3, label: { en: 'Daroga Analytics', hi: 'प्रदर्शन विश्लेषण' } },
    { to: '/profile', icon: User, label: { en: 'My Profile', hi: 'मेरी प्रोफ़ाइल' } },
    ...(user?.role === 'admin'
      ? [{ to: '/admin', icon: ShieldCheck, label: { en: 'Admin Dashboard', hi: 'एडमिन डैशबोर्ड' } }]
      : []),
  ];

  const activeNavItems = isDaroga ? darogaNavItems : navItems;

  const isNavActive = (to: string) => {
    if (to === '/') return location.pathname === '/' || location.pathname === '/bpsc';
    return location.pathname.startsWith(to);
  };

  const targetPct = Math.min(100, Math.round((todayAttemptCount / userState.dailyTarget) * 100));

  return (
    <div className="flex min-h-screen bg-[#F5F7FA] text-[#0B1B33] dark:bg-[#071224] dark:text-[#EDF2FA]">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#071224]/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#0F2547] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <NavLink
            to="/"
            onClick={() => setSidebarOpen(false)}
            className="flex items-center gap-3"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#E86C1A] to-[#F28838] shadow-lg shadow-[#E86C1A]/25">
              <GraduationCap className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-lg font-extrabold leading-tight tracking-tight">
                BPSC <span className="text-[#F28838]">PrepZone</span>
              </div>
              <div className="text-[11px] font-medium text-blue-200/80">
                {lang === 'hi' ? 'पूर्ण मंच • फेज़ 1–3' : 'Full Platform • Phase 1–3'}
              </div>
            </div>
          </NavLink>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-blue-200 hover:bg-white/10 lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Exam Switcher */}
        <div className="border-b border-white/10 px-3 py-3">
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-black/20 p-1">
            <NavLink
              to="/"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold transition ${
                !isDaroga ? 'bg-[#E86C1A] text-white shadow' : 'text-blue-200 hover:text-white'
              }`}
            >
              <GraduationCap className="h-3.5 w-3.5" /> BPSC
            </NavLink>
            <NavLink
              to="/daroga/dashboard"
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-bold transition ${
                isDaroga ? 'bg-violet-600 text-white shadow' : 'text-blue-200 hover:text-white'
              }`}
            >
              <Shield className="h-3.5 w-3.5" /> Daroga
            </NavLink>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4">
          <div className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-blue-200/60">
            {isDaroga
              ? lang === 'hi'
                ? 'बिहार दरोगा अकादमी'
                : 'Bihar Daroga Academy'
              : lang === 'hi'
              ? 'अध्ययन केंद्र'
              : 'Practice Hub'}
          </div>
          {activeNavItems.map((item) => {
            const Icon = item.icon;
            const active = isNavActive(item.to);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? 'bg-[#E86C1A] text-white shadow-md shadow-[#E86C1A]/25'
                    : 'text-blue-100/85 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4.5 w-4.5 shrink-0" />
                <span className={lang === 'hi' ? 'font-hi' : ''}>{item.label[lang]}</span>
              </NavLink>
            );
          })}

          {/* Phase 1 Status Pill Box */}
          <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-3.5">
            <div className="flex items-center justify-between text-xs font-semibold text-blue-100">
              <span className="flex items-center gap-1.5">
                <Target className="h-3.5 w-3.5 text-[#F28838]" />
                {lang === 'hi' ? 'दैनिक लक्ष्य' : 'Daily Target'}
              </span>
              <span className="text-[#F28838]">
                {todayAttemptCount}/{userState.dailyTarget}
              </span>
            </div>
            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E86C1A] to-[#F28838] transition-all duration-500"
                style={{ width: `${targetPct}%` }}
              />
            </div>
            <div className="mt-2 flex items-center gap-1.5 text-[11px] text-blue-200/80">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
              <span>
                {targetPct >= 100
                  ? lang === 'hi'
                    ? 'आज का लक्ष्य पूर्ण!'
                    : 'Daily target achieved!'
                  : lang === 'hi'
                  ? `${userState.dailyTarget - todayAttemptCount} प्रश्न शेष`
                  : `${userState.dailyTarget - todayAttemptCount} questions left today`}
              </span>
            </div>
          </div>
        </nav>

        {/* Footer Info */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-[#0B1B33] p-3 text-xs">
            <div className="font-semibold text-white">{userState.targetExam}</div>
            <div className="mt-0.5 text-[11px] text-blue-200/75">
              {lang === 'hi'
                ? 'प्रगति आपके ब्राउज़र में सुरक्षित सहेजी जाती है।'
                : 'Progress auto-saved locally (Phase 1 & 2)'}
            </div>
          </div>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/90 px-4 backdrop-blur-md dark:border-slate-800 dark:bg-[#0B1B33]/90 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-xl border border-slate-200 p-2 text-[#0F2547] hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 lg:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden sm:block">
              <div className="text-sm font-bold text-[#0F2547] dark:text-white">
                {lang === 'hi' ? 'बिहार लोक सेवा आयोग तैयारी मंच' : 'Bihar Public Service Commission Prep'}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {lang === 'hi'
                  ? '12 विषय • द्विभाषी MCQ अभ्यास • विस्तृत व्याख्या'
                  : '12 Subjects • Bilingual MCQ Practice • Detailed Explanations'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Streak pill */}
            <div className="flex items-center gap-1.5 rounded-full border border-[#E86C1A]/25 bg-[#FFF5ED] px-3 py-1.5 text-xs font-bold text-[#B84A0B] dark:border-[#E86C1A]/40 dark:bg-[#E86C1A]/15 dark:text-[#F28838]">
              <Flame className="h-3.5 w-3.5 fill-current" />
              <span>
                {userState.streakDays} {lang === 'hi' ? 'दिन' : 'd'}
              </span>
            </div>

            {/* Language Switcher */}
            <div className="flex items-center rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  lang === 'en'
                    ? 'bg-[#0F2547] text-white shadow-sm dark:bg-[#E86C1A]'
                    : 'text-slate-600 hover:text-[#0F2547] dark:text-slate-300'
                }`}
              >
                <Languages className="h-3.5 w-3.5" />
                EN
              </button>
              <button
                type="button"
                onClick={() => setLanguage('hi')}
                className={`rounded-lg px-2.5 py-1 font-hi text-xs font-semibold transition ${
                  lang === 'hi'
                    ? 'bg-[#0F2547] text-white shadow-sm dark:bg-[#E86C1A]'
                    : 'text-slate-600 hover:text-[#0F2547] dark:text-slate-300'
                }`}
              >
                हिंदी
              </button>
            </div>

            {/* Dark/Light toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-[#0F2547] transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
              aria-label="Toggle theme"
              title={prefs.theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {prefs.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>

        {/* Compact Footer */}
        <footer className="border-t border-slate-200/80 bg-white/70 px-6 py-3.5 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-[#0B1B33]/60 dark:text-slate-400">
          © {new Date().getFullYear()} <strong>BPSC PrepZone</strong> •{' '}
          {lang === 'hi'
            ? 'गंभीर बीपीएससी अभ्यर्थियों के लिए निर्मित • फेज़ 1, 2 और 3 पूर्ण'
            : 'Built for Serious BPSC Aspirants • Complete Phase 1, 2 & 3 Platform'}
        </footer>
      </div>
    </div>
  );
};
