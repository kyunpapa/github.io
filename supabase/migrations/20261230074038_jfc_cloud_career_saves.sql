-- Separate from the existing Realtime match channels.
begin;
create table public.jfc_cloud_careers (
  user_id uuid not null references auth.users(id) on delete cascade,
  career_id text not null check (career_id ~ '^[A-Za-z0-9_-]{4,24}$'),
  revision bigint not null default 1 check (revision >= 1),
  save jsonb not null check (
    jsonb_typeof(save) = 'object'
    and coalesce(save->>'id', '') = career_id
    and octet_length(save::text) <= 4000000
  ),
  device text not null default '' check (char_length(device) <= 80),
  updated_at timestamptz not null default now(),
  primary key (user_id, career_id)
);
alter table public.jfc_cloud_careers enable row level security;
revoke all on public.jfc_cloud_careers from anon, authenticated;
grant select on public.jfc_cloud_careers to authenticated;
grant insert (user_id, career_id, save, device) on public.jfc_cloud_careers to authenticated;
grant update (save, device) on public.jfc_cloud_careers to authenticated;
grant delete on public.jfc_cloud_careers to authenticated;
create policy "own career read" on public.jfc_cloud_careers
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "own career insert" on public.jfc_cloud_careers
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own career update" on public.jfc_cloud_careers
  for update to authenticated using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "own career delete" on public.jfc_cloud_careers
  for delete to authenticated using ((select auth.uid()) = user_id);
create function public.jfc_cloud_career_revision() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end;
$$;
revoke all on function public.jfc_cloud_career_revision() from public, anon, authenticated;
create trigger jfc_career_revision before update on public.jfc_cloud_careers
for each row execute function public.jfc_cloud_career_revision();
commit;
