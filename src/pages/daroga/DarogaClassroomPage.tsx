import React, { useState } from 'react';
import { Bot, CheckCircle2, Film, Send, Sparkles, Terminal, Video } from 'lucide-react';
import { useApp } from '@/context/AppContext';
import { useDaroga } from '@/context/DarogaContext';
import { DAROGA_LESSONS } from '@/data/daroga/lessons';
import { DAROGA_SYLLABUS } from '@/data/daroga/syllabus';
import { api } from '@/services/api';

interface ChatMessage {
  role: 'user' | 'teacher';
  text: string;
  source?: string;
}

export const DarogaClassroomPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, toggleLessonComplete } = useDaroga();
  const lang = prefs.language;

  const [tab, setTab] = useState<'videos' | 'teacher'>('videos');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(DAROGA_LESSONS[0].id);

  // Interactive AI Teacher state
  const [subjectSlug, setSubjectSlug] = useState<string>(DAROGA_SYLLABUS[0].id);
  const [teacherLang, setTeacherLang] = useState<'hi' | 'en'>(lang);
  const [question, setQuestion] = useState('');
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'teacher',
      text:
        lang === 'hi'
          ? 'नमस्ते! मैं आपका बिहार दरोगा AI शिक्षक हूँ। कोई भी विषय, MCQ या संशोधन नोट्स पूछें (केवल BIHAR_DAROGA संदर्भ का उपयोग)।'
          : 'Hello! I am your Bihar Daroga AI Teacher. Ask any syllabus doubt, MCQ explanation, or revision summary (strictly isolated to BIHAR_DAROGA context).',
      source: 'system',
    },
  ]);

  const activeLesson = DAROGA_LESSONS.find((l) => l.id === selectedLessonId) || DAROGA_LESSONS[0];
  const isDone = state.completedLessonIds.includes(activeLesson.id);

  const askTeacher = async (customPrompt?: string) => {
    const prompt = (customPrompt ?? question).trim();
    if (!prompt || sending) return;
    setMessages((m) => [...m, { role: 'user', text: prompt }]);
    setQuestion('');
    setSending(true);
    try {
      const res = await api.post('/ai/teacher', {
        examId: 'BIHAR_DAROGA',
        subjectSlug,
        language: teacherLang,
        prompt,
      });
      setMessages((m) => [
        ...m,
        {
          role: 'teacher',
          text: res.data?.reply || 'Response received.',
          source: res.data?.engine || 'backend',
        },
      ]);
    } catch {
      const sub = DAROGA_SYLLABUS.find((s) => s.id === subjectSlug);
      const fallback =
        teacherLang === 'hi'
          ? `[स्थानीय स्टडी मोड — लाइव Gemini API कनेक्ट नहीं है]\nविषय: ${sub?.title.hi || 'बिहार दरोगा'}\nआपके प्रश्न ("${prompt}") के लिए सुझाव: पहले Daroga Syllabus से संबंधित टॉपिक नोट्स पढ़ें और Practice टैब से कम से कम 10 MCQ हल करें। लाइव AI उत्तर के लिए server/.env में GEMINI_API_KEY कॉन्फ़िगर करें।`
          : `[Local Study Mode — Live Gemini API not connected]\nSubject: ${sub?.title.en || 'Bihar Daroga'}\nFor "${prompt}": review the corresponding topic objectives in Daroga Syllabus and attempt 10 focused MCQs in Practice. Configure GEMINI_API_KEY in server/.env to enable live Gemini responses.`;
      setMessages((m) => [...m, { role: 'teacher', text: fallback, source: 'offline_fallback' }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0F2547] dark:text-white">
            {lang === 'hi' ? 'AI क्लासरूम (वीडियो + Gemini शिक्षक)' : 'AI Classroom (Video Classes + Gemini Teacher)'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi'
              ? 'प्राथमिक: पूर्व-निर्मित वीडियो पाठ • द्वितीयक: इंटरैक्टिव AI शिक्षक (BIHAR_DAROGA संदर्भ पृथक)'
              : 'Primary: Pre-generated AI video lessons • Secondary: Interactive Gemini AI Teacher (isolated to BIHAR_DAROGA)'}
          </p>
        </div>
        <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 dark:border-slate-700 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setTab('videos')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${tab === 'videos' ? 'bg-violet-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
          >
            <Video className="h-3.5 w-3.5" /> Video Classes
          </button>
          <button
            type="button"
            onClick={() => setTab('teacher')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition ${tab === 'teacher' ? 'bg-violet-600 text-white shadow' : 'text-slate-600 dark:text-slate-300'}`}
          >
            <Bot className="h-3.5 w-3.5" /> Gemini AI Teacher
          </button>
        </div>
      </div>

      {tab === 'videos' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="space-y-4 lg:col-span-2">
            <div className="pz-card overflow-hidden">
              {activeLesson.videoUrl720p && activeLesson.status === 'published' ? (
                <video
                  controls
                  playsInline
                  preload="metadata"
                  poster={activeLesson.thumbnailUrl}
                  className="aspect-video w-full bg-black"
                >
                  <source src={activeLesson.videoUrl720p} type="video/mp4" />
                  {activeLesson.videoUrl480p && <source src={activeLesson.videoUrl480p} type="video/mp4" />}
                  {activeLesson.subtitleVttUrl && (
                    <track kind="subtitles" src={activeLesson.subtitleVttUrl} srcLang={activeLesson.language} label={activeLesson.language === 'hi' ? 'Hindi' : 'English'} default />
                  )}
                </video>
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-[#2E1065] to-[#4C1D95] p-6 text-center text-white">
                  <Film className="h-12 w-12 text-violet-200" />
                  <div className="mt-3 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                    Status: {activeLesson.status.replace('_', ' ')} (Awaiting Admin Render & Approval)
                  </div>
                  <h2 className="mt-3 max-w-lg text-lg font-extrabold">{activeLesson.title[lang]}</h2>
                  <p className="mt-2 max-w-md text-xs text-violet-100/90">
                    {lang === 'hi'
                      ? 'कोई भी नकली या बिना समीक्षा किया वीडियो नहीं दिखाया जाता। स्थानीय `ai-class-factory` इंजन से रेंडर कर Cloudflare R2 में अपलोड करने के बाद वीडियो यहाँ चलेगा।'
                      : 'No unreviewed or placeholder video is streamed. Run the local Python `ai-class-factory` pipeline (Gemini + Edge TTS + Whisper + FFmpeg) and approve upload to Cloudflare R2 to publish.'}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-black/30 px-3 py-1.5 font-mono text-[11px] text-violet-100">
                    <Terminal className="h-3.5 w-3.5" />
                    python ai-class-factory/app.py --lesson {activeLesson.id}
                  </div>
                </div>
              )}

              <div className="p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-lg font-extrabold text-[#0F2547] dark:text-white">{activeLesson.title[lang]}</h3>
                    <p className="mt-1 text-xs text-slate-500">{activeLesson.durationLabel} • Language: {activeLesson.language.toUpperCase()}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(activeLesson.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                      isDone ? 'bg-emerald-600 text-white' : 'bg-violet-600 text-white hover:bg-violet-700'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isDone ? 'Completed' : 'Mark Study Complete'}
                  </button>
                </div>
                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{activeLesson.summary[lang]}</p>
                <div className="mt-4 space-y-2 rounded-xl bg-slate-50 p-4 dark:bg-slate-900/60">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">Key Lecture Takeaways</div>
                  <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-200">
                    {activeLesson.keyPoints.map((kp, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-violet-500" />
                        <span>{kp[lang]}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <aside className="pz-card h-fit space-y-2 p-4">
            <div className="mb-2 text-xs font-extrabold uppercase tracking-wider text-slate-500">Lesson Catalog ({DAROGA_LESSONS.length})</div>
            {DAROGA_LESSONS.map((l) => {
              const done = state.completedLessonIds.includes(l.id);
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setSelectedLessonId(l.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${selectedLessonId === l.id ? 'border-violet-600 bg-violet-50 dark:bg-violet-950/40' : 'border-slate-200 hover:border-violet-300 dark:border-slate-800'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-[#0F2547] dark:text-white">{l.title[lang]}</span>
                    {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-500">{l.durationLabel} • {l.status}</div>
                </button>
              );
            })}
          </aside>
        </div>
      ) : (
        <div className="pz-card flex flex-col gap-4 p-5">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
            <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-bold text-violet-800 dark:bg-violet-950/60 dark:text-violet-200">
              Exam Context: BIHAR_DAROGA
            </span>
            <select value={subjectSlug} onChange={(e) => setSubjectSlug(e.target.value)} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              {DAROGA_SYLLABUS.map((s) => (
                <option key={s.id} value={s.id}>{s.shortTitle[lang]}</option>
              ))}
            </select>
            <select value={teacherLang} onChange={(e) => setTeacherLang(e.target.value as 'hi' | 'en')} className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white">
              <option value="hi">हिंदी शिक्षक</option>
              <option value="en">English Teacher</option>
            </select>
          </div>

          <div className="max-h-96 space-y-3 overflow-y-auto rounded-xl bg-slate-50 p-4 dark:bg-slate-900/50">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-2xl whitespace-pre-line rounded-2xl px-4 py-3 text-sm ${m.role === 'user' ? 'bg-violet-600 text-white' : 'border border-slate-200 bg-white text-slate-800 dark:border-slate-700 dark:bg-[#0D1E38] dark:text-slate-100'}`}>
                  {m.text}
                  {m.source && m.role === 'teacher' && (
                    <div className="mt-1.5 text-[10px] uppercase tracking-wider opacity-60">Engine: {m.source}</div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              teacherLang === 'hi' ? '5 महत्वपूर्ण संधि नियम समझाएँ' : 'Summarize key Fundamental Rights for SI',
              teacherLang === 'hi' ? 'बिहार दरोगा हेतु 3 रिवीज़न प्रश्न दें' : 'Give 3 rapid revision MCQs with answers',
            ].map((q) => (
              <button key={q} type="button" onClick={() => askTeacher(q)} className="rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-100 dark:border-violet-900 dark:bg-violet-950/40 dark:text-violet-300">
                {q}
              </button>
            ))}
          </div>

          <form onSubmit={(e) => { e.preventDefault(); askTeacher(); }} className="flex gap-2">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder={teacherLang === 'hi' ? 'अपना संदेह या प्रश्न यहाँ लिखें...' : 'Ask a doubt, topic summary, or MCQ explanation...'}
              className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button type="submit" disabled={sending || !question.trim()} className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-violet-700 disabled:opacity-40">
              <Send className="h-4 w-4" /> Ask
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
