-- Additive alignment for Kinetic stack persistence.
-- Apply in the SaveSense Supabase SQL editor if the CLI/MCP cannot reach the project.

alter table public.shared_entries
  add column if not exists analysis jsonb,
  add column if not exists watched boolean not null default false,
  add column if not exists calendar_added boolean not null default false,
  add column if not exists price_alert boolean not null default false,
  add column if not exists category_override text,
  add column if not exists analyzed_at timestamptz;

do $$
begin
  if not exists (
    select 1
    from pg_policies
    where schemaname = 'public'
      and tablename = 'shared_entries'
      and policyname = 'Users can update their own entries'
  ) then
    create policy "Users can update their own entries"
    on public.shared_entries
    for update
    to authenticated
    using ((select auth.uid()) = user_id)
    with check ((select auth.uid()) = user_id);
  end if;
end
$$;

create index if not exists shared_entries_user_created_idx
  on public.shared_entries (user_id, created_at desc);

create index if not exists shared_entries_user_unprocessed_idx
  on public.shared_entries (user_id, created_at desc)
  where is_processed = false;
