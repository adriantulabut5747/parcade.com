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
create policy "own profile read" on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy "own profile add" on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy "own profile edit" on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

drop policy if exists "own save read" on public.saves;
drop policy if exists "own save add" on public.saves;
drop policy if exists "own save edit" on public.saves;
create policy "own save read" on public.saves for select to authenticated using (id = (select auth.uid()));
create policy "own save add" on public.saves for insert to authenticated with check (id = (select auth.uid()));
create policy "own save edit" on public.saves for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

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
-- Roads give medals too (Adrian, Dec 13): a v16 save keeps them in roadMedals; an older save's missing ones count at its difficulty
-- (Medium when it has none), as the game's save upgrade gives them. The road stops are campaign.js `medalRoad`'s: keep the list in step.
create or replace function public.medal_points(d text) returns integer language plpgsql immutable set search_path = '' as $$
declare
  j jsonb;
  v int;
  done int;
  n int := 0;
  pts int := 0;
  r int;
  road int;
  t text;
  tiers text[];
begin
  begin
    j := d::jsonb;
  exception when others then
    return 0;
  end;
  v := case when jsonb_typeof(j -> 'v') = 'number' then (j ->> 'v')::numeric::int else 0 end;
  done := case when jsonb_typeof(j -> 'done') = 'number' then (j ->> 'done')::numeric::int else 0 end;
  tiers := case when v >= 12 then array['easy', 'medium', 'hard', 'veryhard', 'extreme'] else array['', 'easy', 'medium', 'hard', 'veryhard'] end;
  if jsonb_typeof(j -> 'medals') = 'object' then
    for t in select value from jsonb_each_text(j -> 'medals') loop
      n := n + 1;
      pts := pts + coalesce(array_position(tiers, t), 0);
    end loop;
  end if;
  if v >= 16 then
    if jsonb_typeof(j -> 'roadMedals') = 'object' then
      for t in select value from jsonb_each_text(j -> 'roadMedals') loop
        n := n + 1;
        pts := pts + coalesce(array_position(tiers, t), 0);
      end loop;
    end if;
  else
    select count(*), coalesce(sum(coalesce(array_position(tiers, coalesce(j -> 'roadMedals' ->> i::text, nullif(j ->> 'diff', ''))), 2)), 0)
      into r, road from unnest(array[0, 1, 2, 3, 4, 6, 8, 10, 12, 13, 15, 17, 19, 21]) i where i < done;
    n := n + r;
    pts := pts + road;
  end if;
  if n > done or n > 60 then return 0; end if;
  return pts;
end $$;

-- kind 'medals' or 'time' (seconds, no day over 24 hours). Everyone with a score above 0, ranked; the top 50 and your own row.
-- shortcut: scores every save on each call; fine for hundreds of players, a cached table once there are many thousands.
drop function if exists public.board(text);
create function public.board(kind text) returns table(place int, name text, score int, me boolean)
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

-- ---------- Recovery code (Dec 10, Adrian's pick for the new account screens) ----------
-- A code shown once when an account is made, and again whenever New code makes another. With your name it sets a new password when
-- you've lost yours (Forgot your password?). Only its bcrypt hash is kept, in a table no player can read; ten wrong tries lock it for
-- an hour. The code arrives without its dashes, in capitals (account.js).
create extension if not exists pgcrypto with schema extensions;

create table if not exists public.recovery (
  id uuid primary key references auth.users on delete cascade,
  hash text not null,
  made timestamptz not null default now(),
  tries integer not null default 0,
  locked_until timestamptz
);
alter table public.recovery enable row level security;
revoke all on public.recovery from anon, authenticated;

create or replace function public.set_recovery(code text) returns timestamptz
language plpgsql security definer set search_path = '' as $$
declare t timestamptz := now();
begin
  if auth.uid() is null or char_length(code) <> 16 then raise exception 'That code can''t be used.'; end if;
  insert into public.recovery (id, hash, made) values (auth.uid(), extensions.crypt(upper(code), extensions.gen_salt('bf')), t)
  on conflict (id) do update set hash = excluded.hash, made = t, tries = 0, locked_until = null;
  return t;
end $$;

create or replace function public.recovery_made() returns timestamptz
language sql stable security definer set search_path = '' as $$
  select r.made from public.recovery r where r.id = auth.uid();
$$;

-- True when the name and code match and the password is set; false for a wrong name or code (the two look the same on purpose).
create or replace function public.reset_with_code(handle text, code text, password text) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  uid uuid;
  r public.recovery;
begin
  if char_length(password) < 8 then raise exception 'Eight characters or more for the password.'; end if;
  select p.id into uid from public.profiles p where lower(p.name) = lower(trim(handle));
  if uid is null then return false; end if;
  select * into r from public.recovery where id = uid;
  if r.id is null then return false; end if;
  if r.locked_until is not null and r.locked_until > now() then raise exception 'Too many tries. Try again in an hour.'; end if;
  if r.hash <> extensions.crypt(upper(replace(code, '-', '')), r.hash) then
    update public.recovery set tries = r.tries + 1, locked_until = case when r.tries + 1 >= 10 then now() + interval '1 hour' end where id = uid;
    return false;
  end if;
  update auth.users set encrypted_password = extensions.crypt(password, extensions.gen_salt('bf')), updated_at = now() where id = uid;
  update public.recovery set tries = 0, locked_until = null where id = uid;
  return true;
end $$;

revoke execute on function public.set_recovery(text), public.recovery_made(), public.reset_with_code(text, text, text) from public;
grant execute on function public.set_recovery(text), public.recovery_made() to authenticated;
grant execute on function public.reset_with_code(text, text, text) to anon, authenticated;

-- ---------- Player cards, friends, reactions and news (Dec 11-12, Adrian: "we can stalk other players as well") ----------
-- Paste this part into the SQL Editor; safe to run again. The game works without it (cards then show only the leaderboard's line, the
-- news comes from site/news.js). A card shows what any player may see of another: never an email, an id or the raw save.
-- last_seen: the game ticks it once a minute while open (touch). title: picked on your own card, from the list below.
alter table public.profiles add column if not exists last_seen timestamptz;
alter table public.profiles add column if not exists title text;
alter table public.profiles drop constraint if exists profiles_title_check;
alter table public.profiles add constraint profiles_title_check check (title is null or title in ('Recruit', 'Runner', 'Hunter', 'Veteran', 'Extreme', 'Crimson'));

-- A save's JSON, or null when it doesn't parse.
create or replace function public.save_json(d text) returns jsonb language plpgsql immutable set search_path = '' as $$
begin
  return d::jsonb;
exception when others then
  return null;
end $$;

create or replace function public.touch() returns void language sql security definer set search_path = '' as $$
  update public.profiles set last_seen = now() where id = auth.uid();
$$;

-- Friends: one way (you add them; they see "added you" on your card). At most 200.
create table if not exists public.friends (
  id uuid not null references auth.users on delete cascade,
  friend uuid not null references auth.users on delete cascade,
  made timestamptz not null default now(),
  primary key (id, friend),
  check (id <> friend)
);
create index if not exists friends_friend_idx on public.friends (friend);
alter table public.friends enable row level security;
grant select, delete on public.friends to authenticated;
drop policy if exists "own friends read" on public.friends;
drop policy if exists "own friends drop" on public.friends;
create policy "own friends read" on public.friends for select to authenticated using (id = (select auth.uid()));
create policy "own friends drop" on public.friends for delete to authenticated using (id = (select auth.uid()));

create or replace function public.befriend(n text, keep boolean) returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  them uuid;
begin
  if auth.uid() is null then return false; end if;
  select p.id into them from public.profiles p where lower(p.name) = lower(n);
  if them is null or them = auth.uid() then return false; end if;
  if not keep then
    delete from public.friends where id = auth.uid() and friend = them;
    return false;
  end if;
  if (select count(*) from public.friends where id = auth.uid()) >= 200 then return false; end if;
  insert into public.friends (id, friend) values (auth.uid(), them) on conflict do nothing;
  return true;
end $$;

-- Reactions (Adrian, Dec 12): a heart or a broken heart on someone's card, once, forever: no change and no take-back (no update or
-- delete is granted). kind 1 or -1.
create table if not exists public.reactions (
  id uuid not null references auth.users on delete cascade,
  target uuid not null references auth.users on delete cascade,
  kind smallint not null check (kind in (-1, 1)),
  made timestamptz not null default now(),
  primary key (id, target),
  check (id <> target)
);
create index if not exists reactions_target_idx on public.reactions (target);
alter table public.reactions enable row level security;
revoke all on public.reactions from anon, authenticated;

-- Your reaction to their card: the one that stands after the call (the first one ever, if you'd already reacted).
create or replace function public.react(n text, k int) returns int
language plpgsql security definer set search_path = '' as $$
declare
  them uuid;
  had int;
begin
  if auth.uid() is null or k not in (-1, 1) then return 0; end if;
  select p.id into them from public.profiles p where lower(p.name) = lower(n);
  if them is null or them = auth.uid() then return 0; end if;
  select r.kind into had from public.reactions r where r.id = auth.uid() and r.target = them;
  if had is not null then return had; end if;
  insert into public.reactions (id, target, kind) values (auth.uid(), them, k::smallint);
  return k;
end $$;

-- One player's card. place: their rank on the Medals board. secs and the three by mode: playtime, no day over 24 hours. extra: the
-- save's public part (clothes found, rune, gear levels, chests and finds, coins; road medals and the save's version, Dec 13). saved: when their save last changed (their last
-- progress). followers / following, follows_me, mutual (friends you share, up to 8), likes / dislikes and your own reaction (my_react).
drop function if exists public.player_card(text);
create function public.player_card(n text) returns table(
  name text, title text, joined timestamptz, last_seen timestamptz, medals jsonb, done int, wear jsonb, gear_k int, gear int,
  diff text, points int, place int, secs int, secs_campaign int, secs_pvp int, secs_practice int, extra jsonb, saved timestamptz,
  followers int, following int, follows_me boolean, mutual text[], likes int, dislikes int, my_react int, friend boolean, me boolean)
language sql stable security definer set search_path = '' as $$
  with p as (
    select pr.* from public.profiles pr where lower(pr.name) = lower(n) limit 1
  ), s as (
    select public.save_json(sv.data) as j, coalesce(public.medal_points(sv.data), 0) as pts, sv.updated_at
    from public.saves sv where sv.id = (select p.id from p)
  ), days as (
    select t.day, t.mode, sum(t.secs) as secs from public.playtime t where t.id = (select p.id from p) group by t.day, t.mode
  ), capped as (
    -- A day over 24 hours is scaled down across its modes.
    select d.mode, d.secs * least(1.0, 86400.0 / greatest(1, sum(d.secs) over (partition by d.day))) as secs from days d
  )
  select p.name, p.title, p.created_at, p.last_seen,
    coalesce(s.j -> 'medals', '{}'::jsonb),
    case when jsonb_typeof(s.j -> 'done') = 'number' then (s.j ->> 'done')::numeric::int else 0 end,
    case when jsonb_typeof(s.j -> 'wear') = 'object' then s.j -> 'wear' else null end,
    case when jsonb_typeof(s.j -> 'gearK') = 'number' then (s.j ->> 'gearK')::numeric::int else null end,
    case when jsonb_typeof(s.j -> 'gear') = 'number' then (s.j ->> 'gear')::numeric::int else null end,
    case when jsonb_typeof(s.j -> 'diff') = 'string' then s.j ->> 'diff' else null end,
    coalesce(s.pts, 0)::int,
    (select count(*)::int + 1 from public.saves o where coalesce(public.medal_points(o.data), 0) > coalesce(s.pts, 0)),
    coalesce((select sum(c.secs) from capped c), 0)::int,
    coalesce((select sum(c.secs) from capped c where c.mode = 'campaign'), 0)::int,
    coalesce((select sum(c.secs) from capped c where c.mode = 'pvp'), 0)::int,
    coalesce((select sum(c.secs) from capped c where c.mode = 'practice'), 0)::int,
    jsonb_build_object('closet', s.j -> 'closet', 'rune', s.j -> 'rune', 'lv', s.j -> 'lv', 'opened', s.j -> 'opened', 'coins', s.j -> 'coins',
      'roadMedals', s.j -> 'roadMedals', 'v', s.j -> 'v'),
    s.updated_at,
    (select count(*)::int from public.friends f where f.friend = p.id),
    (select count(*)::int from public.friends f where f.id = p.id),
    exists (select 1 from public.friends f where f.id = p.id and f.friend = auth.uid()),
    array(
      select q.name from public.friends a join public.friends b on b.friend = a.friend join public.profiles q on q.id = a.friend
      where a.id = auth.uid() and b.id = p.id order by lower(q.name) limit 8
    ),
    (select count(*)::int from public.reactions r where r.target = p.id and r.kind = 1),
    (select count(*)::int from public.reactions r where r.target = p.id and r.kind = -1),
    coalesce((select r.kind::int from public.reactions r where r.id = auth.uid() and r.target = p.id), 0),
    exists (select 1 from public.friends f where f.id = auth.uid() and f.friend = p.id),
    p.id is not distinct from auth.uid()
  from p left join s on true;
$$;

-- Your friends, most recently seen first.
drop function if exists public.my_friends();
create function public.my_friends() returns table(name text, title text, last_seen timestamptz, points int)
language sql stable security definer set search_path = '' as $$
  select p.name, p.title, p.last_seen, coalesce(public.medal_points(sv.data), 0)::int
  from public.friends f join public.profiles p on p.id = f.friend left join public.saves sv on sv.id = p.id
  where f.id = auth.uid()
  order by p.last_seen desc nulls last, lower(p.name);
$$;

revoke execute on function public.save_json(text), public.touch(), public.befriend(text, boolean), public.react(text, int), public.player_card(text), public.my_friends() from public;
grant execute on function public.player_card(text) to anon, authenticated;
grant execute on function public.touch(), public.befriend(text, boolean), public.react(text, int), public.my_friends() to authenticated;

-- ---------- Mail (Dec 12, Adrian): who gave your card a heart and who added you, newest first; the Lobby's mailbox adds the news ----------
create or replace function public.my_mail() returns table(kind text, name text, at timestamptz)
language sql stable security definer set search_path = '' as $$
  select m.kind, m.name, m.at from (
    select 'heart'::text as kind, p.name, r.made as at from public.reactions r join public.profiles p on p.id = r.id
    where r.target = auth.uid() and r.kind = 1
    union all
    select 'added'::text, p.name, f.made from public.friends f join public.profiles p on p.id = f.id
    where f.friend = auth.uid()
  ) m order by m.at desc limit 40;
$$;
revoke execute on function public.my_mail() from public;
grant execute on function public.my_mail() to authenticated;

-- ---------- News (Dec 12, Adrian: post news without uploading the site) ----------
-- Add a row in the Table Editor (news): at (the day), tag (one short word: New, Open, Music...), title, body, area (optional: a click
-- opens that area), live (untick to hide it). The Lobby shows the newest 8 live rows; with none, site/news.js.
create table if not exists public.news (
  id bigint generated always as identity primary key,
  at date not null default current_date,
  tag text not null check (char_length(tag) between 1 and 12),
  title text not null check (char_length(title) between 1 and 48),
  body text not null check (char_length(body) between 1 and 140),
  area int,
  live boolean not null default true
);
alter table public.news enable row level security;
grant select on public.news to anon, authenticated;
drop policy if exists "news read" on public.news;
create policy "news read" on public.news for select to anon, authenticated using (live);
insert into public.news (at, tag, title, body, area)
select v.at::date, v.tag, v.title, v.body, v.area from (values
  ('2026-12-08', 'Ranks', 'Five difficulties', 'Each boss counts its best medal, Bronze to Crimson.', null),
  ('2026-12-11', 'Music', 'Three songs for the Lobby', 'A different one each time you come back.', null),
  ('2026-12-11', 'Open', 'Area 19 · Mech William', 'William has built himself a suit. The Search leads to his bay.', 19),
  ('2026-12-12', 'New', 'Player cards', 'Pick any name on the leaderboard to see their card. React, add them, see what they own.', null)
) as v(at, tag, title, body, area)
where not exists (select 1 from public.news);

-- ---------- The board's faces (Dec 12, Adrian: "a profile photo, their name, rank together with the points"; "a filtering system on
-- friends") ----------
-- Run after everything above (it needs save_json). board: each row's clothes (wear) and medal points (points, for the rank on the
-- Playtime tab too), the top 100, every account (Dec 13, Adrian: not only those with points). my_friends: their clothes and playtime (secs, no day over 24 hours), for the board's Friends filter.
drop function if exists public.board(text);
create function public.board(kind text) returns table(place int, name text, score int, me boolean, points int, wear jsonb)
language sql stable security definer set search_path = '' as $$
  with days as (
    select t.id, least(sum(t.secs), 86400) as secs from public.playtime t group by t.id, t.day
  ), s as (
    select p.id, p.name, coalesce(public.medal_points(sv.data), 0)::int as points, public.save_json(sv.data) -> 'wear' as wear,
      case when kind = 'time' then coalesce((select sum(d.secs) from days d where d.id = p.id), 0)::int
           else coalesce(public.medal_points(sv.data), 0) end as score
    from public.profiles p left join public.saves sv on sv.id = p.id
  ), r as (
    select s.*, (rank() over (order by s.score desc))::int as place from s
  )
  select r.place, r.name, r.score, r.id is not distinct from auth.uid(), r.points,
    case when jsonb_typeof(r.wear) = 'object' then r.wear else null end
  from r
  where r.place <= 100 or r.id = auth.uid()
  order by r.place, lower(r.name);
$$;
revoke execute on function public.board(text) from public;
grant execute on function public.board(text) to anon, authenticated;

drop function if exists public.my_friends();
create function public.my_friends() returns table(name text, title text, last_seen timestamptz, points int, wear jsonb, secs int)
language sql stable security definer set search_path = '' as $$
  select p.name, p.title, p.last_seen, coalesce(public.medal_points(sv.data), 0)::int,
    case when jsonb_typeof(public.save_json(sv.data) -> 'wear') = 'object' then public.save_json(sv.data) -> 'wear' else null end,
    coalesce((
      select sum(d.secs) from (select least(sum(t.secs), 86400) as secs from public.playtime t where t.id = p.id group by t.day) d
    ), 0)::int
  from public.friends f join public.profiles p on p.id = f.friend left join public.saves sv on sv.id = p.id
  where f.id = auth.uid()
  order by p.last_seen desc nulls last, lower(p.name);
$$;
revoke execute on function public.my_friends() from public;
grant execute on function public.my_friends() to authenticated;

-- ---------- A name once per 7 days (Dec 12, Adrian: "when signed in, they can only change once per 7 days") ----------
-- renamed_at: when a player last changed their name. A player can't set it: a name change stamps it, any other update keeps it, and a
-- change inside 7 days is refused. The owner (the Table Editor) is not held to it.
alter table public.profiles add column if not exists renamed_at timestamptz;
create or replace function public.guard_rename() returns trigger language plpgsql set search_path = '' as $$
begin
  if current_user not in ('anon', 'authenticated') then return new; end if;
  if new.name is distinct from old.name then
    if old.renamed_at is not null and old.renamed_at > now() - interval '7 days' then
      raise exception 'You can change your name once every 7 days.';
    end if;
    new.renamed_at := now();
  else
    new.renamed_at := old.renamed_at;
  end if;
  return new;
end $$;
drop trigger if exists guard_rename on public.profiles;
create trigger guard_rename before update on public.profiles for each row execute function public.guard_rename();

-- ---------- Supabase's linter (Dec 13) ----------
-- rls_auto_enable is the dashboard's event trigger function, not the game's: no player may call it through the API.
do $$ begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end $$;

-- ---------- Tora's gallery (Dec 17, Adrian: "add a db here and a real leaderboards for players") ----------
-- Each player's best round at the shooting gallery in Lantern Row, shown on the chalkboard by the stall. Players can't touch the table:
-- gallery_shot keeps your best, gallery_board reads the top 10 and your own row. A tie goes to whoever shot it first.
-- shortcut: the score is the browser's word, held only under the most a round can give (festival.js maxScore); a cheat can still claim
-- that. Replay the round on the server if someone does.
create table if not exists public.gallery (
  id uuid primary key references public.profiles on delete cascade,
  score int not null check (score between 1 and 150),
  at timestamptz not null default now()
);
alter table public.gallery enable row level security;
revoke all on public.gallery from anon, authenticated;

create or replace function public.gallery_shot(s int) returns void
language sql security definer set search_path = '' as $$
  insert into public.gallery as g (id, score) select p.id, s from public.profiles p where p.id = auth.uid()
  on conflict (id) do update set score = excluded.score, at = now() where excluded.score > g.score;
$$;
revoke execute on function public.gallery_shot(int) from public, anon;
grant execute on function public.gallery_shot(int) to authenticated;

create or replace function public.gallery_board() returns table(place int, name text, score int, me boolean)
language sql stable security definer set search_path = '' as $$
  with r as (
    select g.id, p.name, g.score, (row_number() over (order by g.score desc, g.at))::int as place
    from public.gallery g join public.profiles p on p.id = g.id
  )
  select r.place, r.name, r.score, r.id is not distinct from auth.uid() from r
  where r.place <= 10 or r.id = auth.uid()
  order by r.place;
$$;
revoke execute on function public.gallery_board() from public;
grant execute on function public.gallery_board() to anon, authenticated;
