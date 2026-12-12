-- Global leaderboards for computergames (krishthesmart.github.io/computergames)
-- Run once in the Neon SQL editor. Append-only for anonymous visitors:
-- constraints do the validation, nobody can update or delete boards.

create table if not exists public.leaderboard_entries (
  id bigint generated always as identity primary key,
  game text not null check (game ~ '^[a-z0-9][a-z0-9:_-]{0,63}$'),
  name text not null check (char_length(name) between 1 and 24 and name !~ '[<>\x00-\x1f]'),
  score double precision not null check (score = score and abs(score) <= 1e9),
  dir text not null check (dir in ('high', 'low')),
  created_at timestamptz not null default now()
);

create index if not exists leaderboard_entries_game_name_idx
  on public.leaderboard_entries (game, name);
create index if not exists leaderboard_entries_game_score_idx
  on public.leaderboard_entries (game, score);

alter table public.leaderboard_entries enable row level security;

grant select, insert on public.leaderboard_entries to anonymous;
grant usage, select on sequence public.leaderboard_entries_id_seq to anonymous;

drop policy if exists leaderboard_select on public.leaderboard_entries;
create policy leaderboard_select on public.leaderboard_entries
  for select to anonymous using (true);

drop policy if exists leaderboard_insert on public.leaderboard_entries;
create policy leaderboard_insert on public.leaderboard_entries
  for insert to anonymous with check (true);

-- No UPDATE/DELETE grants or policies for anonymous: append-only.

-- Best entry per (game, name) respecting direction, top 10 per game.
create or replace view public.leaderboard_best as
with best as (
  select distinct on (game, name)
    game, name, score, dir, created_at
  from public.leaderboard_entries
  order by game, name,
    case when dir = 'low' then score end asc nulls last,
    case when dir = 'high' then score end desc nulls last,
    created_at asc
),
ranked as (
  select *,
    row_number() over (
      partition by game
      order by
        case when dir = 'low' then score end asc nulls last,
        case when dir = 'high' then score end desc nulls last,
        created_at asc
    ) as rn
  from best
)
select game, name, score, dir, created_at
from ranked
where rn <= 10;

grant select on public.leaderboard_best to anonymous;
