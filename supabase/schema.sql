-- IKHLAAS School Management System
-- Initial PostgreSQL schema for one school: KG and Primary Class 1-8.
-- Designed for Supabase (PostgreSQL) with Row Level Security.
--
-- This script is idempotent: it is safe to run more than once.
-- It intentionally contains NO sample or fake student records.

-- ---------------------------------------------------------------------------
-- Extensions
-- ---------------------------------------------------------------------------
create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- profiles
-- One row per authenticated user (auth.users). Links users to application roles.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role text not null default 'parent'
    check (role in ('admin', 'teacher', 'accountant', 'parent')),
  created_at timestamptz not null default now()
);

create index if not exists profiles_role_idx on public.profiles (role);

alter table public.profiles enable row level security;

-- A user may read their own profile row.
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

-- A user may update their own profile row.
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- A user may insert their own profile row.
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
  on public.profiles
  for insert
  to authenticated
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- teachers
-- ---------------------------------------------------------------------------
create table if not exists public.teachers (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid references public.profiles (id) on delete set null,
  full_name text not null,
  email text,
  phone text,
  created_at timestamptz not null default now()
);

create index if not exists teachers_profile_id_idx on public.teachers (profile_id);

alter table public.teachers enable row level security;

drop policy if exists "teachers_authenticated_all" on public.teachers;
create policy "teachers_authenticated_all"
  on public.teachers
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- students
-- ---------------------------------------------------------------------------
create table if not exists public.students (
  id uuid primary key default gen_random_uuid(),
  admission_no text not null unique,
  full_name text not null,
  gender text not null check (gender in ('Male', 'Female')),
  class_name text not null check (class_name in (
    'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4',
    'Class 5', 'Class 6', 'Class 7', 'Class 8'
  )),
  guardian_name text,
  guardian_phone text,
  status text not null default 'active'
    check (status in ('active', 'inactive', 'graduated', 'transferred')),
  created_at timestamptz not null default now()
);

create index if not exists students_class_name_idx on public.students (class_name);
create index if not exists students_status_idx on public.students (status);

alter table public.students enable row level security;

drop policy if exists "students_authenticated_all" on public.students;
create policy "students_authenticated_all"
  on public.students
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- attendance
-- ---------------------------------------------------------------------------
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  date date not null,
  status text not null check (status in ('Present', 'Absent', 'Late', 'Excused')),
  created_at timestamptz not null default now(),
  constraint attendance_student_date_key unique (student_id, date)
);

create index if not exists attendance_student_id_idx on public.attendance (student_id);
create index if not exists attendance_date_idx on public.attendance (date);

alter table public.attendance enable row level security;

drop policy if exists "attendance_authenticated_all" on public.attendance;
create policy "attendance_authenticated_all"
  on public.attendance
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- fees
-- ---------------------------------------------------------------------------
create table if not exists public.fees (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  description text not null,
  amount numeric(12, 2) not null check (amount >= 0),
  due_date date,
  created_at timestamptz not null default now()
);

create index if not exists fees_student_id_idx on public.fees (student_id);
create index if not exists fees_due_date_idx on public.fees (due_date);

alter table public.fees enable row level security;

drop policy if exists "fees_authenticated_all" on public.fees;
create policy "fees_authenticated_all"
  on public.fees
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- payments
-- ---------------------------------------------------------------------------
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.students (id) on delete cascade,
  fee_id uuid references public.fees (id) on delete set null,
  amount numeric(12, 2) not null check (amount > 0),
  method text not null check (method in ('cash', 'bank', 'mobile_money', 'other')),
  reference text,
  paid_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create index if not exists payments_student_id_idx on public.payments (student_id);
create index if not exists payments_fee_id_idx on public.payments (fee_id);
create index if not exists payments_paid_at_idx on public.payments (paid_at);

alter table public.payments enable row level security;

drop policy if exists "payments_authenticated_all" on public.payments;
create policy "payments_authenticated_all"
  on public.payments
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- exams
-- ---------------------------------------------------------------------------
create table if not exists public.exams (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  class_name text not null check (class_name in (
    'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4',
    'Class 5', 'Class 6', 'Class 7', 'Class 8'
  )),
  date date not null,
  term text,
  academic_year text,
  created_at timestamptz not null default now()
);

create index if not exists exams_class_name_idx on public.exams (class_name);
create index if not exists exams_date_idx on public.exams (date);

alter table public.exams enable row level security;

drop policy if exists "exams_authenticated_all" on public.exams;
create policy "exams_authenticated_all"
  on public.exams
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- results
-- ---------------------------------------------------------------------------
create table if not exists public.results (
  id uuid primary key default gen_random_uuid(),
  exam_id uuid not null references public.exams (id) on delete cascade,
  student_id uuid not null references public.students (id) on delete cascade,
  subject text not null,
  marks numeric(6, 2) check (marks >= 0),
  max_marks numeric(6, 2) not null check (max_marks > 0),
  created_at timestamptz not null default now(),
  constraint results_exam_student_subject_key unique (exam_id, student_id, subject)
);

create index if not exists results_exam_id_idx on public.results (exam_id);
create index if not exists results_student_id_idx on public.results (student_id);

alter table public.results enable row level security;

drop policy if exists "results_authenticated_all" on public.results;
create policy "results_authenticated_all"
  on public.results
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- homework
-- ---------------------------------------------------------------------------
create table if not exists public.homework (
  id uuid primary key default gen_random_uuid(),
  class_name text not null check (class_name in (
    'KG', 'Class 1', 'Class 2', 'Class 3', 'Class 4',
    'Class 5', 'Class 6', 'Class 7', 'Class 8'
  )),
  subject text not null,
  title text not null,
  details text,
  due_date date,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists homework_class_name_idx on public.homework (class_name);
create index if not exists homework_due_date_idx on public.homework (due_date);
create index if not exists homework_created_by_idx on public.homework (created_by);

alter table public.homework enable row level security;

drop policy if exists "homework_authenticated_all" on public.homework;
create policy "homework_authenticated_all"
  on public.homework
  for all
  to authenticated
  using (true)
  with check (true);

-- ---------------------------------------------------------------------------
-- Trigger: automatically create a profile row when a new auth user signs up.
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', new.email, 'New user'),
    coalesce(new.raw_user_meta_data ->> 'role', 'parent')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
