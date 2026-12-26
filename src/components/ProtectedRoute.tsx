import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, apiOnline } = useAuth();

  if (loading) {
    return (
      <div className="pz-card mx-auto max-w-md p-10 text-center text-sm text-slate-500">
        Verifying administrator session...
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="pz-card mx-auto max-w-lg p-8 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          {user ? <ShieldAlert className="h-6 w-6" /> : <Lock className="h-6 w-6" />}
        </div>
        <h2 className="text-lg font-extrabold text-[#0F2547] dark:text-white">
          Administrator Access Required
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
          {user
            ? 'Your account does not have administrator privileges. Admin functions are strictly protected.'
            : apiOnline === false
            ? 'Start the Node.js + MongoDB backend (see server/.env.example) and sign in with an administrator account to access the Admin Dashboard.'
            : 'Please log in with an authorized administrator account to manage questions, PYQs, syllabus, users, and reports.'}
        </p>
        <div className="mt-5 flex justify-center gap-2">
          <Link
            to="/login"
            className="rounded-xl bg-[#0F2547] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1E3A6E] dark:bg-[#E86C1A]"
          >
            Go to Login
          </Link>
          <Link
            to="/"
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
          >
            Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
