-- Run in the Supabase SQL Editor. Review before production deployment.
create extension if not exists pgcrypto;

create type public.member_role as enum ('member','admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Member' check (char_length(display_name) between 1 and 60),
  avatar_path text,
  job_title text check (char_length(job_title) <= 100),
  grades text check (char_length(grades) <= 160),
  institution text check (char_length(institution) <= 120),
  biography text check (char_length(biography) <= 600),
  research_interests text check (char_length(research_interests) <= 240),
  location text check (char_length(location) <= 100),
  website text check (char_length(website) <= 200),
  role public.member_role not null default 'member',
  created_at timestamptz not null default now()
);

create function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, coalesce(nullif(new.raw_user_meta_data ->> 'display_name',''), 'Member'));
  return new;
end;
$$;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure public.handle_new_user();

create function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(select 1 from public.profiles where id = (select auth.uid()) and role = 'admin');
$$;

create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 4000),
  is_deleted boolean not null default false,
  is_public boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now()
);
create table public.conversation_members (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  primary key (conversation_id,user_id)
);
create table public.private_messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create function public.is_conversation_member(target_conversation_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists(
    select 1 from public.conversation_members cm
    where cm.conversation_id = target_conversation_id and cm.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_conversation_member(uuid) from public, anon;
grant execute on function public.is_conversation_member(uuid) to authenticated;

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.private_messages enable row level security;

create policy "Authenticated members can read profiles" on public.profiles
for select to authenticated using (true);
create policy "Members can update their own profile details" on public.profiles
for update to authenticated using (id = (select auth.uid()) or public.is_admin())
with check (id = (select auth.uid()) or public.is_admin());
revoke update on public.profiles from authenticated;
grant update (display_name, avatar_path, job_title, grades, institution, biography,
  research_interests, location, website) on public.profiles to authenticated;
create policy "Members can read active posts" on public.posts
for select to authenticated using (not is_deleted or author_id = (select auth.uid()) or public.is_admin());
create policy "Visitors can read public posts" on public.posts
for select to anon using (is_public and not is_deleted);
create policy "Members can create own posts" on public.posts
for insert to authenticated with check (author_id = (select auth.uid()));
create policy "Authors and admins can moderate posts" on public.posts
for update to authenticated using (author_id = (select auth.uid()) or public.is_admin())
with check (author_id = (select auth.uid()) or public.is_admin());

create policy "Members can read own conversation memberships" on public.conversation_members
for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "Participants can read co-memberships" on public.conversation_members
for select to authenticated using (public.is_conversation_member(conversation_id));
create policy "Participants can read conversations" on public.conversations
for select to authenticated using (exists(select 1 from public.conversation_members cm where cm.conversation_id=id and cm.user_id=(select auth.uid())));
create policy "Participants can read messages" on public.private_messages
for select to authenticated using (exists(
  select 1 from public.conversation_members cm
  where cm.conversation_id=private_messages.conversation_id and cm.user_id=(select auth.uid())
));
create policy "Participants can send messages as themselves" on public.private_messages
for insert to authenticated with check (
  sender_id=(select auth.uid()) and exists(
    select 1 from public.conversation_members cm
    where cm.conversation_id=private_messages.conversation_id and cm.user_id=(select auth.uid())
  )
);

-- Private file sharing for the two participants in an existing conversation.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'member-data-transfers', 'member-data-transfers', false, 10485760,
  array['text/csv','text/tab-separated-values','application/json','text/plain',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']::text[]
)
on conflict (id) do update set public=false, file_size_limit=10485760, allowed_mime_types=excluded.allowed_mime_types;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('member-profile-images', 'member-profile-images', false, 2097152,
  array['image/jpeg','image/png','image/webp']::text[])
on conflict (id) do update set public=false, file_size_limit=2097152, allowed_mime_types=excluded.allowed_mime_types;

create policy "Authenticated members can view profile images" on storage.objects
for select to authenticated using (bucket_id='member-profile-images');
create policy "Members can upload their own profile image" on storage.objects
for insert to authenticated with check (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
);
create policy "Members can update their own profile image" on storage.objects
for update to authenticated using (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
) with check (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
);
create policy "Members can remove their own profile image" on storage.objects
for delete to authenticated using (
  bucket_id='member-profile-images' and (storage.foldername(name))[1]=(select auth.uid())::text
);

create policy "Conversation members can read shared data files" on storage.objects
for select to authenticated using (
  bucket_id='member-data-transfers' and array_length(storage.foldername(name),1)>=3
  and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
create policy "Members can upload data to their conversations" on storage.objects
for insert to authenticated with check (
  bucket_id='member-data-transfers' and array_length(storage.foldername(name),1)>=3
  and (storage.foldername(name))[2]=(select auth.uid())::text
  and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
create policy "Senders can remove their own shared data files" on storage.objects
for delete to authenticated using (
  bucket_id='member-data-transfers' and array_length(storage.foldername(name),1)>=3
  and (storage.foldername(name))[2]=(select auth.uid())::text
  and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);

-- Create or return a one-to-one conversation without letting clients add
-- themselves to conversations or enroll other members.
create function public.start_private_conversation(recipient_id uuid)
returns uuid language plpgsql security definer set search_path = ''
as $$
declare
  caller_id uuid := (select auth.uid());
  found_id uuid;
  created_id uuid;
  pair_key text;
begin
  if caller_id is null then
    raise exception 'Sign in is required to start a conversation.';
  end if;
  if recipient_id is null or recipient_id = caller_id then
    raise exception 'Choose another member to message.';
  end if;
  if not exists (select 1 from public.profiles p where p.id = recipient_id) then
    raise exception 'That member could not be found.';
  end if;

  pair_key := case when caller_id::text < recipient_id::text
    then caller_id::text || ':' || recipient_id::text
    else recipient_id::text || ':' || caller_id::text
  end;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(pair_key, 0));

  select c.id into found_id
  from public.conversations c
  where exists (
      select 1 from public.conversation_members mine
      where mine.conversation_id = c.id and mine.user_id = caller_id
    )
    and exists (
      select 1 from public.conversation_members theirs
      where theirs.conversation_id = c.id and theirs.user_id = recipient_id
    )
    and (select pg_catalog.count(*) from public.conversation_members all_members
         where all_members.conversation_id = c.id) = 2
  order by c.created_at, c.id
  limit 1;

  if found_id is not null then
    return found_id;
  end if;

  insert into public.conversations default values returning id into created_id;
  insert into public.conversation_members (conversation_id, user_id)
  values (created_id, caller_id), (created_id, recipient_id);
  return created_id;
end;
$$;
revoke all on function public.start_private_conversation(uuid) from public, anon;
grant execute on function public.start_private_conversation(uuid) to authenticated;

-- Grant only the table actions used by the member interface. In particular,
-- clients cannot enroll themselves in arbitrary private conversations.
grant usage on schema public to authenticated;
grant select on public.profiles to authenticated;
grant select, insert, update on public.posts to authenticated;
grant select on public.posts to anon;
grant select on public.conversations, public.conversation_members to authenticated;
grant select, insert on public.private_messages to authenticated;
grant execute on function public.is_admin() to authenticated;

-- Enable Realtime for the public discussion feed when the publication exists.
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'posts'
     ) then
    alter publication supabase_realtime add table public.posts;
  end if;
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime'
         and schemaname = 'public'
         and tablename = 'private_messages'
     ) then
    alter publication supabase_realtime add table public.private_messages;
  end if;
end;
$$;

-- The secure one-to-one inbox uses start_private_conversation(uuid) to create
-- conversations. Clients cannot write conversation_members directly.
-- Promote your own account only after registering and verifying your email:
-- update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';
