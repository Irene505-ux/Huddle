-- Run this in Supabase: SQL Editor > New query > Run

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null default 'New learner',
  bio text default '',
  created_at timestamptz default now()
);

create table huddles (
  id uuid primary key default gen_random_uuid(),
  host_id uuid not null references profiles(id) on delete cascade,
  title text not null,
  topic text not null,
  description text default '',
  starts_at timestamptz not null,
  capacity int not null default 8 check (capacity between 2 and 50),
  created_at timestamptz default now()
);

create table members (
  huddle_id uuid references huddles(id) on delete cascade,
  user_id uuid references profiles(id) on delete cascade,
  primary key (huddle_id, user_id)
);

create table messages (
  id bigint generated always as identity primary key,
  huddle_id uuid not null references huddles(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz default now()
);

-- create a profile automatically when someone signs up
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, name) values (new.id, coalesce(new.raw_user_meta_data->>'name', 'New learner'));
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

-- helper used by message policies (avoids recursive RLS)
create function is_member(h uuid) returns boolean language sql security definer set search_path = public as $$
  select exists (select 1 from members where huddle_id = h and user_id = auth.uid())
$$;

alter table profiles enable row level security;
alter table huddles  enable row level security;
alter table members  enable row level security;
alter table messages enable row level security;

create policy "profiles readable"   on profiles for select to authenticated using (true);
create policy "edit own profile"    on profiles for update to authenticated using (id = auth.uid());

create policy "huddles readable"    on huddles for select to authenticated using (true);
create policy "host creates"        on huddles for insert to authenticated with check (host_id = auth.uid());
create policy "host edits"          on huddles for update to authenticated using (host_id = auth.uid());
create policy "host deletes"        on huddles for delete to authenticated using (host_id = auth.uid());

create policy "members readable"    on members for select to authenticated using (true);
create policy "join as yourself"    on members for insert to authenticated with check (user_id = auth.uid());
create policy "leave as yourself"   on members for delete to authenticated using (user_id = auth.uid());

create policy "members read chat"   on messages for select to authenticated using (is_member(huddle_id));
create policy "members write chat"  on messages for insert to authenticated
  with check (user_id = auth.uid() and is_member(huddle_id));

-- live chat
alter publication supabase_realtime add table messages;
