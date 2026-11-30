-- =============================================================================
-- WOLLYO — initial schema
-- Profiles, opportunities, applications, languages and learning progress, all
-- protected by Row Level Security. Private storage buckets for CVs/documents.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Types
-- -----------------------------------------------------------------------------
create type public.app_role as enum ('member', 'editor', 'admin');
create type public.opportunity_type as enum
  ('scholarship', 'internship', 'job', 'fellowship', 'exchange', 'volunteering', 'training');
create type public.work_mode as enum ('onsite', 'remote', 'hybrid');
create type public.funding_type as enum ('fully_funded', 'partially_funded', 'paid', 'unpaid');
create type public.candidate_level as enum ('high_school', 'undergraduate', 'graduate', 'professional');
create type public.publication_status as enum ('draft', 'published', 'archived');
create type public.application_status as enum
  ('saved', 'in_progress', 'submitted', 'interview', 'accepted', 'rejected', 'withdrawn');
create type public.cefr_level as enum ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

-- -----------------------------------------------------------------------------
-- Helpers
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- Profiles (1:1 with auth.users)
-- -----------------------------------------------------------------------------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text check (char_length(full_name) <= 80),
  headline    text check (char_length(headline) <= 120),
  country     text check (char_length(country) <= 60),
  bio         text check (char_length(bio) <= 2000),
  avatar_url  text,
  role        public.app_role not null default 'member',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Role checks used by RLS policies. SECURITY DEFINER so they can read profiles
-- without recursing into the profiles policies; search_path pinned for safety.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;

create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role in ('editor', 'admin')
  );
$$;

-- Create a profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 80));
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

alter table public.profiles enable row level security;

create policy "Members read their own profile; admins read all"
  on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));

create policy "Members update their own profile"
  on public.profiles for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Column-level privileges: members can never change their own `role`.
-- Role changes go through public.set_user_role(), which checks is_admin().
revoke insert, update, delete on public.profiles from anon, authenticated;
grant update (full_name, headline, country, bio, avatar_url) on public.profiles to authenticated;

create or replace function public.set_user_role(target_user uuid, new_role public.app_role)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Only admins can change roles' using errcode = '42501';
  end if;
  if target_user = (select auth.uid()) and new_role <> 'admin' then
    raise exception 'Admins cannot remove their own admin role' using errcode = '42501';
  end if;
  update public.profiles set role = new_role where id = target_user;
end;
$$;

revoke execute on function public.set_user_role(uuid, public.app_role) from public, anon;
grant execute on function public.set_user_role(uuid, public.app_role) to authenticated;

-- -----------------------------------------------------------------------------
-- Opportunities
-- -----------------------------------------------------------------------------
create table public.opportunities (
  id               uuid primary key default gen_random_uuid(),
  slug             text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title            text not null check (char_length(title) between 3 and 160),
  organization     text not null check (char_length(organization) <= 160),
  type             public.opportunity_type not null,
  country          text not null,
  city             text,
  work_mode        public.work_mode not null default 'onsite',
  funding          public.funding_type not null,
  deadline         date,
  languages        text[] not null default '{}',
  levels           public.candidate_level[] not null default '{}',
  tags             text[] not null default '{}',
  summary          text not null check (char_length(summary) <= 400),
  description      text not null,
  benefits         text[] not null default '{}',
  eligibility      text[] not null default '{}',
  how_to_apply     text[] not null default '{}',
  application_url  text check (application_url ~ '^https?://'),
  featured         boolean not null default false,
  status           public.publication_status not null default 'draft',
  published_at     timestamptz,
  created_by       uuid references auth.users (id) on delete set null default auth.uid(),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index opportunities_published_deadline_idx
  on public.opportunities (deadline) where status = 'published';
create index opportunities_type_idx on public.opportunities (type);
create index opportunities_country_idx on public.opportunities (country);

create trigger opportunities_updated_at before update on public.opportunities
  for each row execute function public.set_updated_at();

alter table public.opportunities enable row level security;

create policy "Anyone can read published opportunities"
  on public.opportunities for select to anon, authenticated
  using (status = 'published');

create policy "Staff can read every opportunity"
  on public.opportunities for select to authenticated
  using ((select public.is_staff()));

create policy "Staff can create opportunities"
  on public.opportunities for insert to authenticated
  with check ((select public.is_staff()));

create policy "Staff can update opportunities"
  on public.opportunities for update to authenticated
  using ((select public.is_staff()))
  with check ((select public.is_staff()));

create policy "Admins can delete opportunities"
  on public.opportunities for delete to authenticated
  using ((select public.is_admin()));

-- -----------------------------------------------------------------------------
-- Applications (saved + tracked opportunities, private to each member)
-- -----------------------------------------------------------------------------
create table public.applications (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade default auth.uid(),
  opportunity_id  uuid not null references public.opportunities (id) on delete cascade,
  status          public.application_status not null default 'saved',
  notes           text check (char_length(notes) <= 4000),
  -- Path inside the private `cvs` bucket; must live in the member's own folder.
  cv_path         text check (cv_path is null or cv_path like (user_id::text || '/%')),
  submitted_at    timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (user_id, opportunity_id)
);

create index applications_user_idx on public.applications (user_id, updated_at desc);

create trigger applications_updated_at before update on public.applications
  for each row execute function public.set_updated_at();

alter table public.applications enable row level security;

create policy "Members read their own applications"
  on public.applications for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Members create their own applications"
  on public.applications for insert to authenticated
  with check (
    user_id = (select auth.uid())
    -- Only published opportunities can be saved (the subquery runs under the caller's RLS).
    and exists (select 1 from public.opportunities o where o.id = opportunity_id)
  );

create policy "Members update their own applications"
  on public.applications for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Members delete their own applications"
  on public.applications for delete to authenticated
  using (user_id = (select auth.uid()));

-- -----------------------------------------------------------------------------
-- Languages & learning progress
-- -----------------------------------------------------------------------------
create table public.languages (
  code              text primary key check (code ~ '^[a-z]{2,3}$'),
  name              text not null,
  native_name       text not null,
  pitch             text not null default '',
  levels_available  public.cefr_level[] not null default '{A1}',
  is_active         boolean not null default true,
  sort_order        int not null default 0
);

alter table public.languages enable row level security;

create policy "Anyone can read active languages"
  on public.languages for select to anon, authenticated
  using (is_active or (select public.is_staff()));

create policy "Admins manage languages"
  on public.languages for all to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create table public.language_progress (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  language_code      text not null references public.languages (code),
  current_level      public.cefr_level not null default 'A1',
  xp                 int not null default 0 check (xp >= 0),
  streak_days        int not null default 0 check (streak_days >= 0),
  lessons_completed  int not null default 0 check (lessons_completed >= 0),
  last_activity_at   timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  unique (user_id, language_code)
);

create trigger language_progress_updated_at before update on public.language_progress
  for each row execute function public.set_updated_at();

alter table public.language_progress enable row level security;

-- Read-only for members: XP and streaks are written only by record_quiz_attempt().
create policy "Members read their own progress"
  on public.language_progress for select to authenticated
  using (user_id = (select auth.uid()));

create table public.quiz_attempts (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references auth.users (id) on delete cascade,
  language_code  text not null references public.languages (code),
  quiz_id        text not null check (char_length(quiz_id) <= 64),
  score          int not null check (score >= 0),
  max_score      int not null check (max_score between 1 and 100),
  created_at     timestamptz not null default now(),
  check (score <= max_score)
);

create index quiz_attempts_user_idx on public.quiz_attempts (user_id, created_at desc);

alter table public.quiz_attempts enable row level security;

create policy "Members read their own quiz attempts"
  on public.quiz_attempts for select to authenticated
  using (user_id = (select auth.uid()));

-- Server-side write path for learning progress. Validates input, rate-limits,
-- and updates XP/streak atomically. Runs as definer because members have no
-- direct write access to language_progress or quiz_attempts.
create or replace function public.record_quiz_attempt(
  p_language_code text,
  p_quiz_id text,
  p_score int,
  p_max_score int
)
returns public.language_progress
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_recent int;
  v_progress public.language_progress;
  v_today date := (now() at time zone 'utc')::date;
begin
  if v_user is null then
    raise exception 'Not authenticated' using errcode = '42501';
  end if;
  if p_max_score not between 1 and 100 or p_score not between 0 and p_max_score then
    raise exception 'Invalid score' using errcode = '22023';
  end if;
  if not exists (select 1 from public.languages where code = p_language_code and is_active) then
    raise exception 'Unknown language' using errcode = '22023';
  end if;

  select count(*) into v_recent from public.quiz_attempts
  where user_id = v_user and created_at > now() - interval '1 minute';
  if v_recent >= 10 then
    raise exception 'Too many attempts, please slow down' using errcode = '54000';
  end if;

  insert into public.quiz_attempts (user_id, language_code, quiz_id, score, max_score)
  values (v_user, p_language_code, p_quiz_id, p_score, p_max_score);

  insert into public.language_progress as lp
    (user_id, language_code, xp, streak_days, lessons_completed, last_activity_at)
  values (v_user, p_language_code, p_score * 10, 1, 1, now())
  on conflict (user_id, language_code) do update set
    xp = lp.xp + p_score * 10,
    lessons_completed = lp.lessons_completed + 1,
    streak_days = case
      when (lp.last_activity_at at time zone 'utc')::date = v_today then lp.streak_days
      when (lp.last_activity_at at time zone 'utc')::date = v_today - 1 then lp.streak_days + 1
      else 1
    end,
    last_activity_at = now()
  returning * into v_progress;

  return v_progress;
end;
$$;

revoke execute on function public.record_quiz_attempt(text, text, int, int) from public, anon;
grant execute on function public.record_quiz_attempt(text, text, int, int) to authenticated;

-- -----------------------------------------------------------------------------
-- Storage: private buckets, one folder per user (<user_id>/<file>)
-- -----------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('cvs', 'cvs', false, 5242880, array[
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]),
  ('documents', 'documents', false, 10485760, array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ])
on conflict (id) do nothing;

create policy "Members read their own private files"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('cvs', 'documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Members upload into their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('cvs', 'documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Members update their own private files"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('cvs', 'documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('cvs', 'documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Members delete their own private files"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('cvs', 'documents')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
