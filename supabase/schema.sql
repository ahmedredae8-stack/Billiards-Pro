-- schema.sql — شغّله مرة واحدة من Supabase: SQL Editor ← New query ← Run
-- بيعمل: ملفات اللاعبين، الحفظ السحابي، الأصدقاء، الرسائل، وصلاحيات الأمان (RLS)

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  pid text not null unique check (pid ~ '^[a-z0-9]{8}$'),
  name text not null default 'لاعب' check (char_length(name) between 1 and 20),
  avatar text check (avatar is null or char_length(avatar) <= 120000),
  level int not null default 1 check (level between 1 and 9999),
  wins int not null default 0 check (wins >= 0),
  played int not null default 0 check (played >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists profiles_name_idx on public.profiles (lower(name));

create table if not exists public.player_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.friend_requests (
  id bigint generated always as identity primary key,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending' check (status in ('pending','accepted')),
  created_at timestamptz not null default now(),
  check (from_id <> to_id)
);
create unique index if not exists friend_pair_uq on public.friend_requests (least(from_id,to_id), greatest(from_id,to_id));

create table if not exists public.messages (
  id bigint generated always as identity primary key,
  from_id uuid not null references public.profiles(id) on delete cascade,
  to_id uuid references public.profiles(id) on delete cascade,  -- null = الدردشة العامة
  body text not null check (char_length(body) between 1 and 200),
  created_at timestamptz not null default now()
);
create index if not exists messages_to_idx on public.messages (to_id, created_at desc);
create index if not exists messages_from_idx on public.messages (from_id, created_at desc);

create or replace function public.are_friends(a uuid, b uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists(select 1 from public.friend_requests
    where status='accepted' and ((from_id=a and to_id=b) or (from_id=b and to_id=a)));
$$;

alter table public.profiles enable row level security;
alter table public.player_state enable row level security;
alter table public.friend_requests enable row level security;
alter table public.messages enable row level security;

drop policy if exists "profiles read" on public.profiles;
create policy "profiles read" on public.profiles for select to authenticated using (true);
drop policy if exists "profiles insert own" on public.profiles;
create policy "profiles insert own" on public.profiles for insert to authenticated with check (id = auth.uid());
drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "state own" on public.player_state;
create policy "state own" on public.player_state for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

drop policy if exists "fr read" on public.friend_requests;
create policy "fr read" on public.friend_requests for select to authenticated using (auth.uid() in (from_id, to_id));
drop policy if exists "fr send" on public.friend_requests;
create policy "fr send" on public.friend_requests for insert to authenticated with check (from_id = auth.uid() and status = 'pending');
drop policy if exists "fr accept" on public.friend_requests;
create policy "fr accept" on public.friend_requests for update to authenticated using (to_id = auth.uid()) with check (to_id = auth.uid() and status = 'accepted');
drop policy if exists "fr delete" on public.friend_requests;
create policy "fr delete" on public.friend_requests for delete to authenticated using (auth.uid() in (from_id, to_id));

drop policy if exists "msg read" on public.messages;
create policy "msg read" on public.messages for select to authenticated using (to_id is null or auth.uid() in (from_id, to_id));
drop policy if exists "msg send" on public.messages;
create policy "msg send" on public.messages for insert to authenticated with check (
  from_id = auth.uid() and (to_id is null or public.are_friends(auth.uid(), to_id)));

-- منع تعديل ملف اللاعب من غير صاحبه + منع تغيير الـ pid بعد إنشائه
create or replace function public.profiles_guard() returns trigger language plpgsql as $$
begin new.pid := old.pid; new.id := old.id; new.updated_at := now(); return new; end $$;
drop trigger if exists profiles_guard on public.profiles;
create trigger profiles_guard before update on public.profiles for each row execute function public.profiles_guard();

grant select, insert, update on public.profiles to authenticated;
grant select, insert, update on public.player_state to authenticated;
grant select, insert, update, delete on public.friend_requests to authenticated;
grant select, insert on public.messages to authenticated;
revoke all on public.profiles, public.player_state, public.friend_requests, public.messages from anon;

-- تفعيل التحديث اللحظي للرسائل وطلبات الصداقة
do $$ begin
  begin alter publication supabase_realtime add table public.messages; exception when duplicate_object then null; end;
  begin alter publication supabase_realtime add table public.friend_requests; exception when duplicate_object then null; end;
end $$;
