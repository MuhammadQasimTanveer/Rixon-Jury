-- PLACEHOLDER data for testing. Run after schema.sql.
-- Replace with the real judges, teams and criteria when you have them.

insert into judges (name) values
  ('Judge One'),
  ('Judge Two'),
  ('Judge Three');

insert into teams (name, description) values
  ('Team Alpha', 'Placeholder idea: AI study planner for university students'),
  ('Team Beta', 'Placeholder idea: Low cost water quality monitor'),
  ('Team Gamma', 'Placeholder idea: Local food waste sharing app'),
  ('Team Delta', 'Placeholder idea: Offline first learning platform'),
  ('Team Epsilon', 'Placeholder idea: Smart public transport tracker'),
  ('Team Zeta', 'Placeholder idea: Freelancer payment safety tool');

insert into criteria (name, description, weight, position) values
  ('Innovation', 'How original and creative is the idea?', 1, 1),
  ('Problem Relevance', 'Does it solve a real and clearly defined problem?', 1, 2),
  ('Feasibility', 'Can it realistically be built and sustained?', 1, 3),
  ('Impact', 'How many people benefit and how much?', 1, 4),
  ('Presentation', 'How clear and convincing is the pitch?', 1, 5);

-- To clear the placeholders before adding real data (scores are removed too):
-- delete from scores;
-- delete from judges;
-- delete from teams;
-- delete from criteria;