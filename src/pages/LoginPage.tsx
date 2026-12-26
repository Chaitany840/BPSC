import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertCircle, GraduationCap, LogIn, ServerOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useApp } from '@/context/AppContext';

const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginValues = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const { login, apiOnline, refreshBackendStatus } = useAuth();
  const { prefs } = useApp();
  const lang = prefs.language;
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data: LoginValues) => {
    setServerError(null);
    setSubmitting(true);
    try {
      const user = await login(data.email, data.password);
      navigate(user.role === 'admin' ? '/admin' : '/profile');
    } catch (err: any) {
      setServerError(
        err?.response?.data?.error ||
          'Unable to connect to authentication server. Ensure the backend is running.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col gap-5 py-4">
      <div className="pz-card overflow-hidden">
        <div className="bg-gradient-to-br from-[#0F2547] to-[#1E3A6E] px-6 py-6 text-center text-white">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E86C1A]">
            <GraduationCap className="h-7 w-7 text-white" />
          </div>
          <h1 className="text-xl font-extrabold">
            {lang === 'hi' ? 'BPSC PrepZone में लॉग इन करें' : 'Sign in to BPSC PrepZone'}
          </h1>
          <p className="mt-1 text-xs text-blue-200">
            {lang === 'hi'
              ? 'अपनी प्रगति, मॉक परिणाम और बुकमार्क क्लाउड में सिंक करें।'
              : 'Sync your progress, mock test results, and bookmarks across devices.'}
          </p>
        </div>

        <div className="space-y-4 p-6">
          {apiOnline === false && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/40 dark:text-amber-200">
              <ServerOff className="mt-0.5 h-4 w-4 shrink-0" />
              <div>
                <strong>Backend API Offline</strong>
                <p className="mt-0.5">
                  Copy <code>server/.env.example</code> to <code>server/.env</code> with your MongoDB
                  Atlas URI, then run <code>npm run dev</code> inside <code>server/</code>.
                </p>
                <button
                  type="button"
                  onClick={() => refreshBackendStatus()}
                  className="mt-1.5 font-bold underline"
                >
                  Retry Connection
                </button>
              </div>
            </div>
          )}

          {serverError && (
            <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs font-medium text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0" />
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-500">
                Email
              </label>
              <input
                type="email"
                {...register('email')}
                placeholder="aspirant@example.com"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              {errors.email && (
                <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
              )}
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-[#1E3A6E] hover:underline dark:text-[#F28838]"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                {...register('password')}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#E86C1A] py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-[#D65B12] disabled:opacity-50"
            >
              <LogIn className="h-4 w-4" />
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p className="pt-2 text-center text-xs text-slate-500">
            New to BPSC PrepZone?{' '}
            <Link to="/register" className="font-bold text-[#0F2547] hover:underline dark:text-[#F28838]">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
