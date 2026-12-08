-- Optional member profiles and private profile images.
-- Run in the Supabase SQL Editor for the existing project.

alter table public.profiles
  add column if not exists avatar_path text,
  add column if not exists job_title text check (char_length(job_title) <= 100),
  add column if not exists grades text check (char_length(grades) <= 160),
  add column if not exists institution text check (char_length(institution) <= 120),
  add column if not exists biography text check (char_length(biography) <= 600),
  add column if not exists research_interests text check (char_length(research_interests) <= 240),
  add column if not exists location text check (char_length(location) <= 100),
  add column if not exists website text check (char_length(website) <= 200);

-- A table-level UPDATE grant also permits editing the role column. Replace it
-- with grants for profile fields only, while keeping the existing RLS policy.
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_path, job_title, grades, institution, biography,
  research_interests, location, website) on public.profiles to authenticated;

drop policy if exists "Members can update own display name" on public.profiles;
drop policy if exists "Members can update their own profile details" on public.profiles;
create policy "Members can update their own profile details" on public.profiles
for update to authenticated using (id = (select auth.uid()) or public.is_admin())
with check (id = (select auth.uid()) or public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('member-profile-images', 'member-profile-images', false, 2097152,
  array['image/jpeg','image/png','image/webp']::text[])
on conflict (id) do update set
  public = false,
  file_size_limit = 2097152,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Authenticated members can view profile images" on storage.objects;
create policy "Authenticated members can view profile images" on storage.objects
for select to authenticated using (bucket_id='member-profile-images');

drop policy if exists "Members can upload their own profile image" on storage.objects;
create policy "Members can upload their own profile image" on storage.objects
for insert to authenticated with check (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
);

drop policy if exists "Members can update their own profile image" on storage.objects;
create policy "Members can update their own profile image" on storage.objects
for update to authenticated using (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
) with check (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
);

drop policy if exists "Members can remove their own profile image" on storage.objects;
create policy "Members can remove their own profile image" on storage.objects
for delete to authenticated using (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
);
