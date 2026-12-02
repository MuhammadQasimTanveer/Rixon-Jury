drop view if exists leaderboard;
drop table if exists scores cascade;
drop table if exists criteria cascade;
drop table if exists teams cascade;
drop table if exists judges cascade;


-- Judges
create table judges (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  constraint judges_name_length
    check (char_length(trim(name)) between 1 and 50)
);

create unique index judges_name_lower_key
on judges (lower(name));


-- Teams
create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text
);


-- Evaluation Criteria
create table criteria (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  weight numeric not null default 1 check (weight > 0),
  position int not null default 0
);


-- Scores
create table scores (
  id uuid primary key default gen_random_uuid(),
  judge_id uuid not null references judges(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  criterion_id uuid not null references criteria(id) on delete cascade,
  score int not null check (score between 1 and 10),
  created_at timestamptz not null default now(),

  unique (judge_id, team_id, criterion_id)
);


-- Leaderboard
create view leaderboard as
with judge_totals as (
  select
    s.team_id,
    s.judge_id,
    sum(s.score * c.weight) / sum(c.weight) as judge_score
  from scores s
  join criteria c on c.id = s.criterion_id
  group by s.team_id, s.judge_id
)
select
  t.id as team_id,
  t.name as team_name,
  round(avg(jt.judge_score)::numeric, 2) as average_score,
  count(jt.judge_id) as judges_count
from teams t
left join judge_totals jt
  on jt.team_id = t.id
group by t.id, t.name
order by average_score desc nulls last, t.name;


-- Row Level Security
alter table judges enable row level security;
alter table teams enable row level security;
alter table criteria enable row level security;
alter table scores enable row level security;


-- Judges
create policy "read judges"
on judges
for select
to anon
using (true);

create policy "insert judges"
on judges
for insert
to anon
with check (true);


-- Teams
create policy "read teams"
on teams
for select
to anon
using (true);


-- Criteria
create policy "read criteria"
on criteria
for select
to anon
using (true);


-- Scores
create policy "read scores"
on scores
for select
to anon
using (true);

create policy "insert scores"
on scores
for insert
to anon
with check (true);


-- Allow leaderboard access
grant select on leaderboard to anon;