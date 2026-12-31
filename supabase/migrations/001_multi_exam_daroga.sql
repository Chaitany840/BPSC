-- =============================================================================
-- BPSC PrepZone + Bihar Daroga Academy
-- Additive Multi-Examination PostgreSQL Schema with Row Level Security (RLS)
-- Compatible with Supabase PostgreSQL (Non-Destructive: CREATE IF NOT EXISTS)
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. Examinations
create table if not exists public.exams (
  id text primary key check (id in ('BPSC', 'BIHAR_DAROGA')),
  name_en text not null,
  name_hi text not null,
  conducting_body text not null,
  description_en text,
  description_hi text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into public.exams (id, name_en, name_hi, conducting_body, description_en, description_hi)
values
  ('BPSC', 'BPSC Integrated CCE', 'बीपीएससी संयुक्त प्रतियोगी परीक्षा', 'BPSC', 'Bihar Public Service Commission preparation.', 'बिहार लोक सेवा आयोग तैयारी मंच।'),
  ('BIHAR_DAROGA', 'Bihar Police SI (Daroga)', 'बिहार पुलिस अवर निरीक्षक (दरोगा)', 'BPSSC', 'Bihar Police Subordinate Services Commission SI preparation.', 'बिहार पुलिस अवर सेवा आयोग दरोगा तैयारी।')
on conflict (id) do nothing;

-- 2. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'student' check (role in ('student', 'admin')),
  preferred_language text not null default 'en' check (preferred_language in ('en', 'hi')),
  active_exam_id text not null default 'BPSC' references public.exams(id),
  daily_target integer not null default 30 check (daily_target in (20, 30, 50, 100)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Subjects / Chapters / Topics (Exam-isolated)
create table if not exists public.subjects (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id) on delete restrict,
  slug text not null,
  title_en text not null,
  title_hi text not null,
  overview_en text,
  overview_hi text,
  stage text default 'both',
  is_official_heading boolean not null default true,
  sort_order integer not null default 0,
  unique (exam_id, slug)
);

create table if not exists public.chapters (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id) on delete restrict,
  subject_id uuid not null references public.subjects(id) on delete cascade,
  slug text not null,
  title_en text not null,
  title_hi text not null,
  sort_order integer not null default 0,
  unique (subject_id, slug)
);

create table if not exists public.topics (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id) on delete restrict,
  chapter_id uuid not null references public.chapters(id) on delete cascade,
  slug text not null,
  title_en text not null,
  title_hi text not null,
  learning_objectives_en text,
  learning_objectives_hi text,
  notes_en text,
  notes_hi text,
  is_supplementary boolean not null default false,
  sort_order integer not null default 0,
  unique (chapter_id, slug)
);

-- 4. AI Classroom Lessons & Resources
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id) on delete restrict,
  subject_id uuid references public.subjects(id) on delete set null,
  chapter_id uuid references public.chapters(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  title_en text not null,
  title_hi text not null,
  language text not null default 'hi' check (language in ('en', 'hi')),
  status text not null default 'pending' check (status in (
    'pending','generating_script','generating_narration','generating_visuals',
    'generating_subtitles','rendering','uploading','awaiting_approval','published','failed'
  )),
  script_json jsonb,
  video_url_480p text,
  video_url_720p text,
  thumbnail_url text,
  subtitle_vtt_url text,
  subtitle_srt_url text,
  notes_pdf_url text,
  duration_seconds integer default 0,
  is_published boolean not null default false,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  error_message text,
  version integer not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.lesson_resources (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  resource_type text not null check (resource_type in ('video_480p','video_720p','audio_mp3','subtitle_srt','subtitle_vtt','thumbnail','pdf_notes','blender_clip')),
  r2_object_key text not null,
  public_url text,
  file_size_bytes bigint,
  checksum_sha256 text,
  created_at timestamptz not null default now()
);

-- 5. Question Bank & Options
create table if not exists public.questions (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id) on delete restrict,
  subject_id uuid references public.subjects(id) on delete set null,
  chapter_id uuid references public.chapters(id) on delete set null,
  topic_id uuid references public.topics(id) on delete set null,
  question_code text not null unique,
  difficulty text not null check (difficulty in ('beginner', 'intermediate', 'advanced')),
  category text not null check (category in ('original', 'model', 'verified_pyq')),
  question_en text not null,
  question_hi text not null,
  correct_option char(1) not null check (correct_option in ('A','B','C','D')),
  explanation_en text not null,
  explanation_hi text not null,
  source_ref text,
  needs_review boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.question_options (
  id uuid primary key default gen_random_uuid(),
  question_id uuid not null references public.questions(id) on delete cascade,
  option_key char(1) not null check (option_key in ('A','B','C','D')),
  text_en text not null,
  text_hi text not null,
  explanation_en text,
  explanation_hi text,
  unique (question_id, option_key)
);

-- 6. PYQs & Mock Tests
create table if not exists public.pyqs (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id) on delete restrict,
  paper_code text not null unique,
  exam_name_en text not null,
  exam_name_hi text not null,
  exam_year integer not null,
  stage text not null default 'prelims',
  total_questions integer not null,
  total_marks numeric(6,2) not null,
  negative_mark numeric(5,2) not null default 0.20,
  duration_minutes integer not null default 120,
  verification_status text not null default 'metadata_verified_questions_pending'
    check (verification_status in ('metadata_verified_questions_pending', 'verified')),
  official_source_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.mock_tests (
  id uuid primary key default gen_random_uuid(),
  exam_id text not null references public.exams(id) on delete restrict,
  title_en text not null,
  title_hi text not null,
  test_type text not null check (test_type in ('full','subject','chapter','mini')),
  duration_minutes integer not null,
  marks_per_correct numeric(5,2) not null default 2.00,
  negative_mark numeric(5,2) not null default 0.20,
  is_published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.mock_test_questions (
  mock_test_id uuid not null references public.mock_tests(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  sort_order integer not null default 0,
  primary key (mock_test_id, question_id)
);

-- 7. Student Attempts, Answers, Bookmarks, Progress, AI Sessions
create table if not exists public.test_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exam_id text not null references public.exams(id) on delete restrict,
  mock_test_id uuid references public.mock_tests(id) on delete set null,
  total_questions integer not null,
  correct_count integer not null default 0,
  incorrect_count integer not null default 0,
  unattempted_count integer not null default 0,
  total_marks numeric(8,2) not null default 0,
  max_marks numeric(8,2) not null default 0,
  accuracy_pct numeric(5,2) not null default 0,
  duration_seconds integer not null default 0,
  completed_at timestamptz not null default now()
);

create table if not exists public.student_answers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exam_id text not null references public.exams(id) on delete restrict,
  attempt_id uuid references public.test_attempts(id) on delete cascade,
  question_id uuid not null references public.questions(id) on delete cascade,
  selected_option char(1) check (selected_option in ('A','B','C','D')),
  is_correct boolean not null default false,
  time_spent_sec integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exam_id text not null references public.exams(id) on delete restrict,
  question_id uuid not null references public.questions(id) on delete cascade,
  list_name text not null default 'Saved',
  created_at timestamptz not null default now(),
  unique (user_id, exam_id, question_id)
);

create table if not exists public.study_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exam_id text not null references public.exams(id) on delete restrict,
  topic_id uuid references public.topics(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete cascade,
  progress_pct integer not null default 0 check (progress_pct between 0 and 100),
  completed boolean not null default false,
  updated_at timestamptz not null default now()
);

create table if not exists public.ai_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  exam_id text not null references public.exams(id) on delete restrict,
  subject_slug text,
  chapter_slug text,
  language text not null default 'hi' check (language in ('en', 'hi')),
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  exam_id text references public.exams(id) on delete set null,
  title_en text not null,
  title_hi text not null,
  body_en text not null,
  body_hi text not null,
  is_published boolean not null default false,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

-- Indexes for fast exam-scoped lookups
create index if not exists idx_subjects_exam on public.subjects(exam_id, sort_order);
create index if not exists idx_questions_exam_pub on public.questions(exam_id, is_published, subject_id);
create index if not exists idx_lessons_exam_status on public.lessons(exam_id, status, is_published);
create index if not exists idx_attempts_user_exam on public.test_attempts(user_id, exam_id, completed_at desc);
create index if not exists idx_answers_user_exam on public.student_answers(user_id, exam_id, created_at desc);

-- =============================================================================
-- Row Level Security (RLS)
-- =============================================================================
create or replace function public.is_admin()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

alter table public.exams enable row level security;
alter table public.profiles enable row level security;
alter table public.subjects enable row level security;
alter table public.chapters enable row level security;
alter table public.topics enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_resources enable row level security;
alter table public.questions enable row level security;
alter table public.question_options enable row level security;
alter table public.pyqs enable row level security;
alter table public.mock_tests enable row level security;
alter table public.mock_test_questions enable row level security;
alter table public.test_attempts enable row level security;
alter table public.student_answers enable row level security;
alter table public.bookmarks enable row level security;
alter table public.study_progress enable row level security;
alter table public.ai_sessions enable row level security;
alter table public.announcements enable row level security;

-- Public read for published curriculum & exams
create policy "Public read exams" on public.exams for select using (true);
create policy "Public read subjects" on public.subjects for select using (true);
create policy "Public read chapters" on public.chapters for select using (true);
create policy "Public read topics" on public.topics for select using (true);
create policy "Public read pyqs" on public.pyqs for select using (true);
create policy "Public read published questions" on public.questions for select using (is_published = true or public.is_admin());
create policy "Public read published options" on public.question_options for select using (
  exists (select 1 from public.questions q where q.id = question_id and (q.is_published = true or public.is_admin()))
);
create policy "Public read published lessons" on public.lessons for select using (is_published = true or public.is_admin());
create policy "Public read published resources" on public.lesson_resources for select using (
  exists (select 1 from public.lessons l where l.id = lesson_id and (l.is_published = true or public.is_admin()))
);
create policy "Public read published mocks" on public.mock_tests for select using (is_published = true or public.is_admin());
create policy "Public read mock questions" on public.mock_test_questions for select using (
  exists (select 1 from public.mock_tests m where m.id = mock_test_id and (m.is_published = true or public.is_admin()))
);
create policy "Public read published announcements" on public.announcements for select using (is_published = true or public.is_admin());

-- Profiles: users read/update own profile WITHOUT elevating role
create policy "Users read own profile" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "Users update own profile no role change" on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id and role = (select p.role from public.profiles p where p.id = auth.uid()));

-- Student-owned isolated records
create policy "Own test_attempts" on public.test_attempts for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "Own student_answers" on public.student_answers for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "Own bookmarks" on public.bookmarks for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "Own study_progress" on public.study_progress for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());
create policy "Own ai_sessions" on public.ai_sessions for all using (auth.uid() = user_id or public.is_admin()) with check (auth.uid() = user_id or public.is_admin());

-- Admin-only content management
create policy "Admin manage subjects" on public.subjects for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage chapters" on public.chapters for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage topics" on public.topics for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage lessons" on public.lessons for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage resources" on public.lesson_resources for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage questions" on public.questions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage options" on public.question_options for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage pyqs" on public.pyqs for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage mocks" on public.mock_tests for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage mock_questions" on public.mock_test_questions for all using (public.is_admin()) with check (public.is_admin());
create policy "Admin manage announcements" on public.announcements for all using (public.is_admin()) with check (public.is_admin());
