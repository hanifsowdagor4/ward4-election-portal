-- ৪নং ওয়ার্ড পোর্টাল: Supabase SQL schema
-- Supabase Dashboard > SQL Editor-এ সম্পূর্ণ SQL চালান।
-- প্রথম Super Admin: Authentication > Users থেকে ইউজার তৈরি করে তার UUID নিচের INSERT-এ বসান।

create table if not exists public.admin_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin','editor')),
  display_name text,
  created_at timestamptz not null default now()
);

create table if not exists public.site_content (
  id uuid primary key default gen_random_uuid(),
  content_type text not null check (content_type in ('candidate','manifesto','promise','notice','gallery','campaign_material')),
  title text not null,
  body text,
  media_url text,
  is_published boolean not null default false,
  created_by uuid references auth.users(id),
  updated_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.public_feedback (
  id uuid primary key default gen_random_uuid(),
  display_name text,
  message text not null check (char_length(message) between 3 and 1500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  reviewed_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- Future voter-document metadata only; no voter rows are seeded or made public.
create table if not exists public.voter_document_registry (
  id uuid primary key default gen_random_uuid(),
  document_title text not null,
  storage_path text not null,
  legal_basis_note text not null,
  access_reviewed boolean not null default false,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create or replace function public.current_admin_role()
returns text language sql stable security definer set search_path = public
as $$
  select role from public.admin_profiles where user_id = auth.uid()
$$;

alter table public.admin_profiles enable row level security;
alter table public.site_content enable row level security;
alter table public.public_feedback enable row level security;
alter table public.voter_document_registry enable row level security;

-- Admins can read their own profile; only Super Admin can view/manage all admin profiles.
drop policy if exists "admins read own profile" on public.admin_profiles;
create policy "admins read own profile" on public.admin_profiles
for select to authenticated using (user_id = auth.uid() or public.current_admin_role() = 'super_admin');
drop policy if exists "super admin manage admins" on public.admin_profiles;
create policy "super admin manage admins" on public.admin_profiles
for all to authenticated using (public.current_admin_role() = 'super_admin')
with check (public.current_admin_role() = 'super_admin');

-- Public can read published content. Admins can manage all content.
drop policy if exists "public read published content" on public.site_content;
create policy "public read published content" on public.site_content
for select to anon, authenticated using (is_published = true or public.current_admin_role() in ('super_admin','editor'));
drop policy if exists "admins manage content" on public.site_content;
create policy "admins manage content" on public.site_content
for all to authenticated using (public.current_admin_role() in ('super_admin','editor'))
with check (public.current_admin_role() in ('super_admin','editor'));

-- Public feedback submissions are insert-only for anonymous visitors.
drop policy if exists "public submit feedback" on public.public_feedback;
create policy "public submit feedback" on public.public_feedback
for insert to anon, authenticated with check (status = 'pending' and reviewed_by is null);
drop policy if exists "admins read feedback" on public.public_feedback;
create policy "admins read feedback" on public.public_feedback
for select to authenticated using (public.current_admin_role() in ('super_admin','editor'));
drop policy if exists "admins moderate feedback" on public.public_feedback;
create policy "admins moderate feedback" on public.public_feedback
for update to authenticated using (public.current_admin_role() in ('super_admin','editor'))
with check (public.current_admin_role() in ('super_admin','editor'));

-- Sensitive voter-document registry: Super Admin only; no public policy.
drop policy if exists "super admins manage voter docs" on public.voter_document_registry;
create policy "super admins manage voter docs" on public.voter_document_registry
for all to authenticated using (public.current_admin_role() = 'super_admin')
with check (public.current_admin_role() = 'super_admin');

-- Bootstrap your first Super Admin after creating the user in Authentication > Users.
-- Replace UUID with that user's actual UUID, then uncomment and run:
-- insert into public.admin_profiles(user_id, role, display_name)
-- values ('PASTE-AUTH-USER-UUID-HERE', 'super_admin', 'Primary Admin');

-- Add another administrator as editor (run only as project owner/Super Admin):
-- insert into public.admin_profiles(user_id, role, display_name)
-- values ('PASTE-OTHER-USER-UUID-HERE', 'editor', 'Editor Name');

-- IMPORTANT:
-- Never put the Supabase service_role key in browser code or public repositories.
-- Do not upload voter rolls until lawful authority, purpose limitation, consent/notice
-- requirements, access controls, retention and audit logging have been reviewed.
