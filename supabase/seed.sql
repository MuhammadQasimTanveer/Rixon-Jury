insert into criteria (name, description, position) values
(
  'Problem & Beachhead Market Specificity',
  'Customer friction, homogeneous target segment, pain point clarity',
  1
),
(
  'End User vs. Economic Buyer Profile',
  'Distinction between software operator (User) & budget holder (Buyer)',
  2
),
(
  'Quantified Value Proposition (As-Is vs. Possible State)',
  'As-Is vs. Possible State gains (measurable time, cost, efficiency ROI)',
  3
),
(
  'Sustainable Business & Revenue Model',
  'Monetization mechanics (SaaS, fee); disqualifies free or ads-only',
  4
),
(
  'Core Capability & Defensible Moat',
  'Unfair technical/workflow secret sauce non-replicable by competitors',
  5
),
(
  'Go-To-Market (GTM) & Customer Acquisition Strategy',
  'Acquisition channel feasibility, onboarding path, sales cost efficiency',
  6
),
(
  'Market Scalability & TAM Potential',
  'Total Addressable Market growth, expansion beyond beachhead segment',
  7
),
(
  'Commercial Innovation & Market Originality',
  'Novelty vs. status-quo alternatives, commercial viability of concept',
  8
),
(
  'Pitch Delivery & Time Management (5–7 Mins)',
  'Pacing, visual narrative quality, adherence to 5–7 min pitch limit',
  9
),
(
  'Live Q&A Defense & Commercial Ownership',
  'Depth of domain mastery, team confidence, defense during judge Q&A',
  10
);

do $$
declare
  admin_auth_identifier text := 'sherjeel@rixon.invalid';
  admin_user_id uuid;
begin
  select id
  into admin_user_id
  from auth.users
  where lower(email) = lower(admin_auth_identifier);

  if admin_user_id is null then
    raise exception 'Create and confirm the Auth user % before running this seed.', admin_auth_identifier;
  end if;

  insert into public.admins (id, username)
  values (admin_user_id, 'sherjeel');
end $$;