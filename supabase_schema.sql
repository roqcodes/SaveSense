-- SaveSense shared_entries schema (source of truth for the Kinetic stack)

create table if not exists public.shared_entries (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  content_type text not null,
  value text not null,
  platform text,
  metadata jsonb default '{}'::jsonb,
  is_processed boolean default false,
  analysis jsonb,
  watched boolean not null default false,
  calendar_added boolean not null default false,
  price_alert boolean not null default false,
  category_override text,
  analyzed_at timestamptz
);

alter table public.shared_entries enable row level security;

drop policy if exists "Users can view their own entries" on public.shared_entries;
create policy "Users can view their own entries"
on public.shared_entries for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own entries" on public.shared_entries;
create policy "Users can insert their own entries"
on public.shared_entries for insert
to authenticated
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own entries" on public.shared_entries;
create policy "Users can update their own entries"
on public.shared_entries for update
to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own entries" on public.shared_entries;
create policy "Users can delete their own entries"
on public.shared_entries for delete
to authenticated
using ((select auth.uid()) = user_id);

create index if not exists shared_entries_user_created_idx
  on public.shared_entries (user_id, created_at desc);

create index if not exists shared_entries_user_unprocessed_idx
  on public.shared_entries (user_id, created_at desc)
  where is_processed = false;
