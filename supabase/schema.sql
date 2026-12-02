-- RIXON Jury schema. Run in Supabase SQL Editor.

create table judges (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text
);

create table criteria (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  weight numeric not null default 1 check (weight > 0),
  position int not null default 0
);

create table scores (
  id uuid primary key default gen_random_uuid(),
  judge_id uuid not null references judges(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  criterion_id uuid not null references criteria(id) on delete cascade,
  score int not null check (score between 1 and 10),
  created_at timestamptz not null default now(),
  unique (judge_id, team_id, criterion_id) -- blocks duplicate submissions
);

-- Leaderboard: each judge's weighted average per team, then averaged across judges
create view leaderboard as
with judge_totals as (
  select s.team_id, s.judge_id,
         sum(s.score * c.weight) / sum(c.weight) as judge_score
  from scores s
  join criteria c on c.id = s.criterion_id
  group by s.team_id, s.judge_id
)
select t.id as team_id,
       t.name as team_name,
       round(avg(jt.judge_score)::numeric, 2) as average_score,
       count(jt.judge_id) as judges_count
from teams t
left join judge_totals jt on jt.team_id = t.id
group by t.id, t.name
order by average_score desc nulls last, t.name;

-- Row Level Security (no auth, so this is convenience protection only)
alter table judges enable row level security;
alter table teams enable row level security;
alter table criteria enable row level security;
alter table scores enable row level security;

create policy "read judges" on judges for select to anon using (true);
create policy "read teams" on teams for select to anon using (true);
create policy "read criteria" on criteria for select to anon using (true);
create policy "read scores" on scores for select to anon using (true);
create policy "insert scores" on scores for insert to anon with check (true);
-- No update or delete policies on purpose: submitted scores are final.

grant select on leaderboard to anon;

-- Seed examples (run after the tables exist, edit to your real data):
-- insert into judges (name) values ('Judge One'), ('Judge Two');
-- insert into teams (name, description) values ('Team Alpha', 'Idea summary');
-- insert into criteria (name, description, weight, position) values
--   ('Innovation', 'How original is the idea?', 1, 1),
--   ('Feasibility', 'Can it realistically be built?', 1, 2);
