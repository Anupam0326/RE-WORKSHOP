-- Migration: Add public.site_copy table for editable website copy
-- Date: 2026-11-24

create table if not exists public.site_copy (
  key         text        primary key check (key ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  value       text        not null default '',
  section     text        not null default 'General',
  label       text        not null default '',
  updated_at  timestamptz not null default now()
);

drop trigger if exists site_copy_touch on public.site_copy;
create trigger site_copy_touch
  before update on public.site_copy
  for each row execute function public.touch_updated_at();

revoke all on public.site_copy from anon, authenticated;
grant select on public.site_copy to anon;
grant select, insert, update, delete on public.site_copy to authenticated;
grant all on public.site_copy to service_role;

alter table public.site_copy enable row level security;

drop policy if exists "Site copy is public" on public.site_copy;
create policy "Site copy is public" on public.site_copy
  for select to anon, authenticated using (true);

drop policy if exists "Admins insert site copy" on public.site_copy;
create policy "Admins insert site copy" on public.site_copy
  for insert to authenticated with check ((select private.is_admin()));

drop policy if exists "Admins update site copy" on public.site_copy;
create policy "Admins update site copy" on public.site_copy
  for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));

drop policy if exists "Admins delete site copy" on public.site_copy;
create policy "Admins delete site copy" on public.site_copy
  for delete to authenticated using ((select private.is_admin()));
