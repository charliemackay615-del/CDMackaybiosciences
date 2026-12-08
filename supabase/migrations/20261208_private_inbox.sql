-- Enable safe one-to-one private messaging on an existing website database.
-- Run this once in the Supabase SQL Editor before deploying the inbox page.

create or replace function public.is_conversation_member(target_conversation_id uuid)
returns boolean language sql stable security definer set search_path = ''
as $$
  select exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = target_conversation_id
      and cm.user_id = (select auth.uid())
  );
$$;
revoke all on function public.is_conversation_member(uuid) from public, anon;
grant execute on function public.is_conversation_member(uuid) to authenticated;

drop policy if exists "Participants can read co-memberships" on public.conversation_members;
create policy "Participants can read co-memberships" on public.conversation_members
for select to authenticated using (public.is_conversation_member(conversation_id));

drop policy if exists "Participants can read messages" on public.private_messages;
create policy "Participants can read messages" on public.private_messages
for select to authenticated using (exists (
  select 1 from public.conversation_members cm
  where cm.conversation_id = private_messages.conversation_id
    and cm.user_id = (select auth.uid())
));

drop policy if exists "Participants can send messages as themselves" on public.private_messages;
create policy "Participants can send messages as themselves" on public.private_messages
for insert to authenticated with check (
  sender_id = (select auth.uid()) and exists (
    select 1 from public.conversation_members cm
    where cm.conversation_id = private_messages.conversation_id
      and cm.user_id = (select auth.uid())
  )
);

create or replace function public.start_private_conversation(recipient_id uuid)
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

do $$
begin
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
