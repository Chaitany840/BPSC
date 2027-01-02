import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  Download,
  FileCheck2,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from 'lucide-react';
import { api } from '@/services/api';
import { SUBJECTS } from '@/data/syllabus';
import { DAROGA_LESSONS } from '@/data/daroga/lessons';
import { VisualQualityPanel } from '@/components/admin/VisualQualityPanel';
import { VideoProductionWorkspace } from '@/components/admin/VideoProductionWorkspace';
import { useAuth } from '@/context/AuthContext';

interface AdminStats {
  users: number;
  questions: number;
  pyqs: number;
  mockTests: number;
  openReports: number;
  totalAttempts: number;
}

const inputCls =
  'rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-[#0B1B33] focus:border-[#1E3A6E] focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white';

export const AdminDashboardPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [tab, setTab] = useState<
    'overview' | 'questions' | 'manage' | 'csv' | 'syllabus' | 'users' | 'reports' | 'mocks' | 'lessons'
  >('overview');
  const [dbLessons, setDbLessons] = useState<any[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [dbQuestions, setDbQuestions] = useState<any[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [qForm, setQForm] = useState({
    questionCode: '',
    subjectId: SUBJECTS[0].id,
    sectionId: SUBJECTS[0].sections[0].id,
    chapterId: SUBJECTS[0].sections[0].chapters[0].id,
    topicId: SUBJECTS[0].sections[0].chapters[0].topics[0].id,
    difficulty: 'intermediate',
    category: 'original',
    qEn: '',
    qHi: '',
    optA: '',
    optB: '',
    optC: '',
    optD: '',
    correctOption: 'A',
    expEn: '',
    sourceRef: '',
  });

  const [subForm, setSubForm] = useState({
    slug: '',
    code: '',
    titleEn: '',
    titleHi: '',
    descEn: '',
  });

  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [mockTitle, setMockTitle] = useState('');
  const [mockType, setMockType] = useState<'mini' | 'subject' | 'full' | 'advanced'>('mini');
  const [mockCount, setMockCount] = useState(20);
  const [mockDuration, setMockDuration] = useState(20);

  const selectedSubject = SUBJECTS.find((s) => s.id === qForm.subjectId) ?? SUBJECTS[0];
  const selectedSection =
    selectedSubject.sections.find((s) => s.id === qForm.sectionId) ?? selectedSubject.sections[0];
  const selectedChapter =
    selectedSection.chapters.find((c) => c.id === qForm.chapterId) ?? selectedSection.chapters[0];

  const loadData = async () => {
    try {
      const [sRes, uRes, rRes, qRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/reports'),
        api.get('/questions?limit=100'),
      ]);
      setStats(sRes.data);
      setUsers(uRes.data.users || []);
      setReports(rRes.data.reports || []);
      setDbQuestions(qRes.data.questions || []);
      api
        .get('/ai/lessons?examId=BIHAR_DAROGA')
        .then((lRes) => setDbLessons(lRes.data?.lessons || []))
        .catch(() => setDbLessons([]));
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'Failed to load admin data.' });
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetQForm = () => {
    setEditingQuestionId(null);
    setQForm((prev) => ({
      ...prev,
      questionCode: '',
      qEn: '',
      qHi: '',
      optA: '',
      optB: '',
      optC: '',
      optD: '',
      expEn: '',
      sourceRef: '',
    }));
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const payload = {
      questionCode: qForm.questionCode,
      subjectId: qForm.subjectId,
      sectionId: qForm.sectionId,
      chapterId: qForm.chapterId,
      topicId: qForm.topicId,
      difficulty: qForm.difficulty,
      category: qForm.category,
      questionText: { en: qForm.qEn, hi: qForm.qHi || qForm.qEn },
      options: {
        A: { en: qForm.optA, hi: qForm.optA },
        B: { en: qForm.optB, hi: qForm.optB },
        C: { en: qForm.optC, hi: qForm.optC },
        D: { en: qForm.optD, hi: qForm.optD },
      },
      correctOption: qForm.correctOption,
      explanation: { en: qForm.expEn, hi: qForm.expEn },
      optionExplanations: {
        A: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
        B: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
        C: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
        D: { en: 'See detailed explanation.', hi: 'विस्तृत व्याख्या देखें।' },
      },
      additionalFacts: { en: 'Verified by Admin.', hi: 'एडमिन द्वारा सत्यापित।' },
      sourceRef: qForm.sourceRef || 'Admin Entry',
    };

    try {
      if (editingQuestionId) {
        await api.put(`/admin/questions/${editingQuestionId}`, payload);
        setFeedback({ type: 'ok', text: `Question ${qForm.questionCode} updated.` });
      } else {
        await api.post('/admin/questions', payload);
        setFeedback({ type: 'ok', text: `Question ${qForm.questionCode} created.` });
      }
      resetQForm();
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'Failed to save question.' });
    }
  };

  const startEditQuestion = (q: any) => {
    setEditingQuestionId(q._id);
    setQForm({
      questionCode: q.questionCode,
      subjectId: q.subjectId,
      sectionId: q.sectionId,
      chapterId: q.chapterId,
      topicId: q.topicId,
      difficulty: q.difficulty,
      category: q.category,
      qEn: q.questionText?.en || '',
      qHi: q.questionText?.hi || '',
      optA: q.options?.A?.en || '',
      optB: q.options?.B?.en || '',
      optC: q.options?.C?.en || '',
      optD: q.options?.D?.en || '',
      correctOption: q.correctOption || 'A',
      expEn: q.explanation?.en || '',
      sourceRef: q.sourceRef || '',
    });
    setTab('questions');
  };

  const handleDeleteQuestion = async (id: string) => {
    setFeedback(null);
    try {
      await api.delete(`/admin/questions/${id}`);
      setFeedback({ type: 'ok', text: 'Question deleted.' });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'Delete failed.' });
    }
  };

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.post('/admin/subjects', {
        slug: subForm.slug.trim().toLowerCase(),
        code: subForm.code.trim().toUpperCase(),
        title: { en: subForm.titleEn, hi: subForm.titleHi || subForm.titleEn },
        shortTitle: { en: subForm.titleEn, hi: subForm.titleHi || subForm.titleEn },
        description: { en: subForm.descEn || subForm.titleEn, hi: subForm.descEn || subForm.titleEn },
      });
      setSubForm({ slug: '', code: '', titleEn: '', titleHi: '', descEn: '' });
      setFeedback({ type: 'ok', text: 'Subject created in MongoDB.' });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'Failed to add subject.' });
    }
  };

  const handleCsvUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!csvFile) return;
    setFeedback(null);
    const fd = new FormData();
    fd.append('file', csvFile);
    try {
      const res = await api.post('/admin/questions/upload-csv', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setFeedback({
        type: 'ok',
        text: `Imported ${res.data.imported} of ${res.data.totalRows} rows (Duplicates skipped: ${
          res.data.skippedDuplicates ?? 0
        }, Invalid rows: ${res.data.invalidRows ?? 0}).`,
      });
      setCsvFile(null);
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'CSV upload failed.' });
    }
  };

  const downloadCsvTemplate = () => {
    const header =
      'questionCode,subjectId,sectionId,chapterId,topicId,difficulty,questionType,category,question_en,question_hi,optA_en,optB_en,optC_en,optD_en,correctOption,explanation_en,sourceRef\n';
    const sample =
      'HIS-CSV-001,indian-history,ancient-history,mauryan-empire,ashoka,beginner,single_choice,original,Who was Ashoka father?,अशोक के पिता कौन थे?,Chandragupta,Bindusara,Bimbisara,Ajatashatru,B,Bindusara was the second Mauryan emperor.,NCERT Class VI\n';
    const blob = new Blob([header + sample], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bpsc_questions_template.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const toggleRole = async (id: string, currentRole: string) => {
    setFeedback(null);
    try {
      await api.patch(`/admin/users/${id}/role`, {
        role: currentRole === 'admin' ? 'student' : 'admin',
      });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'Role update failed.' });
    }
  };

  const resolveReport = async (id: string, status: 'resolved' | 'dismissed') => {
    setFeedback(null);
    try {
      await api.patch(`/admin/reports/${id}`, { status });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'Update failed.' });
    }
  };

  const createMock = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await api.post('/admin/mock-tests', {
        title: mockTitle,
        type: mockType,
        questionCount: mockCount,
        durationMinutes: mockDuration,
        negativeMark: 1 / 3,
      });
      setMockTitle('');
      setFeedback({ type: 'ok', text: 'Mock test template published.' });
      loadData();
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.response?.data?.error || 'Mock test creation failed.' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-gradient-to-br from-[#0B1B33] to-[#1E3A6E] p-6 text-white shadow-md">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-200">
          <ShieldCheck className="h-3.5 w-3.5" /> Protected Administrator Console
        </span>
        <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">Admin Dashboard</h1>
        <p className="mt-1 text-xs text-blue-200 sm:text-sm">
          Manage bilingual questions, CSV bulk imports, syllabus subjects, mock tests, users, and reported issues.
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300'
              : 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-300'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertTriangle className="h-4 w-4 shrink-0" />
          )}
          {feedback.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['overview', 'Overview'],
            ['questions', editingQuestionId ? 'Edit Question' : 'Add Question'],
            ['manage', `Manage Qs (${dbQuestions.length})`],
            ['csv', 'CSV Upload'],
            ['syllabus', 'Add Subject'],
            ['mocks', 'Mock Tests'],
            ['lessons', `AI 3D Lessons (${DAROGA_LESSONS.length})`],
            ['users', `Users (${users.length})`],
            ['reports', `Reports (${reports.filter((r) => r.status === 'open').length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold ${
              tab === id
                ? 'border-[#0F2547] bg-[#0F2547] text-white dark:border-[#E86C1A] dark:bg-[#E86C1A]'
                : 'border-slate-200 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          <AdminStat icon={Users} label="Registered Users" value={stats?.users ?? 0} />
          <AdminStat icon={BookOpen} label="Questions in DB" value={stats?.questions ?? 0} />
          <AdminStat icon={FileCheck2} label="Mock Templates" value={stats?.mockTests ?? 0} />
          <AdminStat icon={CheckCircle2} label="PYQ Papers" value={stats?.pyqs ?? 0} />
          <AdminStat icon={AlertTriangle} label="Open Reports" value={stats?.openReports ?? 0} />
          <AdminStat icon={Plus} label="Total Attempts" value={stats?.totalAttempts ?? 0} />
        </div>
      )}

      {tab === 'questions' && (
        <form onSubmit={handleSaveQuestion} className="pz-card space-y-4 p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
              {editingQuestionId ? 'Edit Bilingual Question' : 'Add Bilingual Question'}
            </h2>
            {editingQuestionId && (
              <button type="button" onClick={resetQForm} className="text-xs font-semibold text-rose-600 underline">
                Cancel Edit
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            <select
              value={qForm.subjectId}
              onChange={(e) => {
                const sub = SUBJECTS.find((s) => s.id === e.target.value) ?? SUBJECTS[0];
                const sec = sub.sections[0];
                const ch = sec.chapters[0];
                const top = ch.topics[0];
                setQForm({
                  ...qForm,
                  subjectId: sub.id,
                  sectionId: sec.id,
                  chapterId: ch.id,
                  topicId: top.id,
                });
              }}
              className={inputCls}
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.shortTitle.en}</option>
              ))}
            </select>

            <select
              value={qForm.sectionId}
              onChange={(e) => {
                const sec = selectedSubject.sections.find((s) => s.id === e.target.value) ?? selectedSubject.sections[0];
                const ch = sec.chapters[0];
                const top = ch.topics[0];
                setQForm({ ...qForm, sectionId: sec.id, chapterId: ch.id, topicId: top.id });
              }}
              className={inputCls}
            >
              {selectedSubject.sections.map((sec) => (
                <option key={sec.id} value={sec.id}>{sec.title.en}</option>
              ))}
            </select>

            <select
              value={qForm.chapterId}
              onChange={(e) => {
                const ch = selectedSection.chapters.find((c) => c.id === e.target.value) ?? selectedSection.chapters[0];
                setQForm({ ...qForm, chapterId: ch.id, topicId: ch.topics[0].id });
              }}
              className={inputCls}
            >
              {selectedSection.chapters.map((ch) => (
                <option key={ch.id} value={ch.id}>{ch.title.en}</option>
              ))}
            </select>

            <select
              value={qForm.topicId}
              onChange={(e) => setQForm({ ...qForm, topicId: e.target.value })}
              className={inputCls}
            >
              {selectedChapter.topics.map((t) => (
                <option key={t.id} value={t.id}>{t.title.en}</option>
              ))}
            </select>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <input required placeholder="Question Code (e.g. HIS-201)" value={qForm.questionCode} onChange={(e) => setQForm({ ...qForm, questionCode: e.target.value })} className={inputCls} />
            <select value={qForm.difficulty} onChange={(e) => setQForm({ ...qForm, difficulty: e.target.value })} className={inputCls}>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
            <select value={qForm.category} onChange={(e) => setQForm({ ...qForm, category: e.target.value })} className={inputCls}>
              <option value="original">Original Practice Question</option>
              <option value="model">Model Question</option>
              <option value="verified_pyq">Verified PYQ</option>
            </select>
          </div>
          <textarea required rows={2} placeholder="Question text (English)" value={qForm.qEn} onChange={(e) => setQForm({ ...qForm, qEn: e.target.value })} className={`w-full ${inputCls}`} />
          <textarea rows={2} placeholder="Question text (Hindi Devanagari)" value={qForm.qHi} onChange={(e) => setQForm({ ...qForm, qHi: e.target.value })} className={`w-full font-hi ${inputCls}`} />
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Option A" value={qForm.optA} onChange={(e) => setQForm({ ...qForm, optA: e.target.value })} className={inputCls} />
            <input required placeholder="Option B" value={qForm.optB} onChange={(e) => setQForm({ ...qForm, optB: e.target.value })} className={inputCls} />
            <input required placeholder="Option C" value={qForm.optC} onChange={(e) => setQForm({ ...qForm, optC: e.target.value })} className={inputCls} />
            <input required placeholder="Option D" value={qForm.optD} onChange={(e) => setQForm({ ...qForm, optD: e.target.value })} className={inputCls} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <select value={qForm.correctOption} onChange={(e) => setQForm({ ...qForm, correctOption: e.target.value })} className={inputCls}>
              {['A', 'B', 'C', 'D'].map((o) => (
                <option key={o} value={o}>Correct Option: {o}</option>
              ))}
            </select>
            <input required placeholder="Source / Reference" value={qForm.sourceRef} onChange={(e) => setQForm({ ...qForm, sourceRef: e.target.value })} className={inputCls} />
          </div>
          <textarea required rows={2} placeholder="Detailed Explanation" value={qForm.expEn} onChange={(e) => setQForm({ ...qForm, expEn: e.target.value })} className={`w-full ${inputCls}`} />
          <button type="submit" className="rounded-xl bg-[#E86C1A] px-6 py-2.5 text-sm font-bold text-white hover:bg-[#D65B12]">
            {editingQuestionId ? 'Update Question' : 'Save Question to MongoDB'}
          </button>
        </form>
      )}

      {tab === 'manage' && (
        <div className="pz-card overflow-x-auto p-5">
          {dbQuestions.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              No questions stored in MongoDB yet. Use Add Question or CSV Upload.
            </p>
          ) : (
            <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-100 uppercase text-slate-500 dark:border-slate-800">
                  <th className="py-2">Code</th>
                  <th className="py-2">Question</th>
                  <th className="py-2">Difficulty</th>
                  <th className="py-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {dbQuestions.map((q) => (
                  <tr key={q._id}>
                    <td className="py-2.5 pr-3 font-bold">{q.questionCode}</td>
                    <td className="py-2.5 pr-3 max-w-md truncate">{q.questionText?.en}</td>
                    <td className="py-2.5 capitalize">{q.difficulty}</td>
                    <td className="py-2.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => startEditQuestion(q)}
                        className="mr-2 rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300"
                        title="Edit question"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(q._id)}
                        className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 dark:border-rose-900"
                        title="Delete question"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'csv' && (
        <form onSubmit={handleCsvUpload} className="pz-card space-y-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-bold text-[#0F2547] dark:text-white">
              Bulk Upload Questions via CSV
            </h2>
            <button
              type="button"
              onClick={downloadCsvTemplate}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold text-[#0F2547] dark:border-slate-700 dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" /> Download CSV Template
            </button>
          </div>
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={(e) => setCsvFile(e.target.files?.[0] ?? null)}
            className="w-full rounded-xl border border-dashed border-slate-300 p-6 text-sm dark:border-slate-700 dark:text-slate-200"
          />
          <button
            type="submit"
            disabled={!csvFile}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F2547] px-5 py-2.5 text-sm font-bold text-white disabled:opacity-40 dark:bg-[#E86C1A]"
          >
            <Upload className="h-4 w-4" /> Upload CSV
          </button>
        </form>
      )}

      {tab === 'syllabus' && (
        <form onSubmit={handleAddSubject} className="pz-card space-y-4 p-6">
          <h2 className="text-base font-bold text-[#0F2547] dark:text-white">Add Subject to Syllabus DB</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Slug (e.g. bihar-economy)" value={subForm.slug} onChange={(e) => setSubForm({ ...subForm, slug: e.target.value })} className={inputCls} />
            <input required placeholder="Code (e.g. BECO)" value={subForm.code} onChange={(e) => setSubForm({ ...subForm, code: e.target.value })} className={inputCls} />
            <input required placeholder="Title (English)" value={subForm.titleEn} onChange={(e) => setSubForm({ ...subForm, titleEn: e.target.value })} className={inputCls} />
            <input placeholder="Title (Hindi)" value={subForm.titleHi} onChange={(e) => setSubForm({ ...subForm, titleHi: e.target.value })} className={`font-hi ${inputCls}`} />
          </div>
          <input placeholder="Short description" value={subForm.descEn} onChange={(e) => setSubForm({ ...subForm, descEn: e.target.value })} className={`w-full ${inputCls}`} />
          <button type="submit" className="rounded-xl bg-[#E86C1A] px-5 py-2.5 text-sm font-bold text-white">
            Create Subject
          </button>
        </form>
      )}

      {tab === 'mocks' && (
        <form onSubmit={createMock} className="pz-card space-y-4 p-6">
          <h2 className="text-base font-bold text-[#0F2547] dark:text-white">Create Mock Test Template</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <input required placeholder="Mock Test Title" value={mockTitle} onChange={(e) => setMockTitle(e.target.value)} className={inputCls} />
            <select value={mockType} onChange={(e) => setMockType(e.target.value as any)} className={inputCls}>
              <option value="mini">Mini Mock</option>
              <option value="subject">Subject-wise Mock</option>
              <option value="full">Full-Length BPSC</option>
              <option value="advanced">Advanced Mock</option>
            </select>
            <input type="number" min={5} max={150} value={mockCount} onChange={(e) => setMockCount(Number(e.target.value))} placeholder="Questions" className={inputCls} />
            <input type="number" min={5} max={180} value={mockDuration} onChange={(e) => setMockDuration(Number(e.target.value))} placeholder="Minutes" className={inputCls} />
          </div>
          <button type="submit" className="rounded-xl bg-[#E86C1A] px-5 py-2.5 text-sm font-bold text-white">
            Publish Mock Test
          </button>
        </form>
      )}

      {tab === 'users' && (
        <div className="pz-card overflow-x-auto p-5">
          <table className="w-full min-w-[540px] text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-100 uppercase text-slate-500 dark:border-slate-800">
                <th className="py-2">Name</th>
                <th className="py-2">Email</th>
                <th className="py-2">Role</th>
                <th className="py-2 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => {
                const isSelf = currentUser?.id === u._id;
                return (
                  <tr key={u._id}>
                    <td className="py-2.5 font-semibold">{u.name}</td>
                    <td className="py-2.5 text-slate-500">{u.email}</td>
                    <td className="py-2.5 text-xs font-bold uppercase">{u.role}</td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        disabled={isSelf}
                        onClick={() => toggleRole(u._id, u.role)}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700"
                        title={isSelf ? 'Cannot change your own admin role' : undefined}
                      >
                        {isSelf ? 'Current Admin' : `Make ${u.role === 'admin' ? 'Student' : 'Admin'}`}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'lessons' && (
        <div className="space-y-5">
          <VideoProductionWorkspace />
          <VisualQualityPanel />
          <div className="pz-card p-5">
            <h2 className="text-base font-extrabold text-[#0F2547] dark:text-white">
              Bihar Daroga AI Classroom & Blender 3D Lesson Approval
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              All AI-generated 3D classes & PDFs remain gated at <strong>awaiting_approval</strong> until an authorized administrator previews and approves them. Heavy Blender 3D rendering runs locally on your workstation (never on Vercel serverless functions).
            </p>
            <div className="mt-3 rounded-xl bg-slate-900 p-3 font-mono text-[11px] text-emerald-300">
              python ai-class-factory/app.py --blender-3d-lesson --lesson champaran-satyagraha-1917 --lang hi
            </div>
          </div>

          <div className="space-y-3">
            {(dbLessons.length > 0 ? dbLessons : DAROGA_LESSONS).map((les: any) => {
              const id = les._id || les.id;
              const title = typeof les.title === 'object' ? les.title.en : les.title;
              const status = les.status || 'awaiting_approval';
              const isDbRecord = Boolean(les._id);
              return (
                <div key={id} className="pz-card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#0F2547] dark:text-white">{title}</span>
                      {les.is3D && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold text-violet-700">
                          BLENDER 3D
                        </span>
                      )}
                      <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${status === 'published' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                        {status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      ID: {id} • Exam: BIHAR_DAROGA • Source: {les.sourceRef || 'BPSSC Syllabus Reference'}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {les.notesPdfHiUrl && (
                      <a href={les.notesPdfHiUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700 dark:border-slate-700 dark:text-slate-200">
                        PDF (HI)
                      </a>
                    )}
                    {isDbRecord && status !== 'published' ? (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await api.patch(`/ai/lessons/${id}/approve`, { status: 'published' });
                            setFeedback({ type: 'ok', text: `Lesson ${title} approved & published.` });
                            loadData();
                          } catch (err: any) {
                            setFeedback({ type: 'err', text: err?.response?.data?.error || 'Lesson approval failed.' });
                          }
                        }}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Approve & Publish
                      </button>
                    ) : (
                      <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                        Review in /daroga/classroom
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="pz-card p-10 text-center text-sm text-slate-500">
              No reported questions found.
            </div>
          ) : (
            reports.map((r) => (
              <div key={r._id} className="pz-card flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <div className="text-xs font-bold">
                    {r.questionCode} • <span className="uppercase text-amber-600">{r.reason}</span> •{' '}
                    <span className="uppercase">{r.status}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{r.details}</p>
                </div>
                {r.status === 'open' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => resolveReport(r._id, 'resolved')}
                      className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white"
                    >
                      Resolve
                    </button>
                    <button
                      type="button"
                      onClick={() => resolveReport(r._id, 'dismissed')}
                      className="rounded-lg bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};

const AdminStat: React.FC<{ icon: React.ComponentType<{ className?: string }>; label: string; value: number }> = ({
  icon: Icon,
  label,
  value,
}) => (
  <div className="pz-card flex items-center gap-3 p-5">
    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#EBF2FA] text-[#1E3A6E] dark:bg-blue-950 dark:text-blue-300">
      <Icon className="h-5 w-5" />
    </div>
    <div>
      <div className="text-2xl font-extrabold text-[#0F2547] dark:text-white">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  </div>
);
