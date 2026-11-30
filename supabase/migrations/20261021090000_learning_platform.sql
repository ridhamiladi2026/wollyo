-- =============================================================================
-- WOLLYO learning platform: courses A1–C1, progress, spaced repetition and
-- level examinations.
--
-- Security model
--  * Members read their own learning data through RLS.
--  * Progression (level unlocks, exam scoring, passes) is written ONLY by the
--    security-definer functions below; members have no direct write access to
--    level_enrollments, exam_attempts or achievements.
--  * Exam answer keys live in exam_items.answer, which no member can select.
--    Papers are drawn and scored in Postgres.
--  * A level exam can only pass after every section, including writing, has a
--    score. Writing is scored by staff or by the grade-writing Edge Function.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Configurable rules (single row, admins can edit)
-- -----------------------------------------------------------------------------
create table public.learning_settings (
  id                int primary key default 1 check (id = 1),
  exam_pass_pct     int not null default 70 check (exam_pass_pct between 1 and 100),
  section_min_pct   int not null default 50 check (section_min_pct between 0 and 100),
  unit_mastery_pct  int not null default 80 check (unit_mastery_pct between 1 and 100),
  retake_hours      int not null default 24 check (retake_hours between 0 and 720),
  grace_seconds     int not null default 120 check (grace_seconds between 0 and 900),
  updated_at        timestamptz not null default now()
);
insert into public.learning_settings (id) values (1);

create trigger learning_settings_updated_at before update on public.learning_settings
  for each row execute function public.set_updated_at();

alter table public.learning_settings enable row level security;

create policy "Anyone signed in reads the learning rules"
  on public.learning_settings for select to authenticated using (true);

create policy "Admins change the learning rules"
  on public.learning_settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- Goals and daily activity
-- -----------------------------------------------------------------------------
create table public.learning_goals (
  user_id        uuid primary key references auth.users (id) on delete cascade,
  daily_minutes  int not null default 15 check (daily_minutes between 5 and 240),
  goal_text      text not null default '' check (char_length(goal_text) <= 200),
  updated_at     timestamptz not null default now()
);

alter table public.learning_goals enable row level security;

create policy "Members manage their own goal"
  on public.learning_goals for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.learning_activity (
  user_id        uuid not null references auth.users (id) on delete cascade,
  day            date not null,
  language_code  text not null references public.languages (code),
  seconds        int not null default 0 check (seconds >= 0),
  primary key (user_id, day, language_code)
);

alter table public.learning_activity enable row level security;

create policy "Members read their own activity"
  on public.learning_activity for select to authenticated
  using (user_id = (select auth.uid()));

-- Adds measured learning time (sent by the client every minute of active use).
create or replace function public.log_learning_time(p_language_code text, p_seconds int)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Not authenticated' using errcode = '42501'; end if;
  if p_seconds not between 1 and 300 then raise exception 'Invalid duration' using errcode = '22023'; end if;
  insert into public.learning_activity as a (user_id, day, language_code, seconds)
  values (v_user, (now() at time zone 'utc')::date, p_language_code, p_seconds)
  on conflict (user_id, day, language_code)
  -- Never more than 24 h in a day, whatever the client sends.
  do update set seconds = least(86400, a.seconds + excluded.seconds);
end;
$$;

-- -----------------------------------------------------------------------------
-- Level enrolment: which CEFR levels a member may study
-- -----------------------------------------------------------------------------
create table public.level_enrollments (
  user_id        uuid not null references auth.users (id) on delete cascade,
  language_code  text not null references public.languages (code),
  level          public.cefr_level not null,
  status         text not null check (status in ('unlocked', 'passed')),
  -- How the level was opened: everyone starts at A1; a placement estimate can open
  -- higher levels for study; only a passed exam opens the level after it.
  source         text not null check (source in ('default', 'placement', 'exam')),
  unlocked_at    timestamptz not null default now(),
  passed_at      timestamptz,
  primary key (user_id, language_code, level)
);

alter table public.level_enrollments enable row level security;

create policy "Members read their own levels"
  on public.level_enrollments for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.next_cefr(p_level public.cefr_level)
returns public.cefr_level
language sql
immutable
set search_path = ''
as $$
  select case p_level
    when 'A1' then 'A2' when 'A2' then 'B1' when 'B1' then 'B2' when 'B2' then 'C1'
    else null end::public.cefr_level;
$$;

create or replace function public.has_level_access(p_language_code text, p_level public.cefr_level)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select p_level = 'A1' or exists (
    select 1 from public.level_enrollments
    where user_id = auth.uid() and language_code = p_language_code and level = p_level
  );
$$;

-- Placement policy: a placement estimate OPENS levels up to the estimate for study.
-- It never marks a level as passed; the next level after the highest opened one still
-- requires that level's final exam.
create or replace function public.apply_placement(p_language_code text, p_level public.cefr_level)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_level public.cefr_level := 'A1';
begin
  if v_user is null then raise exception 'Not authenticated' using errcode = '42501'; end if;
  if p_level not in ('A1', 'A2', 'B1', 'B2', 'C1') then
    raise exception 'Courses go up to C1' using errcode = '22023';
  end if;
  if exists (
    select 1 from public.level_enrollments
    where user_id = v_user and language_code = p_language_code and source = 'placement'
      and unlocked_at > now() - interval '7 days'
  ) then
    raise exception 'A placement result was applied less than 7 days ago' using errcode = '54000';
  end if;
  loop
    insert into public.level_enrollments (user_id, language_code, level, status, source)
    values (v_user, p_language_code, v_level, 'unlocked',
            case when v_level = 'A1' then 'default' else 'placement' end)
    on conflict do nothing;
    exit when v_level = p_level;
    v_level := public.next_cefr(v_level);
  end loop;
end;
$$;

-- -----------------------------------------------------------------------------
-- Lessons, exercises and unit assessments
-- -----------------------------------------------------------------------------
create table public.lesson_progress (
  user_id              uuid not null references auth.users (id) on delete cascade,
  lesson_id            text not null check (char_length(lesson_id) <= 80),
  language_code        text not null references public.languages (code),
  level                public.cefr_level not null,
  status               text not null check (status in ('started', 'completed')),
  last_section         int not null default 0 check (last_section between 0 and 50),
  quiz_best            int check (quiz_best between 0 and 100),
  objectives_mastered  int[] not null default '{}',
  started_at           timestamptz not null default now(),
  completed_at         timestamptz,
  updated_at           timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

alter table public.lesson_progress enable row level security;

create policy "Members read their own lesson progress"
  on public.lesson_progress for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.save_lesson_progress(
  p_lesson_id text,
  p_language_code text,
  p_level public.cefr_level,
  p_completed boolean,
  p_section int,
  p_quiz_pct int,
  p_objectives int[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
begin
  if v_user is null then raise exception 'Not authenticated' using errcode = '42501'; end if;
  if not public.has_level_access(p_language_code, p_level) then
    raise exception 'This level is locked' using errcode = '42501';
  end if;
  if p_quiz_pct is not null and p_quiz_pct not between 0 and 100 then
    raise exception 'Invalid score' using errcode = '22023';
  end if;
  insert into public.lesson_progress as lp
    (user_id, lesson_id, language_code, level, status, last_section, quiz_best,
     objectives_mastered, completed_at)
  values (v_user, p_lesson_id, p_language_code, p_level,
          case when p_completed then 'completed' else 'started' end,
          greatest(0, least(50, p_section)), p_quiz_pct, coalesce(p_objectives, '{}'),
          case when p_completed then now() end)
  on conflict (user_id, lesson_id) do update set
    -- A completed lesson stays completed.
    status = case when lp.status = 'completed' or p_completed then 'completed' else 'started' end,
    last_section = greatest(0, least(50, p_section)),
    quiz_best = greatest(lp.quiz_best, p_quiz_pct),
    objectives_mastered = (
      select coalesce(array_agg(distinct o order by o), '{}')
      from unnest(lp.objectives_mastered || coalesce(p_objectives, '{}')) o
    ),
    completed_at = coalesce(lp.completed_at, case when p_completed then now() end),
    updated_at = now();
end;
$$;

create table public.exercise_attempts (
  id             bigint generated always as identity primary key,
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  language_code  text not null references public.languages (code),
  level          public.cefr_level not null,
  -- Lesson or unit the exercise belongs to.
  context_id     text not null check (char_length(context_id) <= 80),
  exercise_id    text not null check (char_length(exercise_id) <= 80),
  skill          text not null check (skill in ('grammar', 'vocabulary', 'reading', 'listening', 'writing', 'speaking')),
  correct        boolean not null,
  score          numeric(4, 3) not null check (score between 0 and 1),
  created_at     timestamptz not null default now()
);

create index exercise_attempts_user_idx on public.exercise_attempts (user_id, created_at desc);

alter table public.exercise_attempts enable row level security;

create policy "Members read their own exercise attempts"
  on public.exercise_attempts for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Members record their own exercise attempts"
  on public.exercise_attempts for insert to authenticated
  with check (user_id = (select auth.uid()) and public.has_level_access(language_code, level));

create table public.unit_attempts (
  id             bigint generated always as identity primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,
  unit_id        text not null check (char_length(unit_id) <= 80),
  language_code  text not null references public.languages (code),
  level          public.cefr_level not null,
  score          int not null check (score >= 0),
  max_score      int not null check (max_score between 1 and 100),
  mastered       boolean not null,
  created_at     timestamptz not null default now(),
  check (score <= max_score)
);

alter table public.unit_attempts enable row level security;

create policy "Members read their own unit attempts"
  on public.unit_attempts for select to authenticated
  using (user_id = (select auth.uid()));

create or replace function public.record_unit_attempt(
  p_unit_id text, p_language_code text, p_level public.cefr_level, p_score int, p_max_score int
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_mastered boolean;
begin
  if v_user is null then raise exception 'Not authenticated' using errcode = '42501'; end if;
  if not public.has_level_access(p_language_code, p_level) then
    raise exception 'This level is locked' using errcode = '42501';
  end if;
  if p_max_score not between 1 and 100 or p_score not between 0 and p_max_score then
    raise exception 'Invalid score' using errcode = '22023';
  end if;
  select p_score * 100 >= s.unit_mastery_pct * p_max_score into v_mastered
  from public.learning_settings s where s.id = 1;
  insert into public.unit_attempts (user_id, unit_id, language_code, level, score, max_score, mastered)
  values (v_user, p_unit_id, p_language_code, p_level, p_score, p_max_score, v_mastered);
  return v_mastered;
end;
$$;

-- -----------------------------------------------------------------------------
-- Vocabulary trainer (spaced repetition state is personal study data)
-- -----------------------------------------------------------------------------
create table public.vocab_cards (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  language_code  text not null references public.languages (code),
  term           text not null check (char_length(term) between 1 and 120),
  translation    text not null check (char_length(translation) <= 200),
  example        text not null default '' check (char_length(example) <= 300),
  lesson_id      text,
  ease           numeric(3, 2) not null default 2.5 check (ease between 1.3 and 3),
  interval_days  int not null default 0 check (interval_days between 0 and 365),
  repetitions    int not null default 0 check (repetitions >= 0),
  lapses         int not null default 0 check (lapses >= 0),
  due_at         timestamptz not null default now(),
  flag           text not null default 'none' check (flag in ('none', 'difficult', 'mastered')),
  created_at     timestamptz not null default now(),
  unique (user_id, language_code, term)
);

alter table public.vocab_cards enable row level security;

create policy "Members manage their own cards"
  on public.vocab_cards for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

create table public.vocab_reviews (
  id           bigint generated always as identity primary key,
  card_id      uuid not null references public.vocab_cards (id) on delete cascade,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  grade        smallint not null check (grade between 0 and 3),
  reviewed_at  timestamptz not null default now()
);

alter table public.vocab_reviews enable row level security;

create policy "Members read their own reviews"
  on public.vocab_reviews for select to authenticated using (user_id = (select auth.uid()));
create policy "Members record their own reviews"
  on public.vocab_reviews for insert to authenticated with check (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Level examinations
-- -----------------------------------------------------------------------------
create table public.exam_passages (
  id             text primary key,
  language_code  text not null references public.languages (code),
  level          public.cefr_level not null,
  section        text not null check (section in ('reading', 'listening')),
  title          text not null,
  -- Reading text or listening script ({speaker, text}[]).
  lines          jsonb not null,
  is_active      boolean not null default true
);

create table public.exam_items (
  id             text primary key,
  language_code  text not null references public.languages (code),
  level          public.cefr_level not null,
  section        text not null check (section in ('reading', 'listening', 'grammar')),
  passage_id     text references public.exam_passages (id),
  -- Question as shown to the candidate: never contains the answer.
  payload        jsonb not null,
  -- Answer key: {"kind":"choice","answer":n} | {"kind":"gap","answers":[[...]]}
  --           | {"kind":"order","accepted":[...]}
  answer         jsonb not null,
  is_active      boolean not null default true
);

create index exam_items_draw_idx on public.exam_items (language_code, level, section) where is_active;

create table public.exam_writing_tasks (
  id             text primary key,
  language_code  text not null references public.languages (code),
  level          public.cefr_level not null,
  prompt         text not null,
  points         jsonb not null,
  min_words      int not null,
  max_words      int not null,
  is_active      boolean not null default true
);

-- Members never read the banks directly: papers come from start_exam().
alter table public.exam_passages enable row level security;
alter table public.exam_items enable row level security;
alter table public.exam_writing_tasks enable row level security;

create policy "Admins manage exam passages" on public.exam_passages for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage exam items" on public.exam_items for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admins manage writing tasks" on public.exam_writing_tasks for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create table public.exam_attempts (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references auth.users (id) on delete cascade,
  language_code     text not null references public.languages (code),
  level             public.cefr_level not null,
  version           text not null,
  status            text not null default 'in_progress'
                    check (status in ('in_progress', 'awaiting_review', 'passed', 'failed')),
  started_at        timestamptz not null default now(),
  deadline          timestamptz not null,
  submitted_at      timestamptz,
  passage_ids       text[] not null,
  item_ids          text[] not null,
  writing_task_id   text not null references public.exam_writing_tasks (id),
  writing_text      text not null default '' check (char_length(writing_text) <= 8000),
  -- {"reading":n,"listening":n,"grammar":n,"writing":n|null}
  section_scores    jsonb,
  overall           int,
  writing_rubric    jsonb,
  writing_feedback  text,
  evaluated_by      text check (evaluated_by in ('ai', 'staff')),
  evaluated_at      timestamptz
);

create index exam_attempts_user_idx on public.exam_attempts (user_id, language_code, level, started_at desc);
-- At most one exam in progress per member, language and level.
create unique index exam_attempts_one_open on public.exam_attempts (user_id, language_code, level)
  where status = 'in_progress';

alter table public.exam_attempts enable row level security;

create policy "Members read their own exam attempts"
  on public.exam_attempts for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_staff()));

create table public.exam_answers (
  attempt_id  uuid not null references public.exam_attempts (id) on delete cascade,
  item_id     text not null,
  response    jsonb not null,
  saved_at    timestamptz not null default now(),
  primary key (attempt_id, item_id)
);

alter table public.exam_answers enable row level security;

create policy "Members read answers of their own attempts"
  on public.exam_answers for select to authenticated
  using (exists (
    select 1 from public.exam_attempts a
    where a.id = attempt_id and (a.user_id = (select auth.uid()) or (select public.is_staff()))
  ));

create table public.achievements (
  id             bigint generated always as identity primary key,
  user_id        uuid not null references auth.users (id) on delete cascade,
  language_code  text not null references public.languages (code),
  level          public.cefr_level not null,
  attempt_id     uuid not null references public.exam_attempts (id),
  kind           text not null default 'level_passed',
  created_at     timestamptz not null default now(),
  unique (user_id, language_code, level, kind)
);

alter table public.achievements enable row level security;

create policy "Members read their own achievements"
  on public.achievements for select to authenticated
  using (user_id = (select auth.uid()));

-- Same normalisation as the client (grading.ts): case, spaces, apostrophes and final
-- punctuation are ignored; accents are not.
create or replace function public.learn_normalize(p text)
returns text
language sql
immutable
set search_path = ''
as $$
  select lower(regexp_replace(regexp_replace(regexp_replace(regexp_replace(
    translate(coalesce(p, ''), '’‘`´', ''''''''''),
    '\s+', ' ', 'g'), '^\s+|\s+$', '', 'g'), '^[¿¡]+', ''), '[.!?;:,]+$', ''));
$$;

-- The paper (questions without answers) for an attempt.
create or replace function public.exam_paper(p_attempt uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'attemptId', a.id,
    'language', a.language_code,
    'level', a.level,
    'version', a.version,
    'status', a.status,
    'startedAt', a.started_at,
    'deadline', a.deadline,
    'passages', coalesce((
      select jsonb_agg(jsonb_build_object('id', p.id, 'section', p.section, 'title', p.title, 'lines', p.lines)
                       order by array_position(a.passage_ids, p.id))
      from public.exam_passages p where p.id = any(a.passage_ids)), '[]'::jsonb),
    'questions', coalesce((
      select jsonb_agg(jsonb_build_object('id', i.id, 'section', i.section, 'passageId', i.passage_id,
                                          'exercise', i.payload)
                       order by array_position(a.item_ids, i.id))
      from public.exam_items i where i.id = any(a.item_ids)), '[]'::jsonb),
    'writing', (select jsonb_build_object('id', w.id, 'prompt', w.prompt, 'points', w.points,
                                           'minWords', w.min_words, 'maxWords', w.max_words)
                from public.exam_writing_tasks w where w.id = a.writing_task_id),
    'writingText', a.writing_text,
    'answers', coalesce((select jsonb_object_agg(x.item_id, x.response)
                         from public.exam_answers x where x.attempt_id = a.id), '{}'::jsonb),
    'sectionScores', a.section_scores,
    'overall', a.overall,
    'writingRubric', a.writing_rubric,
    'writingFeedback', a.writing_feedback,
    'evaluatedBy', a.evaluated_by
  )
  from public.exam_attempts a
  where a.id = p_attempt and (a.user_id = auth.uid() or public.is_staff() or auth.role() = 'service_role');
$$;

create or replace function public.start_exam(p_language_code text, p_level public.cefr_level)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_rules public.learning_settings;
  v_open public.exam_attempts;
  v_last public.exam_attempts;
  v_minutes int;
  v_reading_target int;
  v_listening_target int;
  v_grammar_target int;
  v_passages text[] := '{}';
  v_items text[] := '{}';
  v_count int;
  v_section text;
  v_target int;
  r record;
  v_writing text;
  v_id uuid;
begin
  if v_user is null then raise exception 'Not authenticated' using errcode = '42501'; end if;
  if not public.has_level_access(p_language_code, p_level) then
    raise exception 'This level is locked' using errcode = '42501';
  end if;
  if exists (select 1 from public.level_enrollments where user_id = v_user
             and language_code = p_language_code and level = p_level and status = 'passed') then
    raise exception 'You have already passed this level' using errcode = '22023';
  end if;

  -- Resume an unfinished attempt instead of creating a new one.
  select * into v_open from public.exam_attempts
  where user_id = v_user and language_code = p_language_code and level = p_level and status = 'in_progress';
  if found then
    return public.exam_paper(v_open.id);
  end if;

  select * into v_rules from public.learning_settings where id = 1;
  select * into v_last from public.exam_attempts
  where user_id = v_user and language_code = p_language_code and level = p_level
  order by started_at desc limit 1;
  if found and v_last.submitted_at > now() - make_interval(hours => v_rules.retake_hours) then
    raise exception 'You can retake this exam after %', v_last.submitted_at + make_interval(hours => v_rules.retake_hours)
      using errcode = '54000';
  end if;

  -- Blueprint (mirrors EXAM_BLUEPRINTS in exam-paper.ts).
  select m, rq, lq, gq into v_minutes, v_reading_target, v_listening_target, v_grammar_target
  from (values ('A1', 45, 6, 6, 14), ('A2', 55, 7, 7, 16), ('B1', 70, 8, 8, 18),
               ('B2', 80, 8, 8, 20), ('C1', 90, 8, 8, 20)) as b(lvl, m, rq, lq, gq)
  where lvl = p_level::text;

  -- Reading and listening: whole passages until the question target is reached,
  -- preferring passages not used in the previous attempt.
  foreach v_section in array array['reading', 'listening'] loop
    v_target := case v_section when 'reading' then v_reading_target else v_listening_target end;
    v_count := 0;
    for r in
      select p.id, (select count(*) from public.exam_items i where i.passage_id = p.id and i.is_active) as n
      from public.exam_passages p
      where p.language_code = p_language_code and p.level = p_level and p.section = v_section and p.is_active
      order by (p.id = any(coalesce(v_last.passage_ids, '{}'))), random()
    loop
      exit when v_count >= v_target;
      continue when r.n = 0;
      v_passages := v_passages || r.id;
      v_count := v_count + r.n;
      v_items := v_items || array(
        select i.id from public.exam_items i where i.passage_id = r.id and i.is_active order by i.id);
    end loop;
  end loop;

  v_items := v_items || array(
    select i.id from public.exam_items i
    where i.language_code = p_language_code and i.level = p_level and i.section = 'grammar' and i.is_active
    order by (i.id = any(coalesce(v_last.item_ids, '{}'))), random()
    limit v_grammar_target);

  select w.id into v_writing from public.exam_writing_tasks w
  where w.language_code = p_language_code and w.level = p_level and w.is_active
  order by (w.id = coalesce(v_last.writing_task_id, '')), random() limit 1;

  if v_writing is null or cardinality(v_items) = 0 then
    raise exception 'This exam is not available yet' using errcode = 'P0002';
  end if;

  insert into public.exam_attempts
    (user_id, language_code, level, version, deadline, passage_ids, item_ids, writing_task_id)
  values (v_user, p_language_code, p_level, 'level-exam-v1',
          now() + make_interval(mins => v_minutes), v_passages, v_items, v_writing)
  returning id into v_id;

  return public.exam_paper(v_id);
end;
$$;

-- Loads an attempt (to resume after a refresh, or to show results).
create or replace function public.get_exam_attempt(p_attempt uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$ select public.exam_paper(p_attempt); $$;

create or replace function public.open_attempt_for_update(p_attempt uuid)
returns public.exam_attempts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.exam_attempts;
  v_grace int;
begin
  select * into v from public.exam_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found then raise exception 'Exam not found' using errcode = 'P0002'; end if;
  if v.status <> 'in_progress' then raise exception 'This exam has been submitted' using errcode = '22023'; end if;
  select grace_seconds into v_grace from public.learning_settings where id = 1;
  if now() > v.deadline + make_interval(secs => v_grace) then
    raise exception 'Time is up' using errcode = '22023';
  end if;
  return v;
end;
$$;
revoke execute on function public.open_attempt_for_update(uuid) from public, anon, authenticated;

create or replace function public.save_exam_answer(p_attempt uuid, p_item_id text, p_response jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.exam_attempts := public.open_attempt_for_update(p_attempt);
begin
  if not (p_item_id = any(v.item_ids)) then
    raise exception 'Unknown question' using errcode = '22023';
  end if;
  if pg_column_size(p_response) > 2000 then
    raise exception 'Answer too long' using errcode = '22023';
  end if;
  insert into public.exam_answers (attempt_id, item_id, response)
  values (p_attempt, p_item_id, p_response)
  on conflict (attempt_id, item_id) do update set response = excluded.response, saved_at = now();
end;
$$;

create or replace function public.save_exam_writing(p_attempt uuid, p_text text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.exam_attempts := public.open_attempt_for_update(p_attempt);
begin
  update public.exam_attempts set writing_text = left(coalesce(p_text, ''), 8000) where id = v.id;
end;
$$;

-- Score of one objective item, 0–1.
create or replace function public.score_exam_item(p_answer jsonb, p_payload jsonb, p_response jsonb)
returns numeric
language plpgsql
immutable
set search_path = ''
as $$
declare
  v_total numeric := 0;
  v_n int;
  v_sentence text;
begin
  if p_response is null or p_response = 'null'::jsonb then return 0; end if;
  case p_answer->>'kind'
    when 'choice' then
      return case when jsonb_typeof(p_response) = 'number'
                       and (p_response)::int = (p_answer->>'answer')::int then 1 else 0 end;
    when 'gap' then
      v_n := jsonb_array_length(p_answer->'answers');
      for i in 0 .. v_n - 1 loop
        if exists (
          select 1 from jsonb_array_elements_text(p_answer->'answers'->i) a
          where public.learn_normalize(a) = public.learn_normalize(
            case when jsonb_typeof(p_response) = 'array' then p_response->>i else p_response #>> '{}' end)
            and public.learn_normalize(a) <> ''
        ) then v_total := v_total + 1; end if;
      end loop;
      return v_total / greatest(v_n, 1);
    when 'order' then
      if jsonb_typeof(p_response) <> 'array' then return 0; end if;
      select string_agg(p_payload->'words'->>(t.v::int), ' ' order by t.ord) into v_sentence
      from jsonb_array_elements_text(p_response) with ordinality as t(v, ord);
      return case when exists (
        select 1 from jsonb_array_elements_text(p_answer->'accepted') a
        where public.learn_normalize(a) = public.learn_normalize(v_sentence)) then 1 else 0 end;
    else
      return 0;
  end case;
end;
$$;

-- Applies the passing rules to the current section scores and, on a pass,
-- records the level, unlocks the next one and creates the achievement.
create or replace function public.settle_exam(p_attempt uuid)
returns public.exam_attempts
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.exam_attempts;
  v_rules public.learning_settings;
  s jsonb;
  v_weak boolean;
  v_pending boolean;
  v_overall int;
  v_next public.cefr_level;
begin
  select * into v from public.exam_attempts where id = p_attempt for update;
  select * into v_rules from public.learning_settings where id = 1;
  s := v.section_scores;
  v_pending := s->'writing' is null or s->'writing' = 'null'::jsonb;
  v_weak := exists (select 1 from jsonb_each(s) e
                    where e.value <> 'null'::jsonb and (e.value)::int < v_rules.section_min_pct);
  if not v_pending then
    v_overall := round(((s->>'reading')::int + (s->>'listening')::int + (s->>'grammar')::int + (s->>'writing')::int) / 4.0);
  end if;

  update public.exam_attempts set
    overall = v_overall,
    status = case
      when v_weak then 'failed'
      when v_pending then 'awaiting_review'
      when v_overall >= v_rules.exam_pass_pct then 'passed'
      else 'failed' end
  where id = p_attempt
  returning * into v;

  if v.status = 'passed' then
    insert into public.level_enrollments as e (user_id, language_code, level, status, source, passed_at)
    values (v.user_id, v.language_code, v.level, 'passed', 'exam', now())
    on conflict (user_id, language_code, level)
    do update set status = 'passed', passed_at = now();
    v_next := public.next_cefr(v.level);
    if v_next is not null and v_next <> 'C2' then
      insert into public.level_enrollments (user_id, language_code, level, status, source)
      values (v.user_id, v.language_code, v_next, 'unlocked', 'exam')
      on conflict do nothing;
    end if;
    insert into public.achievements (user_id, language_code, level, attempt_id)
    values (v.user_id, v.language_code, v.level, v.id)
    on conflict do nothing;
  end if;
  return v;
end;
$$;
revoke execute on function public.settle_exam(uuid) from public, anon, authenticated;

create or replace function public.submit_exam(p_attempt uuid)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.exam_attempts;
  v_scores jsonb := '{}'::jsonb;
  v_section text;
begin
  select * into v from public.exam_attempts where id = p_attempt and user_id = auth.uid() for update;
  if not found then raise exception 'Exam not found' using errcode = 'P0002'; end if;
  if v.status <> 'in_progress' then return public.exam_paper(p_attempt); end if;

  foreach v_section in array array['reading', 'listening', 'grammar'] loop
    v_scores := v_scores || jsonb_build_object(v_section, (
      select round(100 * coalesce(sum(public.score_exam_item(i.answer, i.payload, x.response)), 0)
                   / nullif(count(*), 0))::int
      from public.exam_items i
      left join public.exam_answers x on x.attempt_id = v.id and x.item_id = i.id
      where i.id = any(v.item_ids) and i.section = v_section));
  end loop;
  -- An empty writing section is a completed section scored 0; otherwise it waits for evaluation.
  v_scores := v_scores || jsonb_build_object('writing',
    case when btrim(v.writing_text) = '' then to_jsonb(0) else 'null'::jsonb end);

  update public.exam_attempts
  set section_scores = v_scores, submitted_at = now()
  where id = p_attempt;
  perform public.settle_exam(p_attempt);
  return public.exam_paper(p_attempt);
end;
$$;

-- Writing evaluation with the documented rubric: four criteria scored 0–5.
-- Called by staff (review queue) or by the grade-writing Edge Function (service role).
create or replace function public.evaluate_exam_writing(
  p_attempt uuid, p_rubric jsonb, p_feedback text, p_evaluator text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.exam_attempts;
  v_total int;
begin
  if not (public.is_staff() or auth.role() = 'service_role') then
    raise exception 'Only reviewers can evaluate writing' using errcode = '42501';
  end if;
  if p_evaluator not in ('ai', 'staff') then raise exception 'Invalid evaluator' using errcode = '22023'; end if;
  select * into v from public.exam_attempts where id = p_attempt for update;
  if not found or v.status <> 'awaiting_review' then
    raise exception 'This attempt is not waiting for review' using errcode = '22023';
  end if;
  select sum((p_rubric->>k)::int) into v_total
  from unnest(array['task', 'coherence', 'range', 'accuracy']) k
  where (p_rubric->>k)::int between 0 and 5;
  if (select count(*) from unnest(array['task', 'coherence', 'range', 'accuracy']) k
      where (p_rubric->>k)::int between 0 and 5) <> 4 then
    raise exception 'Rubric needs task, coherence, range and accuracy scored 0–5' using errcode = '22023';
  end if;

  update public.exam_attempts set
    section_scores = section_scores || jsonb_build_object('writing', round(v_total * 100 / 20.0)::int),
    writing_rubric = p_rubric,
    writing_feedback = left(coalesce(p_feedback, ''), 3000),
    evaluated_by = p_evaluator,
    evaluated_at = now()
  where id = p_attempt;
  perform public.settle_exam(p_attempt);
  return public.exam_paper(p_attempt);
end;
$$;

revoke execute on function
  public.log_learning_time(text, int),
  public.apply_placement(text, public.cefr_level),
  public.save_lesson_progress(text, text, public.cefr_level, boolean, int, int, int[]),
  public.record_unit_attempt(text, text, public.cefr_level, int, int),
  public.start_exam(text, public.cefr_level),
  public.get_exam_attempt(uuid),
  public.save_exam_answer(uuid, text, jsonb),
  public.save_exam_writing(uuid, text),
  public.submit_exam(uuid),
  public.evaluate_exam_writing(uuid, jsonb, text, text),
  public.exam_paper(uuid)
from public, anon;

grant execute on function
  public.log_learning_time(text, int),
  public.apply_placement(text, public.cefr_level),
  public.save_lesson_progress(text, text, public.cefr_level, boolean, int, int, int[]),
  public.record_unit_attempt(text, text, public.cefr_level, int, int),
  public.start_exam(text, public.cefr_level),
  public.get_exam_attempt(uuid),
  public.save_exam_answer(uuid, text, jsonb),
  public.save_exam_writing(uuid, text),
  public.submit_exam(uuid),
  public.evaluate_exam_writing(uuid, jsonb, text, text)
to authenticated;
grant execute on function public.evaluate_exam_writing(uuid, jsonb, text, text), public.exam_paper(uuid)
to service_role;

-- -----------------------------------------------------------------------------
-- Per-course choices made by the learner (translation language)
-- -----------------------------------------------------------------------------
create table public.course_preferences (
  user_id         uuid not null references auth.users (id) on delete cascade,
  language_code   text not null references public.languages (code),
  gloss_language  text not null check (gloss_language ~ '^[a-z]{2,3}$'),
  updated_at      timestamptz not null default now(),
  primary key (user_id, language_code)
);

alter table public.course_preferences enable row level security;

create policy "Members manage their own course preferences"
  on public.course_preferences for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Writing coach: practice texts and their feedback summary
-- -----------------------------------------------------------------------------
create table public.writing_submissions (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references auth.users (id) on delete cascade,
  language_code     text not null references public.languages (code),
  target_level      public.cefr_level not null,
  prompt_id         text check (char_length(prompt_id) <= 60),
  body              text not null check (char_length(body) <= 8000),
  words             int not null check (words >= 0),
  issues            int not null check (issues >= 0),
  indicative_level  public.cefr_level,
  ai_level          public.cefr_level,
  created_at        timestamptz not null default now()
);

create index writing_submissions_user_idx on public.writing_submissions (user_id, created_at desc);

alter table public.writing_submissions enable row level security;

create policy "Members manage their own writing"
  on public.writing_submissions for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
