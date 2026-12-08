-- Private science-data file transfers between members of an existing inbox conversation.
-- Run after 20261208_private_inbox.sql in the Supabase SQL Editor.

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

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'member-data-transfers',
  'member-data-transfers',
  false,
  10485760,
  array[
    'text/csv',
    'text/tab-separated-values',
    'application/json',
    'text/plain',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ]::text[]
)
on conflict (id) do update set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Conversation members can read shared data files" on storage.objects;
create policy "Conversation members can read shared data files" on storage.objects
for select to authenticated using (
  bucket_id = 'member-data-transfers'
  and array_length(storage.foldername(name), 1) >= 3
  and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "Members can upload data to their conversations" on storage.objects;
create policy "Members can upload data to their conversations" on storage.objects
for insert to authenticated with check (
  bucket_id = 'member-data-transfers'
  and array_length(storage.foldername(name), 1) >= 3
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "Senders can remove their own shared data files" on storage.objects;
create policy "Senders can remove their own shared data files" on storage.objects
for delete to authenticated using (
  bucket_id = 'member-data-transfers'
  and array_length(storage.foldername(name), 1) >= 3
  and (storage.foldername(name))[2] = (select auth.uid())::text
  and public.is_conversation_member(((storage.foldername(name))[1])::uuid)
);
