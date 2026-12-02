drop view if exists leaderboard;
drop table if exists scores cascade;
drop table if exists criteria cascade;
drop table if exists teams cascade;
drop table if exists judges cascade;
drop table if exists admins cascade;

create table judges (
  id uuid primary key default gen_random_uuid(),
  name text not null unique
);

create table admins (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique
);

create table teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  project_title text,
  track text
);

create table criteria (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  position int not null
);

create table scores (
  id uuid primary key default gen_random_uuid(),
  judge_id uuid not null references judges(id) on delete cascade,
  team_id uuid not null references teams(id) on delete cascade,
  criterion_id uuid not null references criteria(id) on delete cascade,
  score int not null check (score between 0 and 5),
  created_at timestamptz not null default now(),
  unique (judge_id, team_id, criterion_id)
);

create view leaderboard as
with judge_totals as (
  select
    team_id,
    judge_id,
    sum(score) as judge_total
  from scores
  group by team_id, judge_id
)
select
  t.id as team_id,
  t.name as team_name,
  round(avg(jt.judge_total)::numeric, 2) as average_score,
  count(jt.judge_id) as judges_count
from teams t
left join judge_totals jt on jt.team_id = t.id
group by t.id, t.name
order by average_score desc nulls last, t.name;

alter table judges enable row level security;
alter table teams enable row level security;
alter table criteria enable row level security;
alter table scores enable row level security;
alter table admins enable row level security;

create policy "read judges"
on judges
for select
to anon
using (true);

create policy "read teams"
on teams
for select
to anon
using (true);

create policy "read criteria"
on criteria
for select
to anon
using (true);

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

create policy "admin self read"
on admins
for select
to authenticated
using (id = (select auth.uid()));

create policy "admin read teams"
on teams
for select
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin insert teams"
on teams
for insert
to authenticated
with check (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin update teams"
on teams
for update
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin delete teams"
on teams
for delete
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin read judges"
on judges
for select
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin insert judges"
on judges
for insert
to authenticated
with check (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin update judges"
on judges
for update
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
)
with check (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin delete judges"
on judges
for delete
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin read scores"
on scores
for select
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

create policy "admin read criteria"
on criteria
for select
to authenticated
using (
  exists (
    select 1 from admins
    where id = (select auth.uid())
  )
);

grant select on leaderboard to anon;
grant select on leaderboard to authenticated;

grant select on admins to authenticated;
grant select, insert, update, delete on teams to authenticated;
grant select, insert, update, delete on judges to authenticated;
grant select on criteria to authenticated;
grant select on scores to authenticated;