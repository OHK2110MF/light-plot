-- Light plot: storage limits. Run once in Supabase › SQL Editor › New query › Run, after supabase.sql.
-- It stops one account from filling the database: each plot can be about 1 MB at most,
-- and each account can keep 100 plots. Nothing here deletes data, and it is safe to run again.
-- Plots already saved are not checked (NOT VALID); every new save is.

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.plots'::regclass and conname = 'plots_data_size') then
    alter table public.plots add constraint plots_data_size check (length(data::text) <= 2000000) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.plots'::regclass and conname = 'plots_data_object') then
    alter table public.plots add constraint plots_data_object check (jsonb_typeof(data) = 'object') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.plots'::regclass and conname = 'plots_id_format') then
    alter table public.plots add constraint plots_id_format check (id ~ '^[A-Za-z0-9_-]{1,40}$') not valid;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.plots'::regclass and conname = 'plots_name_length') then
    alter table public.plots add constraint plots_name_length check (name is null or length(name) <= 200) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.plots'::regclass and conname = 'plots_n_range') then
    alter table public.plots add constraint plots_n_range check (n is null or n between 0 and 3000) not valid;
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.plots'::regclass and conname = 'plots_updated_range') then
    alter table public.plots add constraint plots_updated_range check (updated between 0 and 8640000000000000) not valid;
  end if;
end $$;

-- At most 100 plots per account. Updating a plot that already exists is always allowed.
create or replace function public.plots_limit_per_user()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if exists (select 1 from public.plots where user_id = new.user_id and id = new.id) then
    return new;
  end if;
  if (select count(*) from public.plots where user_id = new.user_id) >= 100 then
    raise exception 'plot_limit' using errcode = 'P0001', hint = 'Each account can keep 100 plots.';
  end if;
  return new;
end;
$$;

-- Only the trigger needs this function; nobody can call it through the API.
revoke execute on function public.plots_limit_per_user() from public, anon, authenticated;

create or replace trigger plots_limit_per_user
  before insert on public.plots
  for each row execute function public.plots_limit_per_user();

-- To check it worked, run this on its own. You should see plots_data_size, plots_data_object, plots_id_format,
-- plots_name_length, plots_n_range, plots_updated_range and the trigger plots_limit_per_user
-- (plots_pkey and plots_user_id_fkey were there already):
-- select conname as name, 'constraint' as kind from pg_constraint where conrelid = 'public.plots'::regclass and conname like 'plots\_%'
-- union all
-- select tgname, 'trigger' from pg_trigger where tgrelid = 'public.plots'::regclass and not tgisinternal;
