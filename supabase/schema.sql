-- Parcade accounts (Nov 30). Paste into Supabase → SQL Editor → Run. Safe to run again.
-- profiles: your unique name and an optional backup email (a note only: nothing is ever sent to it).
-- saves: your campaign save, the same JSON this browser keeps in localStorage 'parcade-campaign'.
-- playtime: seconds played per player, day, mode and device. Players can't read it; open the view playtime_by_player in the Table Editor.
-- Row Level Security: a player reads and writes only their own rows.

create table if not exists public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null check (char_length(name) between 1 and 12),
  backup_email text check (backup_email is null or char_length(backup_email) <= 254),
  created_at timestamptz not null default now()
);
create unique index if not exists profiles_name_key on public.profiles (lower(name));
-- shortcut: unverified, so someone could claim another person's email first; they can still sign up without one.
create unique index if not exists profiles_backup_email_key on public.profiles (lower(backup_email));

create table if not exists public.saves (
  id uuid primary key references auth.users on delete cascade,
  data text not null check (char_length(data) < 200000),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.saves enable row level security;
grant select, insert, update on public.profiles, public.saves to authenticated;

drop policy if exists "own profile read" on public.profiles;
drop policy if exists "own profile add" on public.profiles;
drop policy if exists "own profile edit" on public.profiles;
create policy "own profile read" on public.profiles for select to authenticated using (id = auth.uid());
create policy "own profile add" on public.profiles for insert to authenticated with check (id = auth.uid());
create policy "own profile edit" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

drop policy if exists "own save read" on public.saves;
drop policy if exists "own save add" on public.saves;
drop policy if exists "own save edit" on public.saves;
create policy "own save read" on public.saves for select to authenticated using (id = auth.uid());
create policy "own save add" on public.saves for insert to authenticated with check (id = auth.uid());
create policy "own save edit" on public.saves for update to authenticated using (id = auth.uid()) with check (id = auth.uid());

-- PARCORE is the dev name: no player can take it. Adrian sets it on his own row in the Table Editor, which runs as the owner, not as a player.
create or replace function public.guard_name() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user in ('anon', 'authenticated') and lower(new.name) = 'parcore'
     and (tg_op = 'INSERT' or lower(old.name) <> 'parcore') then
    raise exception 'name reserved' using errcode = '23505';
  end if;
  return new;
end $$;
drop trigger if exists guard_name on public.profiles;
create trigger guard_name before insert or update of name on public.profiles for each row execute function public.guard_name();

-- The server's clock decides which save is newer, not the player's.
create or replace function public.stamp_save() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists stamp_save on public.saves;
create trigger stamp_save before insert or update on public.saves for each row execute function public.stamp_save();

-- Is a name free? Asked before making an account, so nobody ends up with an account and no name.
create or replace function public.name_free(n text) returns boolean language sql stable security definer set search_path = '' as $$
  select lower(trim(n)) <> 'parcore' and not exists (select 1 from public.profiles where lower(name) = lower(trim(n)));
$$;

-- Name or backup email to the hidden login email of a password account. Never returns a real (Google) email.
create or replace function public.login_email(handle text) returns text language sql stable security definer set search_path = '' as $$
  select u.email from public.profiles p join auth.users u on u.id = p.id
  where (lower(p.name) = lower(trim(handle)) or lower(p.backup_email) = lower(trim(handle)))
    and u.email like '%@players.parcade.invalid'
  limit 1;
$$;

revoke execute on function public.name_free(text), public.login_email(text) from public;
grant execute on function public.name_free(text), public.login_email(text) to anon, authenticated;

-- ---------- Playtime (Dec 2) ----------
create table if not exists public.playtime (
  id uuid references auth.users on delete cascade,
  day date,
  mode text check (mode in ('campaign', 'practice', 'pvp')),
  device smallint check (device between 0 and 999),
  secs integer not null check (secs between 0 and 86400),
  primary key (id, day, mode, device)
);
-- No policies: players only write, and only through add_playtime.
alter table public.playtime enable row level security;
revoke all on public.playtime from anon, authenticated;

-- A device sends its running total for the day, so sending twice is harmless. Days that can't be real are dropped.
create or replace function public.add_playtime(d date, m text, dev integer, s integer) returns void
language sql security definer set search_path = '' as $$
  insert into public.playtime as p (id, day, mode, device, secs)
  select auth.uid(), d, m, dev, s where d between current_date - 400 and current_date + 1
  on conflict (id, day, mode, device) do update set secs = greatest(p.secs, excluded.secs);
$$;
revoke execute on function public.add_playtime(date, text, integer, integer) from public, anon;
grant execute on function public.add_playtime(date, text, integer, integer) to authenticated;

create or replace view public.playtime_by_player with (security_invoker = true) as
  select name, (sum(secs) / 3600) || 'h ' || (sum(secs) / 60 % 60) || 'm' as played, sum(secs) / 60 as total_minutes,
    sum(campaign) / 60 as campaign_minutes, sum(practice) / 60 as practice_minutes, sum(pvp) / 60 as pvp_minutes,
    max(day) as last_played
  from (
    -- Nobody plays more than 24 hours in a day.
    select pr.id, pr.name, t.day, least(sum(t.secs), 86400)::int as secs,
      coalesce(sum(t.secs) filter (where t.mode = 'campaign'), 0)::int as campaign,
      coalesce(sum(t.secs) filter (where t.mode = 'practice'), 0)::int as practice,
      coalesce(sum(t.secs) filter (where t.mode = 'pvp'), 0)::int as pvp
    from public.playtime t join public.profiles pr on pr.id = t.id
    group by pr.id, pr.name, t.day
  ) days
  group by id, name
  order by total_minutes desc;
revoke all on public.playtime_by_player from anon, authenticated;

-- ---------- Leaderboard (Dec 8) ----------
-- Adrian's: five difficulties scored 1 to 5 per boss (each boss's best medal), summed; a Medals board and a Playtime board, both public
-- (playtime was his alone until now); light checks against faked saves. Mine: the checks below, the top 50 plus your own row.

-- A save's medal points. Saves before v12 had four difficulties, each one name lower: their medals count one more.
-- Light check: every medal needs its stop cleared (no more medals than `done`), and no save holds more than 60. A save that fails scores 0.
create or replace function public.medal_points(d text) returns integer language plpgsql immutable set search_path = '' as $$
declare
  j jsonb;
  v int;
  done int;
  n int := 0;
  pts int := 0;
  t text;
begin
  begin
    j := d::jsonb;
  exception when others then
    return 0;
  end;
  if jsonb_typeof(j -> 'medals') is distinct from 'object' then return 0; end if;
  v := case when jsonb_typeof(j -> 'v') = 'number' then (j ->> 'v')::numeric::int else 0 end;
  done := case when jsonb_typeof(j -> 'done') = 'number' then (j ->> 'done')::numeric::int else 0 end;
  for t in select value from jsonb_each_text(j -> 'medals') loop
    n := n + 1;
    pts := pts + coalesce(array_position(case when v >= 12 then array['easy', 'medium', 'hard', 'veryhard', 'extreme'] else array['', 'easy', 'medium', 'hard', 'veryhard'] end, t), 0);
  end loop;
  if n > done or n > 60 then return 0; end if;
  return pts;
end $$;

-- kind 'medals' or 'time' (seconds, no day over 24 hours). Everyone with a score above 0, ranked; the top 50 and your own row.
-- shortcut: scores every save on each call; fine for hundreds of players, a cached table once there are many thousands.
create or replace function public.board(kind text) returns table(place int, name text, score int, me boolean)
language sql stable security definer set search_path = '' as $$
  with days as (
    select t.id, least(sum(t.secs), 86400) as secs from public.playtime t group by t.id, t.day
  ), s as (
    select p.id, p.name,
      case when kind = 'time' then coalesce((select sum(d.secs) from days d where d.id = p.id), 0)::int
           else coalesce(public.medal_points(sv.data), 0) end as score
    from public.profiles p left join public.saves sv on sv.id = p.id
  ), r as (
    select s.id, s.name, s.score, (rank() over (order by s.score desc))::int as place from s where s.score > 0
  )
  select r.place, r.name, r.score, r.id is not distinct from auth.uid() from r
  where r.place <= 50 or r.id = auth.uid()
  order by r.place, lower(r.name);
$$;
revoke execute on function public.medal_points(text), public.board(text) from public;
grant execute on function public.board(text) to anon, authenticated;

-- ---------- Delete account (Dec 8, Adrian's pick for the account panel) ----------
-- A player deletes only their own account. Profiles, saves and playtime go with it (on delete cascade), so they leave the board too.
create or replace function public.delete_account() returns void
language sql security definer set search_path = '' as $$
  delete from auth.users where id = auth.uid();
$$;
revoke execute on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
