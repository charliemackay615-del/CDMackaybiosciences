-- Allow members to opt individual posts into the public homepage feed.
-- Existing posts remain private because the new flag defaults to false.
alter table public.posts
  add column if not exists is_public boolean not null default false;

drop policy if exists "Visitors can read public posts" on public.posts;
create policy "Visitors can read public posts" on public.posts
for select to anon using (is_public and not is_deleted);

grant select on public.posts to anon;
