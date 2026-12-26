import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, KeyRound } from 'lucide-react';
import { api } from '@/services/api';

export const ForgotPasswordPage: React.FC = () => {
  const [step, setStep] = useState<'request' | 'reset' | 'done'>('request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    try {
      const res = await api.post('/auth/forgot-password', { email });
      setMessage(res.data.message);
      if (res.data.devResetToken) {
        setToken(res.data.devResetToken);
      }
      setStep('reset');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Backend server is not reachable.');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post('/auth/reset-password', { email, token, newPassword });
      setStep('done');
    } catch (err: any) {
      setError(err?.response?.data?.error || 'Reset failed. Check token and password.');
    }
  };

  return (
    <div className="mx-auto max-w-md py-6">
      <div className="pz-card p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EBF2FA] text-[#1E3A6E]">
            <KeyRound className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-[#0F2547] dark:text-white">
              Forgot Password
            </h1>
            <p className="text-xs text-slate-500">Reset your BPSC PrepZone account securely</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {error}
          </div>
        )}
        {message && step === 'reset' && (
          <div className="mb-4 rounded-xl border border-blue-200 bg-[#EBF2FA] p-3 text-xs text-[#0F2547]">
            {message}
          </div>
        )}

        {step === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your registered email"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#E86C1A] py-2.5 text-sm font-bold text-white hover:bg-[#D65B12]"
            >
              Generate Reset Token
            </button>
          </form>
        )}

        {step === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Reset token"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#0F2547] py-2.5 text-sm font-bold text-white hover:bg-[#1E3A6E]"
            >
              Reset Password
            </button>
          </form>
        )}

        {step === 'done' && (
          <div className="py-4 text-center">
            <CheckCircle2 className="mx-auto mb-2 h-10 w-10 text-emerald-500" />
            <p className="text-sm font-bold text-[#0F2547] dark:text-white">
              Password updated successfully!
            </p>
            <Link
              to="/login"
              className="mt-4 inline-block rounded-xl bg-[#E86C1A] px-5 py-2 text-xs font-bold text-white"
            >
              Proceed to Login
            </Link>
          </div>
        )}

        <Link
          to="/login"
          className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0F2547]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Login
        </Link>
      </div>
    </div>
  );
};
