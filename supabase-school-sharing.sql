-- Light plot: school sharing. Run once in Supabase › SQL Editor › New query › Run, after supabase.sql.
-- People signed in with an email at a listed school domain (for example @saes.org) can see, and copy,
-- the plots their schoolmates have shared. Changing and deleting stay owner-only.
-- Email addresses at domains that are not listed (gmail.com, outlook.com, ...) share nothing.
-- Nothing here deletes data, and it is safe to run again.

-- 1. The list of school domains. Add another school with:  insert into public.school_domains values ('otherschool.org');
create table if not exists public.school_domains (
  domain text primary key check (domain = lower(domain) and domain ~ '^[a-z0-9-]+(\.[a-z0-9-]+)+$')
);
alter table public.school_domains enable row level security;
grant select on public.school_domains to authenticated;
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'school_domains' and policyname = 'read school domains') then
    create policy "read school domains" on public.school_domains for select to authenticated using (true);
  end if;
end $$;
insert into public.school_domains (domain) values ('saes.org') on conflict do nothing;

-- 2. Who owns each plot, and whether they share it with their school.
alter table public.plots add column if not exists owner_email text;
alter table public.plots add column if not exists owner_domain text;
alter table public.plots add column if not exists shared boolean not null default true;
create index if not exists plots_school_idx on public.plots (owner_domain, updated desc) where shared;

-- 3. The owner's email and domain come from their sign-in, never from what the browser sends.
create or replace function public.plots_stamp_owner()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  em text := lower(coalesce(auth.jwt() ->> 'email', ''));
begin
  if em <> '' then
    new.owner_email := em;
    new.owner_domain := split_part(em, '@', 2);
  elsif current_user in ('anon', 'authenticated') then
    new.owner_email := null;
    new.owner_domain := null;
  end if; -- otherwise (the dashboard), keep what was set
  return new;
end;
$$;
revoke execute on function public.plots_stamp_owner() from public, anon, authenticated;
create or replace trigger plots_stamp_owner
  before insert or update on public.plots
  for each row execute function public.plots_stamp_owner();

-- Fill in the owner for plots saved before this script.
update public.plots p
   set owner_email = lower(u.email), owner_domain = split_part(lower(u.email), '@', 2)
  from auth.users u
 where u.id = p.user_id and p.owner_domain is null and u.email is not null;

-- 4. Schoolmates may read shared plots from their own listed domain. (The existing rules still let
--    everyone read, change and delete their own plots, and nobody else's.)
do $$
begin
  if not exists (select 1 from pg_policies where schemaname = 'public' and tablename = 'plots' and policyname = 'read school plots') then
    create policy "read school plots" on public.plots for select to authenticated using (
      shared
      and owner_domain is not null
      and owner_domain = split_part(lower(coalesce(auth.jwt() ->> 'email', '')), '@', 2)
      and exists (select 1 from public.school_domains d where d.domain = owner_domain)
    );
  end if;
end $$;

-- To check it worked, run this on its own. You should see saes.org, then each plot's owner and sharing setting:
-- select domain from public.school_domains;
-- select owner_email, owner_domain, shared, count(*) from public.plots group by 1, 2, 3;
