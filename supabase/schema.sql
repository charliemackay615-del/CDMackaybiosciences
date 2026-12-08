-- Run in the Supabase SQL Editor. Review before production deployment.
create extension if not exists pgcrypto;

create type public.member_role as enum ('member','admin');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Member' check (char_length(display_name) between 1 and 60),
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

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.conversations enable row level security;
alter table public.conversation_members enable row level security;
alter table public.private_messages enable row level security;

create policy "Authenticated members can read profiles" on public.profiles
for select to authenticated using (true);
create policy "Members can update own display name" on public.profiles
for update to authenticated using (id = (select auth.uid()) or public.is_admin())
with check (id = (select auth.uid()) or public.is_admin());
create policy "Members can read active posts" on public.posts
for select to authenticated using (not is_deleted or author_id = (select auth.uid()) or public.is_admin());
create policy "Members can create own posts" on public.posts
for insert to authenticated with check (author_id = (select auth.uid()));
create policy "Authors and admins can moderate posts" on public.posts
for update to authenticated using (author_id = (select auth.uid()) or public.is_admin())
with check (author_id = (select auth.uid()) or public.is_admin());

create policy "Members can read own conversation memberships" on public.conversation_members
for select to authenticated using (user_id = (select auth.uid()) or public.is_admin());
create policy "Participants can read conversations" on public.conversations
for select to authenticated using (exists(select 1 from public.conversation_members cm where cm.conversation_id=id and cm.user_id=(select auth.uid())));
create policy "Participants can read messages" on public.private_messages
for select to authenticated using (exists(
  select 1 from public.conversation_members cm
  where cm.conversation_id=conversation_id and cm.user_id=(select auth.uid())
));
create policy "Participants can send messages as themselves" on public.private_messages
for insert to authenticated with check (
  sender_id=(select auth.uid()) and exists(
    select 1 from public.conversation_members cm
    where cm.conversation_id=conversation_id and cm.user_id=(select auth.uid())
  )
);

-- Grant only the table actions used by the member interface. In particular,
-- do not allow users to enroll themselves in arbitrary private conversations.
-- Conversation creation/member management needs a trusted RPC or Edge Function
-- before it can be safely enabled; the private inbox UI is not yet implemented.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update on public.posts to authenticated;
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
end;
$$;

-- Private messaging is not enabled until its secure inbox flow is implemented.
-- Promote your own account only after registering and verifying your email:
-- update public.profiles set role='admin' where id='YOUR_AUTH_USER_UUID';
