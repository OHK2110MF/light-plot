-- Light plot database setup. Run once in Supabase › SQL Editor › New query › Run.
-- It creates one table for plots and rules so each signed-in person can only see and change their own.
-- Nothing here deletes data, and it is safe to run again.

create table if not exists public.plots (
  user_id  uuid   not null default auth.uid() references auth.users (id) on delete cascade,
  id       text   not null,
  name     text,
  n        integer,
  updated  bigint not null,
  data     jsonb  not null,
  primary key (user_id, id)
);

alter table public.plots enable row level security;

-- Let signed-in people use the table (the rules below still limit each person to their own plots).
-- Visitors who are not signed in get no access.
grant select, insert, update, delete on public.plots to authenticated;

do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'plots' and policyname = 'read own plots') then
    create policy "read own plots" on public.plots for select to authenticated using (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'plots' and policyname = 'add own plots') then
    create policy "add own plots" on public.plots for insert to authenticated with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'plots' and policyname = 'change own plots') then
    create policy "change own plots" on public.plots for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'plots' and policyname = 'delete own plots') then
    create policy "delete own plots" on public.plots for delete to authenticated using (auth.uid() = user_id);
  end if;
end $$;

-- OPTIONAL: only let school email addresses save plots.
-- Replace yourschool.org, remove the leading "-- " from the three lines below, and run them on their own.
-- create policy "school only" on public.plots as restrictive for all to authenticated
--   using ((auth.jwt() ->> 'email') ilike '%@yourschool.org')
--   with check ((auth.jwt() ->> 'email') ilike '%@yourschool.org');
