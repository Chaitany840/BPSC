import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AlertTriangle, CheckCircle2, X } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { api } from '@/services/api';

const reportSchema = z.object({
  reason: z.enum(['incorrect_answer', 'typo', 'explanation_issue', 'translation', 'other']),
  details: z.string().trim().min(10, 'Please describe the issue in at least 10 characters.'),
});

type ReportFormValues = z.infer<typeof reportSchema>;

interface ReportQuestionModalProps {
  questionId: string;
  open: boolean;
  onClose: () => void;
}

export const ReportQuestionModal: React.FC<ReportQuestionModalProps> = ({
  questionId,
  open,
  onClose,
}) => {
  const { prefs, submitQuestionReport } = useApp();
  const lang = prefs.language;
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReportFormValues>({
    resolver: zodResolver(reportSchema),
    defaultValues: { reason: 'incorrect_answer', details: '' },
  });

  if (!open) return null;

  const onSubmit = async (data: ReportFormValues) => {
    submitQuestionReport({
      questionId,
      reason: data.reason,
      details: data.details,
    });
    // Best-effort sync to backend API when online
    try {
      await api.post('/reports', {
        questionCode: questionId,
        reason: data.reason,
        details: data.details,
      });
    } catch {
      // Local copy already persisted safely
    }
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      reset();
      onClose();
    }, 1200);
  };

  const handleClose = () => {
    setSubmitted(false);
    reset();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#071224]/60 p-4 backdrop-blur-sm">
      <div className="pz-card relative w-full max-w-md p-6 shadow-2xl">
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        {submitted ? (
          <div className="flex flex-col items-center py-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-[#0B1B33] dark:text-white">
              {lang === 'hi' ? 'रिपोर्ट दर्ज की गई' : 'Report Saved'}
            </h3>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {lang === 'hi'
                ? 'आपकी प्रतिक्रिया समीक्षा के लिए स्थानीय रूप से सहेजी गई है।'
                : 'Your report has been saved locally for review in the Admin Panel (Phase 3).'}
            </p>
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#0B1B33] dark:text-white">
                  {lang === 'hi' ? 'प्रश्न रिपोर्ट करें' : 'Report Question'}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">ID: {questionId}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? 'समस्या का प्रकार' : 'Issue Type'}
                </label>
                <select
                  {...register('reason')}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B1B33] focus:border-[#1E3A6E] focus:outline-none focus:ring-2 focus:ring-[#1E3A6E]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="incorrect_answer">
                    {lang === 'hi' ? 'गलत उत्तर कुंजी' : 'Incorrect answer key'}
                  </option>
                  <option value="explanation_issue">
                    {lang === 'hi' ? 'व्याख्या में त्रुटि' : 'Factual issue in explanation'}
                  </option>
                  <option value="translation">
                    {lang === 'hi' ? 'हिंदी/अंग्रेजी अनुवाद त्रुटि' : 'Hindi / English translation issue'}
                  </option>
                  <option value="typo">
                    {lang === 'hi' ? 'वर्तनी या टाइपिंग त्रुटि' : 'Typo or formatting error'}
                  </option>
                  <option value="other">{lang === 'hi' ? 'अन्य' : 'Other'}</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {lang === 'hi' ? 'विवरण' : 'Details'}
                </label>
                <textarea
                  rows={3}
                  {...register('details')}
                  placeholder={
                    lang === 'hi'
                      ? 'कृपया त्रुटि और संदर्भ स्रोत लिखें...'
                      : 'Describe the issue and share a reference if available...'
                  }
                  className="w-full resize-none rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-[#0B1B33] focus:border-[#1E3A6E] focus:outline-none focus:ring-2 focus:ring-[#1E3A6E]/20 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                {errors.details && (
                  <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                    {errors.details.message}
                  </p>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClose}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  {lang === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#E86C1A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#D65B12]"
                >
                  {lang === 'hi' ? 'रिपोर्ट भेजें' : 'Submit Report'}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
