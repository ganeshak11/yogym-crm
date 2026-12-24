-- Checks for 003. Run ONLY on a throwaway database, after access_rules.sql has passed. Rolls back.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users (id, email, email_confirmed_at) VALUES
  ('00000000-0000-0000-0000-000000000001', 'sowmyabhumi@gmail.com', now()),
  ('00000000-0000-0000-0000-000000000005', 'Ann@example.com', now()),
  ('00000000-0000-0000-0000-000000000006', 'shared@example.com', now()),
  ('00000000-0000-0000-0000-000000000007', 'late@example.com', now()) ON CONFLICT DO NOTHING;
INSERT INTO public.members (id, name, phone, email, program, start_date, end_date, notes, health_conditions) VALUES
  ('T-ANN', 'Ann', '1', 'ann@example.com', 'Gym', studio_today() - 10, studio_today() + 10, 'SECRET NOTE', 'SECRET HEALTH'),
  ('T-BOB', 'Bob', '2', 'shared@example.com', 'Gym', studio_today() - 10, studio_today() + 10, '', ''),
  ('T-CAT', 'Cat', '3', 'shared@example.com', 'Gym', studio_today() - 10, studio_today() + 10, '', ''),
  ('T-LATE', 'Late', '4', 'late@example.com', 'Gym', studio_today() - 60, studio_today() - 20, '', '');
INSERT INTO public.attendance (id, member_id, member_name, phone, program, date, check_in_time) VALUES ('T-V1', 'T-ANN', 'Ann', '1', 'Gym', studio_today(), '6 am'), ('T-V2', 'T-BOB', 'Bob', '2', 'Gym', studio_today(), '6 am');
INSERT INTO public.events (id, title, date, time, capacity, attendees, registered_count) VALUES
  ('T-FREE', 'x', studio_today(), '6 am', 2, ARRAY['T-BOB'], 1), ('T-FULL', 'x', studio_today(), '6 am', 1, ARRAY['T-BOB'], 1), ('T-PAST', 'x', studio_today() - 1, '6 am', 9, '{}', 0);

CREATE FUNCTION pg_temp.act(uid TEXT) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', json_build_object('sub', '00000000-0000-0000-0000-00000000000' || uid, 'role', 'authenticated')::text, true);
  PERFORM set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000' || uid, true);
  SET LOCAL ROLE authenticated;
END $$;
CREATE FUNCTION pg_temp.t(label TEXT, q TEXT, expect TEXT) RETURNS void LANGUAGE plpgsql AS $$
DECLARE got TEXT;
BEGIN
  BEGIN EXECUTE 'SELECT (' || q || ')::text' INTO got; EXCEPTION WHEN OTHERS THEN got := 'error:' || SQLERRM; END;
  got := coalesce(got, 'null');
  IF got = expect OR (expect LIKE 'error:%' AND got LIKE expect || '%') OR (expect = 'any' AND got <> 'null' AND got NOT LIKE 'error:%') THEN RAISE NOTICE 'ok   %', label;
  ELSE RAISE EXCEPTION 'FAIL % | expected % | got %', label, expect, got; END IF;
END $$;

SELECT pg_temp.act('5');
SELECT pg_temp.t('member sees own profile', 'my_member_app()->''member''->>''name''', 'Ann');
SELECT pg_temp.t('desk and health notes are not sent', 'my_member_app()::text LIKE ''%SECRET%''', 'false');
SELECT pg_temp.t('member sees only own visits', 'jsonb_array_length(my_member_app()->''visits'')', '1');
SELECT pg_temp.t('member cannot read the members table', 'SELECT count(*) FROM public.members', '0');
SELECT pg_temp.t('member cannot read workouts directly', 'SELECT count(*) FROM public.workouts', '0');
SELECT pg_temp.t('member cannot read enquiries', 'SELECT count(*) FROM public.enquiries', '0');
SELECT pg_temp.t('member cannot use check_out', 'check_out(''T-V2'')', 'error:Your account is not allowed');
SELECT pg_temp.t('member cannot look up IDs', 'my_member_id()', 'error:permission denied');
SELECT pg_temp.t('empty workout refused', 'save_my_workout(''Push'', ''[]'')', 'error:This workout could not');
SELECT pg_temp.t('missing workout refused', 'save_my_workout(''Push'', NULL)', 'error:This workout could not');
SELECT pg_temp.t('workout saved', 'save_my_workout(''Push'', ''[{"name":"Bench press","sets":[{"kg":50,"reps":10}]}]'')', 'any');
SELECT pg_temp.t('second workout the same day refused', 'save_my_workout(''Pull'', ''[{"name":"x"}]'')', 'error:Today''s workout is already');
SELECT pg_temp.t('member joins an event', 'toggle_my_event(''T-FREE'')', 'true');
SELECT pg_temp.t('member leaves it', 'toggle_my_event(''T-FREE'')', 'false');
SELECT pg_temp.t('full event refused', 'toggle_my_event(''T-FULL'')', 'error:This event is full');
SELECT pg_temp.t('past event refused', 'toggle_my_event(''T-PAST'')', 'error:This event is closed');
RESET ROLE;
SELECT pg_temp.act('6');
SELECT pg_temp.t('an email shared by two members opens neither', 'my_member_app()', 'null');
RESET ROLE;
SELECT pg_temp.act('7');
SELECT pg_temp.t('expired member still sees the app', 'my_member_app()->''member''->>''name''', 'Late');
SELECT pg_temp.t('expired member cannot join events', 'toggle_my_event(''T-FREE'')', 'error:An active plan');
RESET ROLE;
SELECT pg_temp.act('1');
SELECT pg_temp.t('staff sees the workout', 'SELECT count(*) FROM public.workouts WHERE member_id = ''T-ANN''', '1');
SELECT pg_temp.t('staff checks a member out', 'check_out(''T-V1'')', 'any');
SELECT pg_temp.t('second check-out refused', 'check_out(''T-V1'')', 'error:This visit is already closed');
RESET ROLE;
ROLLBACK;
