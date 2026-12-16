-- Light plot: run this once in Supabase › SQL Editor › New query › Run.
-- It makes one table of plots, and rules so each signed-in person can only see and change their own.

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

drop policy if exists "read own plots"   on public.plots;
drop policy if exists "add own plots"    on public.plots;
drop policy if exists "change own plots" on public.plots;
drop policy if exists "delete own plots" on public.plots;

create policy "read own plots"   on public.plots for select to authenticated using (auth.uid() = user_id);
create policy "add own plots"    on public.plots for insert to authenticated with check (auth.uid() = user_id);
create policy "change own plots" on public.plots for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own plots" on public.plots for delete to authenticated using (auth.uid() = user_id);

-- OPTIONAL: only allow school email addresses to save.
-- Replace yourschool.org, remove the leading "-- " from the four lines below, and run them.
-- drop policy if exists "school only" on public.plots;
-- create policy "school only" on public.plots as restrictive for all to authenticated
--   using ((auth.jwt() ->> 'email') ilike '%@yourschool.org')
--   with check ((auth.jwt() ->> 'email') ilike '%@yourschool.org');
