import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Languages,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
  User,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';
import { computeOverallStats, formatDuration } from '@/utils/format';

export const ProfilePage: React.FC = () => {
  const { user, logout, updateProfile, apiOnline } = useAuth();
  const {
    prefs,
    userState,
    toggleTheme,
    setLanguage,
    updateDailyTarget,
    resetToDemoData,
    clearAllProgress,
  } = useApp();
  const lang = prefs.language;

  const overall = computeOverallStats(userState.attempts);
  const [name, setName] = useState(user?.name ?? userState.studentName);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavedMsg(null);
    if (user) {
      await updateProfile({
        name,
        preferredLanguage: prefs.language,
        dailyTarget: userState.dailyTarget,
      });
      setSavedMsg('Cloud profile updated.');
    } else {
      setSavedMsg('Preferences saved locally.');
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-[#0F2547] to-[#1E3A6E] p-6 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E86C1A]">
              <User className="h-7 w-7 text-white" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-extrabold sm:text-2xl">
                  {user?.name ?? userState.studentName}
                </h1>
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
                  {user ? user.role : 'Local Mode'}
                </span>
              </div>
              <p className="text-xs text-blue-200">
                {user?.email ?? `${userState.targetExam} • Browser-persisted session`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-xs font-extrabold text-[#0F2547]"
              >
                <ShieldCheck className="h-4 w-4" />
                Admin Panel
              </Link>
            )}
            {user ? (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 rounded-xl bg-white/15 px-4 py-2 text-xs font-bold hover:bg-white/25"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E86C1A] px-4 py-2 text-xs font-bold text-white hover:bg-[#D65B12]"
              >
                <LogIn className="h-4 w-4" />
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Stats Strip */}
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
        <Stat label={lang === 'hi' ? 'हल प्रश्न' : 'Attempted'} value={String(overall.total)} />
        <Stat label={lang === 'hi' ? 'सटीकता' : 'Accuracy'} value={`${overall.accuracy}%`} />
        <Stat label={lang === 'hi' ? 'मॉक टेस्ट' : 'Mocks Taken'} value={String(userState.mockResults.length)} />
        <Stat label={lang === 'hi' ? 'अध्ययन समय' : 'Study Time'} value={formatDuration(userState.totalStudySeconds, lang)} />
      </div>

      {/* Settings Form */}
      <form onSubmit={handleSave} className="pz-card space-y-5 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'प्रोफ़ाइल और प्राथमिकताएँ' : 'Profile & Preferences'}
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
              apiOnline
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
            }`}
          >
            {apiOnline ? 'API Connected' : 'Local Preview Mode'}
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Display Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!user}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
              Daily Practice Target
            </label>
            <select
              value={userState.dailyTarget}
              onChange={(e) => updateDailyTarget(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              {[20, 30, 50, 100].map((v) => (
                <option key={v} value={v}>
                  {v} Questions / Day
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setLanguage(lang === 'en' ? 'hi' : 'en')}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-[#0F2547] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Languages className="h-4 w-4 text-[#E86C1A]" />
            Language: {lang === 'en' ? 'English' : 'हिंदी'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-[#0F2547] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {prefs.theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4 text-amber-400" />}
            Theme: {prefs.theme === 'light' ? 'Light' : 'Dark'}
          </button>
        </div>

        {savedMsg && (
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
            <CheckCircle2 className="h-4 w-4" /> {savedMsg}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={resetToDemoData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reload Demo Data
            </button>
            <button
              type="button"
              onClick={clearAllProgress}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear Local Data
            </button>
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#E86C1A] px-5 py-2 text-xs font-bold text-white hover:bg-[#D65B12]"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
};

const Stat: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="pz-card p-4 text-center">
    <div className="text-xl font-extrabold text-[#0F2547] dark:text-white">{value}</div>
    <div className="mt-0.5 text-[11px] font-medium text-slate-500">{label}</div>
  </div>
);
