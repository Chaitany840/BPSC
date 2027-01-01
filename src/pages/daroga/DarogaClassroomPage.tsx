import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bot,
  Box,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
  Maximize2,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  Subtitles,
  Terminal,
  Video,
  Volume2,
  VolumeX,
} from 'lucide-react';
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

const formatSec = (s: number): string => {
  const sec = Math.max(0, Math.floor(s || 0));
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return `${m}:${r.toString().padStart(2, '0')}`;
};

export const DarogaClassroomPage: React.FC = () => {
  const { prefs } = useApp();
  const { state, toggleLessonComplete, saveLessonProgress } = useDaroga();
  const lang = prefs.language;

  const [tab, setTab] = useState<'videos' | 'teacher'>('videos');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(DAROGA_LESSONS[0].id);
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  const [catalogSubject, setCatalogSubject] = useState<string>('all');
  const [videoLang, setVideoLang] = useState<'hi' | 'en'>(lang);
  const [quality, setQuality] = useState<'720p' | '480p'>('720p');
  const [speed, setSpeed] = useState<number>(1);
  const [captionsOn, setCaptionsOn] = useState<boolean>(true);
  const [muted, setMuted] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [videoFailed, setVideoFailed] = useState<boolean>(false);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const playerWrapRef = useRef<HTMLDivElement | null>(null);
  const lastSavedRef = useRef<number>(0);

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

  const activeIdx = Math.max(
    0,
    DAROGA_LESSONS.findIndex((l) => l.id === selectedLessonId)
  );
  const activeLesson = DAROGA_LESSONS[activeIdx];
  const isDone = state.completedLessonIds.includes(activeLesson.id);
  const savedProgress = state.lessonProgress[activeLesson.id];

  const activeVideoUrl = useMemo(() => {
    if (videoLang === 'hi') {
      return quality === '720p'
        ? activeLesson.videoUrlHi720p || activeLesson.videoUrl720p
        : activeLesson.videoUrlHi480p || activeLesson.videoUrl480p;
    }
    return quality === '720p'
      ? activeLesson.videoUrlEn720p || activeLesson.videoUrl720p
      : activeLesson.videoUrlEn480p || activeLesson.videoUrl480p;
  }, [activeLesson, videoLang, quality]);

  const activePoster =
    videoLang === 'hi'
      ? activeLesson.thumbnailHiUrl || activeLesson.thumbnailUrl
      : activeLesson.thumbnailEnUrl || activeLesson.thumbnailUrl;

  const activeSubtitleUrl =
    videoLang === 'hi'
      ? activeLesson.subtitleVttHiUrl || activeLesson.subtitleVttUrl
      : activeLesson.subtitleVttEnUrl || activeLesson.subtitleVttUrl;

  // Reset error & sync playback controls whenever lesson/language/quality changes
  useEffect(() => {
    setVideoFailed(false);
    setIsPlaying(false);
    lastSavedRef.current = 0;
  }, [selectedLessonId, videoLang, quality]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !v.textTracks) return;
    for (let i = 0; i < v.textTracks.length; i += 1) {
      v.textTracks[i].mode = captionsOn ? 'showing' : 'hidden';
    }
  }, [captionsOn, activeVideoUrl]);

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    setDuration(v.duration || 0);
    v.playbackRate = speed;
    if (savedProgress && savedProgress.lastPositionSec > 2 && savedProgress.lastPositionSec < (v.duration || 0) - 2) {
      v.currentTime = savedProgress.lastPositionSec;
      setCurrentTime(savedProgress.lastPositionSec);
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    if (Math.abs(v.currentTime - lastSavedRef.current) >= 4) {
      lastSavedRef.current = v.currentTime;
      saveLessonProgress(activeLesson.id, {
        lastPositionSec: v.currentTime,
        durationSec: v.duration || 0,
        language: videoLang,
      });
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play().catch(() => {});
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const jumpToSec = (sec: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.min(sec, Math.max(0, (v.duration || sec) - 0.5));
    setCurrentTime(v.currentTime);
    v.play().catch(() => {});
    setIsPlaying(true);
  };

  const toggleFullscreen = () => {
    const el = playerWrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  };

  const canShowPlayer = Boolean(activeVideoUrl && !videoFailed);
  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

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
        contextTitle: activeLesson.title[teacherLang],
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
          ? `[स्थानीय स्टडी मोड — लाइव Gemini API कनेक्ट नहीं है]\nविषय: ${sub?.title.hi || 'बिहार दरोगा'}\nपाठ संदर्भ: ${activeLesson.title.hi}\nआपके प्रश्न ("${prompt}") के लिए सुझाव: पहले Daroga Syllabus से संबंधित टॉपिक नोट्स पढ़ें और Practice टैब से कम से कम 10 MCQ हल करें। लाइव AI उत्तर के लिए server/.env में GEMINI_API_KEY कॉन्फ़िगर करें।`
          : `[Local Study Mode — Live Gemini API not connected]\nSubject: ${sub?.title.en || 'Bihar Daroga'}\nLesson Context: ${activeLesson.title.en}\nFor "${prompt}": review the corresponding topic objectives in Daroga Syllabus and attempt 10 focused MCQs in Practice. Configure GEMINI_API_KEY in server/.env to enable live Gemini responses.`;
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
            {lang === 'hi' ? '3D AI क्लासरूम (वीडियो + Gemini शिक्षक)' : '3D AI Classroom (Animated Classes + Gemini Teacher)'}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {lang === 'hi'
              ? 'Blender 3D एनिमेटेड शिक्षक व ऐतिहासिक पुनर्निर्माण • द्विभाषी नोट्स व उपशीर्षक • पृथक BIHAR_DAROGA संदर्भ'
              : 'Blender 3D animated teacher & historical reconstructions • Bilingual PDFs & subtitles • Isolated BIHAR_DAROGA context'}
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
              {canShowPlayer ? (
                <div ref={playerWrapRef} className="bg-black">
                  <video
                    key={`${activeLesson.id}-${videoLang}-${quality}`}
                    ref={videoRef}
                    playsInline
                    muted={muted}
                    preload="metadata"
                    poster={activePoster}
                    onLoadedMetadata={handleLoadedMetadata}
                    onTimeUpdate={handleTimeUpdate}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onError={() => setVideoFailed(true)}
                    onClick={togglePlay}
                    className="aspect-video w-full cursor-pointer bg-black"
                  >
                    <source src={activeVideoUrl} type="video/mp4" />
                    {activeSubtitleUrl && (
                      <track
                        kind="subtitles"
                        src={activeSubtitleUrl}
                        srcLang={videoLang}
                        label={videoLang === 'hi' ? 'Hindi' : 'English'}
                        default
                      />
                    )}
                  </video>

                  {/* Custom Classroom Control Bar */}
                  <div className="space-y-2 border-t border-white/10 bg-[#0B1220] px-3 py-2.5 text-white">
                    <input
                      type="range"
                      min={0}
                      max={duration || 100}
                      step={0.5}
                      value={currentTime}
                      aria-label="Seek video"
                      onChange={(e) => {
                        const t = Number(e.target.value);
                        if (videoRef.current) videoRef.current.currentTime = t;
                        setCurrentTime(t);
                      }}
                      className="h-1.5 w-full cursor-pointer accent-violet-500"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={togglePlay}
                          className="rounded-lg bg-violet-600 p-1.5 hover:bg-violet-500"
                          aria-label={isPlaying ? 'Pause' : 'Play'}
                        >
                          {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => setMuted((m) => !m)}
                          className="rounded-lg bg-white/10 p-1.5 hover:bg-white/20"
                          aria-label={muted ? 'Unmute' : 'Mute'}
                        >
                          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                        </button>
                        <span className="font-mono text-[11px] text-slate-300">
                          {formatSec(currentTime)} / {formatSec(duration)}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <select
                          aria-label="Audio Language"
                          value={videoLang}
                          onChange={(e) => setVideoLang(e.target.value as 'hi' | 'en')}
                          className="rounded bg-white/10 px-2 py-1 text-[11px] font-semibold text-white outline-none"
                        >
                          <option className="text-black" value="hi">हिंदी</option>
                          <option className="text-black" value="en">English</option>
                        </select>
                        <select
                          aria-label="Video Quality"
                          value={quality}
                          onChange={(e) => setQuality(e.target.value as '720p' | '480p')}
                          className="rounded bg-white/10 px-2 py-1 text-[11px] font-semibold text-white outline-none"
                        >
                          <option className="text-black" value="720p">720p HD</option>
                          <option className="text-black" value="480p">480p Mobile</option>
                        </select>
                        <select
                          aria-label="Playback Speed"
                          value={speed}
                          onChange={(e) => setSpeed(Number(e.target.value))}
                          className="rounded bg-white/10 px-2 py-1 text-[11px] font-semibold text-white outline-none"
                        >
                          {[0.75, 1, 1.25, 1.5, 2].map((s) => (
                            <option className="text-black" key={s} value={s}>{s}x</option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => setCaptionsOn((c) => !c)}
                          className={`rounded p-1.5 ${captionsOn ? 'bg-violet-600 text-white' : 'bg-white/10 text-slate-300'}`}
                          title="Toggle Subtitles"
                          aria-label="Toggle Subtitles"
                        >
                          <Subtitles className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={toggleFullscreen}
                          className="rounded bg-white/10 p-1.5 hover:bg-white/20"
                          title="Fullscreen"
                          aria-label="Fullscreen"
                        >
                          <Maximize2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex aspect-video flex-col items-center justify-center bg-gradient-to-br from-[#2E1065] to-[#4C1D95] p-6 text-center text-white">
                  <Film className="h-12 w-12 text-violet-200" />
                  <div className="mt-3 rounded-full bg-amber-400/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-amber-200">
                    Status: {activeLesson.status.replace(/_/g, ' ')} • Configure VITE_MEDIA_BASE_URL for live cloud playback
                  </div>
                  <h2 className="mt-3 max-w-lg text-lg font-extrabold">{activeLesson.title[lang]}</h2>
                  <p className="mt-2 max-w-md text-xs text-violet-100/90">
                    {lang === 'hi'
                      ? 'स्थानीय समीक्षा के लिए `npm run dev` चलाएँ या Cloudflare R2 में अपलोड कर `VITE_MEDIA_BASE_URL` सेट करें।'
                      : 'In local dev preview (`npm run dev`), rendered MP4s stream directly from `ai-class-factory/exports/BIHAR_DAROGA/`. In production, upload approved assets to Cloudflare R2 and set `VITE_MEDIA_BASE_URL`.'}
                  </p>
                  <div className="mt-4 inline-flex items-center gap-2 rounded-lg bg-black/30 px-3 py-1.5 font-mono text-[11px] text-violet-100">
                    <Terminal className="h-3.5 w-3.5" />
                    python ai-class-factory/app.py --blender-3d-lesson --lesson {activeLesson.id}
                  </div>
                </div>
              )}

              {/* Lesson Details, Chapters, PDFs & Controls */}
              <div className="space-y-4 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="mb-1.5 flex flex-wrap items-center gap-2">
                      {activeLesson.is3D && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                          <Box className="h-3 w-3" /> Blender 3D Animated
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-800 dark:bg-amber-950/60 dark:text-amber-200">
                        <ShieldCheck className="h-3 w-3" /> {(activeLesson.verificationStatus || 'awaiting_admin_review').replace(/_/g, ' ')}
                      </span>
                      {savedProgress && savedProgress.lastPositionSec > 2 && (
                        <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
                          Resume: {formatSec(savedProgress.lastPositionSec)}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-extrabold text-[#0F2547] dark:text-white">{activeLesson.title[lang]}</h3>
                    <p className="mt-1 text-xs text-slate-500">
                      {activeLesson.durationLabel} • {activeLesson.sourceRef || 'BPSSC SI Syllabus Reference'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleLessonComplete(activeLesson.id)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                      isDone ? 'bg-emerald-600 text-white' : 'bg-violet-600 text-white hover:bg-violet-700'
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {isDone ? (lang === 'hi' ? 'पूर्ण' : 'Completed') : lang === 'hi' ? 'पूर्ण चिह्नित करें' : 'Mark Lesson Completed'}
                  </button>
                </div>

                {duration > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-500">
                      <span>{lang === 'hi' ? 'वीडियो प्रगति' : 'Watch Progress'}</span>
                      <span>{Math.round(progressPct)}%</span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div className="h-full rounded-full bg-violet-600 transition-all" style={{ width: `${progressPct}%` }} />
                    </div>
                  </div>
                )}

                <p className="text-sm text-slate-600 dark:text-slate-300">{activeLesson.summary[lang]}</p>

                {/* Scene Chapter Navigation (for 3D Classes) */}
                {activeLesson.scenes && activeLesson.scenes.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                      {lang === 'hi' ? '3D दृश्य अध्याय (सीधे जाएँ)' : '3D Scene Chapters (Jump To)'}
                    </div>
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {activeLesson.scenes.map((sc) => (
                        <button
                          key={sc.id}
                          type="button"
                          onClick={() => jumpToSec(sc.startSec)}
                          disabled={!canShowPlayer}
                          className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs font-semibold text-[#0F2547] transition hover:border-violet-400 hover:bg-violet-50 disabled:opacity-50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200"
                        >
                          <span className="truncate">{sc.label[lang]}</span>
                          <span className="ml-2 font-mono text-[10px] text-violet-600 dark:text-violet-400">
                            {formatSec(sc.startSec)}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Downloadable Study Notes PDFs + Practice Link */}
                <div className="flex flex-wrap gap-2">
                  {activeLesson.notesPdfHiUrl && (
                    <a href={activeLesson.notesPdfHiUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0F2547] hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                      <Download className="h-3.5 w-3.5 text-violet-600" /> Notes PDF (HI)
                    </a>
                  )}
                  {activeLesson.notesPdfEnUrl && (
                    <a href={activeLesson.notesPdfEnUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0F2547] hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                      <Download className="h-3.5 w-3.5 text-violet-600" /> Notes PDF (EN)
                    </a>
                  )}
                  {activeLesson.revisionPdfHiUrl && (
                    <a href={activeLesson.revisionPdfHiUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0F2547] hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                      <Download className="h-3.5 w-3.5 text-amber-600" /> Revision PDF (HI)
                    </a>
                  )}
                  {activeLesson.revisionPdfEnUrl && (
                    <a href={activeLesson.revisionPdfEnUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0F2547] hover:border-violet-400 dark:border-slate-700 dark:bg-slate-900 dark:text-white">
                      <Download className="h-3.5 w-3.5 text-amber-600" /> Revision PDF (EN)
                    </a>
                  )}
                  <Link
                    to={`/daroga/practice?subject=${activeLesson.subjectId}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F2547] px-3 py-2 text-xs font-bold text-white hover:bg-[#1E3A6E]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-amber-300" /> {lang === 'hi' ? 'संबंधित MCQ हल करें' : 'Related MCQs'}
                  </Link>
                </div>

                <div className="space-y-2 rounded-xl bg-slate-50 p-4 dark:bg-slate-900/60">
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

                {/* Previous / Next Lesson */}
                <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                  <button
                    type="button"
                    disabled={activeIdx <= 0}
                    onClick={() => setSelectedLessonId(DAROGA_LESSONS[activeIdx - 1].id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-bold text-slate-700 hover:border-violet-400 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                  >
                    <ChevronLeft className="h-4 w-4" /> Previous Lesson
                  </button>
                  <button
                    type="button"
                    disabled={activeIdx >= DAROGA_LESSONS.length - 1}
                    onClick={() => setSelectedLessonId(DAROGA_LESSONS[activeIdx + 1].id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-40"
                  >
                    Next Lesson <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <aside className="pz-card flex max-h-[760px] flex-col gap-2.5 p-4">
            <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
              Lesson Catalog ({DAROGA_LESSONS.length} Classes)
            </div>
            <input
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder={lang === 'hi' ? 'पाठ खोजें...' : 'Search lessons...'}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <select
              value={catalogSubject}
              onChange={(e) => setCatalogSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            >
              <option value="all">{lang === 'hi' ? 'सभी विषय' : 'All Subjects'}</option>
              {DAROGA_SYLLABUS.map((s) => (
                <option key={s.id} value={s.id}>{s.shortTitle[lang]}</option>
              ))}
            </select>
            <div className="space-y-2 overflow-y-auto pr-1">
              {DAROGA_LESSONS.filter((l) => {
                if (catalogSubject !== 'all' && l.subjectId !== catalogSubject) return false;
                if (!catalogSearch.trim()) return true;
                const q = catalogSearch.toLowerCase();
                return l.title.en.toLowerCase().includes(q) || l.title.hi.toLowerCase().includes(q);
              }).map((l) => {
                const done = state.completedLessonIds.includes(l.id);
                const prog = state.lessonProgress[l.id];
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
                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500">
                      {l.is3D && <span className="rounded bg-violet-100 px-1.5 py-0.5 text-[9px] font-bold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">3D</span>}
                      <span>{l.durationLabel}</span>
                      {prog && prog.lastPositionSec > 2 && !done && (
                        <span className="text-sky-600">• {formatSec(prog.lastPositionSec)}</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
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
              teacherLang === 'hi' ? 'चंपारण सत्याग्रह 1917 को सरल भाषा में समझाएँ' : 'Explain Champaran Satyagraha 1917 simply',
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
