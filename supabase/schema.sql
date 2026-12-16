create extension if not exists pgcrypto;


create table if not exists public.hub_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_hub_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.hub_admins where user_id = auth.uid()
  );
$$;

revoke all on function public.is_hub_admin() from public;
grant execute on function public.is_hub_admin() to anon, authenticated;

create table if not exists public.hub_stats (
  id boolean primary key default true check (id),
  registered_members integer check (registered_members is null or registered_members >= 0),
  active_volunteers integer check (active_volunteers is null or active_volunteers >= 0),
  completed_activities integer check (completed_activities is null or completed_activities >= 0),
  upcoming_meetups integer check (upcoming_meetups is null or upcoming_meetups >= 0),
  state_groups integer check (state_groups is null or state_groups >= 0),
  lga_groups integer check (lga_groups is null or lga_groups >= 0),
  updated_at timestamptz not null default now()
);

insert into public.hub_stats (id) values (true) on conflict (id) do nothing;

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 220),
  summary text not null check (length(summary) between 1 and 5000),
  category text not null default 'News' check (category in ('News', 'Announcement', 'Policy')),
  publisher text not null check (length(publisher) between 1 and 160),
  reporter text,
  location text,
  publication_date date,
  source_url text,
  image_url text,
  is_press_release boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 180),
  description text not null check (length(description) between 1 and 3000),
  category text not null,
  event_date date not null,
  event_time text not null,
  venue text,
  online_url text,
  state text,
  lga text,
  organiser text,
  status text not null default 'upcoming' check (status in ('upcoming', 'completed', 'cancelled')),
  is_demo boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (online_url is null or online_url ~ '^https://')
);

create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 180),
  description text not null check (length(description) between 1 and 3000),
  category text not null,
  activity_date date,
  location text,
  image_url text,
  is_demo boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 180),
  state text not null,
  lga text,
  group_type text not null,
  coordinator_name text,
  description text,
  public_email text,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.volunteer_interests (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 100),
  email text not null check (length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
  state text not null,
  interest text not null,
  consent_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table if not exists public.event_rsvps (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  name text not null check (length(name) between 1 and 100),
  email text not null check (length(email) <= 254 and email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'),
  consent_at timestamptz not null,
  attended boolean not null default false,
  created_at timestamptz not null default now(),
  unique (event_id, email)
);

alter table public.events
  add column if not exists safety_contact text,
  add column if not exists safety_info text,
  add column if not exists venue_arrangements text;

alter table public.activities
  add column if not exists organiser text,
  add column if not exists participation_requirements text,
  add column if not exists health_related boolean not null default false,
  add column if not exists health_provider_name text,
  add column if not exists health_provider_license text,
  add column if not exists health_safeguards text,
  add column if not exists health_provider_verified boolean not null default false;

alter table public.activities drop constraint if exists activities_health_publication_requires_verification;
alter table public.activities add constraint activities_health_publication_requires_verification check (
  not published or not health_related or (
    health_provider_verified
    and nullif(trim(health_provider_name), '') is not null
    and nullif(trim(health_provider_license), '') is not null
    and nullif(trim(health_safeguards), '') is not null
  )
);
alter table public.activities drop constraint if exists activities_publication_details_complete;
alter table public.activities add constraint activities_publication_details_complete check (
  not published or (
    activity_date is not null
    and nullif(trim(location), '') is not null
    and nullif(trim(organiser), '') is not null
    and nullif(trim(participation_requirements), '') is not null
  )
) not valid;

create table if not exists public.discussion_sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 180),
  description text not null check (length(description) between 1 and 3000),
  category text not null,
  event_date date not null,
  event_time text not null,
  venue text,
  online_url text,
  state text,
  lga text,
  organiser text,
  safety_contact text,
  safety_info text,
  venue_arrangements text,
  status text not null default 'upcoming' check (status in ('upcoming', 'completed', 'cancelled')),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (online_url is null or online_url ~ '^https://')
);

create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 180),
  description text not null check (length(description) between 1 and 3000),
  category text not null check (category in ('Digital skills workshop', 'Vocational training', 'Apprenticeship', 'Career development', 'Entrepreneurship', 'Educational opportunity')),
  provider text,
  location text,
  deadline date,
  requirements text,
  application_url text check (application_url is null or application_url ~ '^https://'),
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.discussion_topics (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(title) between 1 and 120),
  details text not null check (length(details) between 1 and 1200),
  status text not null default 'pending' check (status in ('pending', 'reviewed', 'declined')),
  created_at timestamptz not null default now()
);

create table if not exists public.safeguarding_personnel (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_safeguarding_personnel()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.safeguarding_personnel where user_id = auth.uid()
  );
$$;

revoke all on function public.is_safeguarding_personnel() from public;
grant execute on function public.is_safeguarding_personnel() to authenticated;

create table if not exists public.safety_resources (
  id uuid primary key default gen_random_uuid(),
  organisation text not null check (length(organisation) between 1 and 180),
  description text not null check (length(description) between 1 and 3000),
  location_scope text not null check (length(location_scope) between 1 and 300),
  contact_details text,
  resource_url text check (resource_url is null or resource_url ~ '^https://'),
  is_emergency boolean not null default false,
  verified boolean not null default false,
  verified_at date,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not published or (
    verified and verified_at is not null
    and (nullif(trim(contact_details), '') is not null or resource_url is not null)
  ))
);

create table if not exists public.safety_reports (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('Harassment or unwanted behaviour', 'Event or participation safety', 'Other safeguarding concern')),
  details text not null check (length(details) between 20 and 3000),
  contact_email text check (contact_email is null or (length(contact_email) <= 254 and contact_email ~* '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$')),
  status text not null default 'new' check (status in ('new', 'reviewing', 'closed')),
  consent_at timestamptz not null,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null
);

alter table public.hub_admins enable row level security;
alter table public.hub_stats enable row level security;
alter table public.news enable row level security;
alter table public.events enable row level security;
alter table public.activities enable row level security;
alter table public.groups enable row level security;
alter table public.volunteer_interests enable row level security;
alter table public.event_rsvps enable row level security;
alter table public.discussion_sessions enable row level security;
alter table public.opportunities enable row level security;
alter table public.discussion_topics enable row level security;
alter table public.safeguarding_personnel enable row level security;
alter table public.safety_resources enable row level security;
alter table public.safety_reports enable row level security;

create policy "Admins can view admin assignments"
  on public.hub_admins for select to authenticated using (public.is_hub_admin());
create policy "Public can read hub stats"
  on public.hub_stats for select to anon, authenticated using (true);
create policy "Admins manage hub stats"
  on public.hub_stats for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

create policy "Published news is public"
  on public.news for select to anon, authenticated
  using (published or public.is_hub_admin());
create policy "Admins manage news"
  on public.news for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

create policy "Published events are public"
  on public.events for select to anon, authenticated
  using (published or public.is_hub_admin());
create policy "Admins manage events"
  on public.events for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

create policy "Published activities are public"
  on public.activities for select to anon, authenticated
  using (published or public.is_hub_admin());
create policy "Admins manage activities"
  on public.activities for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

create policy "Published groups are public"
  on public.groups for select to anon, authenticated
  using (published or public.is_hub_admin());
create policy "Admins manage groups"
  on public.groups for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

create policy "Admins can review volunteer interests"
  on public.volunteer_interests for select to authenticated using (public.is_hub_admin());
create policy "Visitors can submit volunteer interest"
  on public.volunteer_interests for insert to anon, authenticated with check (
    consent_at <= now() and consent_at > now() - interval '10 minutes'
  );

create policy "Admins can review event registrations"
  on public.event_rsvps for select to authenticated using (public.is_hub_admin());
create policy "Admins can manage event attendance"
  on public.event_rsvps for update to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

drop policy if exists "Published discussion sessions are public" on public.discussion_sessions;
create policy "Published discussion sessions are public"
  on public.discussion_sessions for select to anon, authenticated
  using (published or public.is_hub_admin());
drop policy if exists "Admins manage discussion sessions" on public.discussion_sessions;
create policy "Admins manage discussion sessions"
  on public.discussion_sessions for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

drop policy if exists "Published opportunities are public" on public.opportunities;
create policy "Published opportunities are public"
  on public.opportunities for select to anon, authenticated
  using (published or public.is_hub_admin());
drop policy if exists "Admins manage opportunities" on public.opportunities;
create policy "Admins manage opportunities"
  on public.opportunities for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

drop policy if exists "Visitors can suggest discussion topics" on public.discussion_topics;
create policy "Visitors can suggest discussion topics"
  on public.discussion_topics for insert to anon, authenticated with check (
    status = 'pending' and length(trim(title)) > 0 and length(trim(details)) > 0
  );
drop policy if exists "Admins can review discussion topics" on public.discussion_topics;
create policy "Admins can review discussion topics"
  on public.discussion_topics for select to authenticated using (public.is_hub_admin());
drop policy if exists "Admins can update discussion topics" on public.discussion_topics;
create policy "Admins can update discussion topics"
  on public.discussion_topics for update to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

drop policy if exists "Users can view own safeguarding assignment" on public.safeguarding_personnel;
create policy "Users can view own safeguarding assignment"
  on public.safeguarding_personnel for select to authenticated using (user_id = auth.uid());

drop policy if exists "Verified published safety resources are public" on public.safety_resources;
create policy "Verified published safety resources are public"
  on public.safety_resources for select to anon, authenticated
  using (published and verified and verified_at is not null);
drop policy if exists "Admins manage safety resources" on public.safety_resources;
create policy "Admins manage safety resources"
  on public.safety_resources for all to authenticated
  using (public.is_hub_admin()) with check (public.is_hub_admin());

drop policy if exists "Visitors can submit safeguarding reports" on public.safety_reports;
create policy "Visitors can submit safeguarding reports"
  on public.safety_reports for insert to anon, authenticated with check (
    status = 'new' and reviewed_at is null and reviewed_by is null
    and consent_at <= now() and consent_at > now() - interval '10 minutes'
  );
drop policy if exists "Safeguarding personnel can review reports" on public.safety_reports;
create policy "Safeguarding personnel can review reports"
  on public.safety_reports for select to authenticated using (public.is_safeguarding_personnel());
drop policy if exists "Safeguarding personnel can update reports" on public.safety_reports;
create policy "Safeguarding personnel can update reports"
  on public.safety_reports for update to authenticated
  using (public.is_safeguarding_personnel()) with check (public.is_safeguarding_personnel());

revoke all on public.safety_reports from anon, authenticated;
revoke all on public.safeguarding_personnel from anon, authenticated;

create policy "Visitors can RSVP to published upcoming events"
  on public.event_rsvps for insert to anon, authenticated with check (
    consent_at <= now() and consent_at > now() - interval '10 minutes'
    and exists (
      select 1 from public.events e
      where e.id = event_id and e.published and e.status = 'upcoming' and not e.is_demo
    )
  );

grant select on public.hub_stats, public.news, public.events, public.activities, public.groups to anon, authenticated;
grant select on public.discussion_sessions, public.opportunities, public.safety_resources to anon, authenticated;
grant insert on public.volunteer_interests, public.event_rsvps to anon, authenticated;
grant select on public.hub_admins, public.volunteer_interests, public.event_rsvps to authenticated;
grant update on public.event_rsvps to authenticated;
grant insert, update, delete on public.hub_stats, public.news, public.events, public.activities, public.groups to authenticated;
grant insert, update, delete on public.discussion_sessions, public.opportunities, public.safety_resources to authenticated;
grant insert on public.discussion_topics to anon, authenticated;
grant select, update on public.discussion_topics to authenticated;
grant select on public.safeguarding_personnel to authenticated;
grant insert on public.safety_reports to anon, authenticated;
grant select, update on public.safety_reports to authenticated;

insert into public.news (
  title, summary, category, publisher, reporter, location, publication_date, source_url, is_press_release, published
) values (
  'Court Upholds Aliyu Bin Abbas’ ADP Presidential Candidacy',
  'Nigeria Info reports that the Federal High Court in Abuja dismissed a legal challenge to Ambassador Aliyu Bin Abbas’s emergence as the Action Democratic Party’s presidential candidate for the 2027 general election. The report states that the court declined requests to remove his name from INEC’s published candidate list or order a fresh party primary.',
  'News', 'Nigeria Info FM', 'Onuora Aninwobodo', 'Abuja, Nigeria', '2026-12-16',
  'https://www.nigeriainfo.fm/news/homepageabuja/courts-uphold-aliyu-abbas-adp-candidacy-dismiss-suit-against-tunji-ojo/',
  false, true
), (
  'ADP Presents The New Nigeria Manifesto',
  'The ADP, through its presidential candidate, Ambassador Aliyu Bin Abbas, presented The New Nigeria Proposal: An Aliyu Bin Abbas and ADP Manifesto. Its four foundations are Ownership, Monetary Policy, Fiscal Policy and Effective Regulation. The proposal also addresses security, economic reform, food, power, education, transport, productivity, national unity and equal citizenship.',
  'Policy', 'Action Democratic Party', null, 'Abuja, Nigeria', null,
  null, true, true
), (
  'ADP Announces Hon. Chinazam Ike as Vice-Presidential Running Mate',
  'Blueprint reports the announcement of Hon. Chinazam Ike as the running mate to Ambassador Aliyu Bin Abbas for the 2027 presidential election.',
  'News', 'Blueprint', null, null, null,
  'https://blueprint.ng/2027-presidencial-election-adp-candidate-abbas-picks-running-mate/',
  false, true
);

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('hub-images', 'hub-images', true, 5242880, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

grant select on storage.objects to anon, authenticated;
grant insert, update, delete on storage.objects to authenticated;

create policy "Public can view hub images"
  on storage.objects for select to anon, authenticated
  using (bucket_id = 'hub-images');
create policy "Admins can upload hub images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'hub-images' and public.is_hub_admin());
create policy "Admins can update hub images"
  on storage.objects for update to authenticated
  using (bucket_id = 'hub-images' and public.is_hub_admin())
  with check (bucket_id = 'hub-images' and public.is_hub_admin());
create policy "Admins can delete hub images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'hub-images' and public.is_hub_admin());
