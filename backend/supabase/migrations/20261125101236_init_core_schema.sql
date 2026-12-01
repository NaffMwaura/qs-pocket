-- 1. Helper function to automatically maintain server-side updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Projects & multi-user membership
create table public.projects (
  id uuid primary key,
  name text not null,
  location text,
  currency text not null default 'KES',
  retention_bps integer not null default 1000, -- 1000 = 10.00%
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('qs', 'contractor', 'client')),
  created_at timestamptz not null default now(),
  primary key (project_id, user_id)
);

create index idx_project_members_user_id on public.project_members (user_id);

-- Automatically enroll the project creator as 'qs'
create or replace function public.handle_new_project_creator()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.project_members (project_id, user_id, role)
  values (new.id, new.created_by, 'qs')
  on conflict do nothing;
  return new;
end;
$$;

create trigger trg_projects_set_updated_at
before update on public.projects
for each row execute function public.set_updated_at();

create trigger trg_projects_add_creator_member
after insert on public.projects
for each row execute function public.handle_new_project_creator();

-- 3. Core synced QS tables (client UUIDs + soft delete + server updated_at)
create table public.boq_items (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  code text not null,
  section text,
  description text not null,
  unit text not null,
  quantity numeric(14, 4) not null default 0,
  rate_cents bigint not null default 0,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_boq_items_project_updated on public.boq_items (project_id, updated_at);

create trigger trg_boq_items_set_updated_at
before update on public.boq_items
for each row execute function public.set_updated_at();

create table public.measurements (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  boq_item_id uuid not null references public.boq_items(id) on delete cascade,
  location text,
  timesing numeric(12, 4) not null default 1,
  length numeric(12, 4) not null default 0,
  width numeric(12, 4) not null default 0,
  height numeric(12, 4) not null default 0,
  is_deduction boolean not null default false,
  supersedes_id uuid references public.measurements(id),
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_measurements_project_updated on public.measurements (project_id, updated_at);

create trigger trg_measurements_set_updated_at
before update on public.measurements
for each row execute function public.set_updated_at();

-- 4. AI suggestions table (ready for future AI sprints; AI writes suggestions, not final numbers)
create table public.ai_suggestions (
  id uuid primary key,
  project_id uuid not null references public.projects(id) on delete cascade,
  source_type text not null check (source_type in ('photo', 'boq_file', 'voice', 'blueprint', 'anomaly')),
  target_table text not null,
  target_id uuid,
  payload jsonb not null,
  confidence numeric(5, 4),
  status text not null default 'pending' check (status in ('pending', 'accepted', 'edited', 'rejected')),
  reviewed_by uuid references auth.users(id),
  reviewed_at timestamptz,
  created_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index idx_ai_suggestions_project_status on public.ai_suggestions (project_id, status, updated_at);

create trigger trg_ai_suggestions_set_updated_at
before update on public.ai_suggestions
for each row execute function public.set_updated_at();

-- 5. Enable Row-Level Security & explicit grants on every table
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.boq_items enable row level security;
alter table public.measurements enable row level security;
alter table public.ai_suggestions enable row level security;

revoke all on public.projects, public.project_members, public.boq_items, public.measurements, public.ai_suggestions from anon, authenticated;
grant select, insert, update, delete on public.projects, public.project_members, public.boq_items, public.measurements, public.ai_suggestions to authenticated;

-- Helper check: is the current user a member of the project?
create or replace function public.is_project_member(target_project_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.project_members m
    where m.project_id = target_project_id
      and m.user_id = (select auth.uid())
  );
$$;

-- Projects policies
create policy "projects_select_member" on public.projects
  for select to authenticated
  using (public.is_project_member(id));

create policy "projects_insert_creator" on public.projects
  for insert to authenticated
  with check (created_by = (select auth.uid()));

create policy "projects_update_member" on public.projects
  for update to authenticated
  using (public.is_project_member(id))
  with check (public.is_project_member(id));

-- Project members policies
create policy "project_members_select_own" on public.project_members
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_project_member(project_id));

-- BOQ items policies
create policy "boq_items_select_member" on public.boq_items
  for select to authenticated
  using (public.is_project_member(project_id));

create policy "boq_items_insert_member" on public.boq_items
  for insert to authenticated
  with check (public.is_project_member(project_id) and created_by = (select auth.uid()));

create policy "boq_items_update_member" on public.boq_items
  for update to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

-- Measurements policies (append-only style: allow select/insert for members; block hard deletes)
create policy "measurements_select_member" on public.measurements
  for select to authenticated
  using (public.is_project_member(project_id));

create policy "measurements_insert_member" on public.measurements
  for insert to authenticated
  with check (public.is_project_member(project_id) and created_by = (select auth.uid()));

create policy "measurements_update_member" on public.measurements
  for update to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));

-- AI suggestions policies
create policy "ai_suggestions_select_member" on public.ai_suggestions
  for select to authenticated
  using (public.is_project_member(project_id));

create policy "ai_suggestions_insert_member" on public.ai_suggestions
  for insert to authenticated
  with check (public.is_project_member(project_id) and created_by = (select auth.uid()));

create policy "ai_suggestions_update_member" on public.ai_suggestions
  for update to authenticated
  using (public.is_project_member(project_id))
  with check (public.is_project_member(project_id));