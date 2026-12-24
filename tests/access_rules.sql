-- Checks for 002_secure_access.sql. Run ONLY on a throwaway database: it adds test users and rolls back.
\set ON_ERROR_STOP on
BEGIN;
INSERT INTO auth.users (id, email, email_confirmed_at) VALUES
  ('00000000-0000-0000-0000-000000000001', 'sowmyabhumi@gmail.com', now()),
  ('00000000-0000-0000-0000-000000000002', 'YogymClub@gmail.com', now()),
  ('00000000-0000-0000-0000-000000000003', 'stranger@example.com', now()),
  ('00000000-0000-0000-0000-000000000004', 'akshayakshay.k12333@gmail.com', NULL);
DELETE FROM public.attendance;
INSERT INTO public.members (id, name, phone, program, start_date, end_date, is_frozen) VALUES
  ('T-OK', 'Ok', '1', 'Gym', studio_today() - 10, studio_today() + 10, false),
  ('T-GRACE', 'Grace', '2', 'Gym', studio_today() - 40, studio_today() - 3, false),
  ('T-EXP', 'Expired', '3', 'Gym', studio_today() - 40, studio_today() - 4, false),
  ('T-ICE', 'Frozen', '4', 'Gym', studio_today() - 10, studio_today() + 10, true),
  ('T-SOON', 'Soon', '5', 'Gym', studio_today() + 1, studio_today() + 30, false);

INSERT INTO public.events (id, title, date, time, attendees, registered_count) VALUES ('T-EVT', 'x', studio_today(), '6 am', ARRAY['T-OK', 'T-GRACE'], 2);

CREATE FUNCTION pg_temp.act(who TEXT, uid TEXT) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  PERFORM set_config('request.jwt.claims', CASE WHEN uid = '' THEN '{"role":"anon"}' ELSE json_build_object('sub', '00000000-0000-0000-0000-00000000000' || uid, 'role', 'authenticated')::text END, true);
  PERFORM set_config('request.jwt.claim.sub', CASE WHEN uid = '' THEN '' ELSE '00000000-0000-0000-0000-00000000000' || uid END, true);
  EXECUTE format('SET LOCAL ROLE %I', who);
END $$;
-- expect: 'rows:N' = rows affected, 'error:text' = must fail with that text
CREATE FUNCTION pg_temp.t(label TEXT, q TEXT, expect TEXT) RETURNS void LANGUAGE plpgsql AS $$
DECLARE n INT; got TEXT;
BEGIN
  BEGIN EXECUTE q; GET DIAGNOSTICS n = ROW_COUNT; got := 'rows:' || n;
  EXCEPTION WHEN OTHERS THEN got := 'error:' || SQLERRM; END;
  IF got = expect OR (expect LIKE 'error:%' AND got LIKE expect || '%') OR (expect = 'rows:+' AND n > 0) THEN RAISE NOTICE 'ok   %', label;
  ELSE RAISE EXCEPTION 'FAIL % | expected % | got %', label, expect, got; END IF;
END $$;
CREATE FUNCTION pg_temp.visit(m TEXT, d DATE) RETURNS TEXT LANGUAGE sql AS $$
  SELECT format('INSERT INTO public.attendance (id, member_id, member_name, phone, program, date, check_in_time) VALUES (%L, %L, ''x'', ''1'', ''Gym'', %L, ''6 am'')', gen_random_uuid(), m, d) $$;
GRANT USAGE ON SCHEMA public TO anon, authenticated;

SELECT pg_temp.act('anon', '');
SELECT pg_temp.t('public key cannot read members', 'SELECT * FROM public.members', 'error:permission denied');
SELECT pg_temp.t('public key cannot read staff', 'SELECT * FROM public.staff', 'error:permission denied');
SELECT pg_temp.t('public key cannot change members', 'UPDATE public.members SET name = name', 'error:permission denied');
SELECT pg_temp.t('public key cannot call log_messages', 'SELECT public.log_messages(''[]'')', 'error:permission denied');
RESET ROLE;

SELECT pg_temp.act('authenticated', '3');
SELECT pg_temp.t('stranger with an account sees no members', 'SELECT * FROM public.members', 'rows:0');
SELECT pg_temp.t('stranger sees no staff', 'SELECT * FROM public.staff', 'rows:0');
SELECT pg_temp.t('stranger cannot join staff', 'INSERT INTO public.staff (id, name, role, role_type, phone, email) VALUES (''X'', ''x'', ''x'', ''owner'', ''1'', ''stranger@example.com'')', 'error:new row violates row-level security');
SELECT pg_temp.t('stranger cannot check in', pg_temp.visit('T-OK', studio_today()), 'error:');
SELECT pg_temp.t('stranger has no profile', 'SELECT * FROM public.my_staff_profile()', 'rows:0');
RESET ROLE;

SELECT pg_temp.act('authenticated', '4');
SELECT pg_temp.t('unconfirmed owner email gets nothing', 'SELECT * FROM public.members', 'rows:0');
RESET ROLE;

SELECT pg_temp.act('authenticated', '2');
SELECT pg_temp.t('desk reads members', 'SELECT * FROM public.members', 'rows:+');
SELECT pg_temp.t('desk edits a member', 'UPDATE public.members SET notes = ''x'' WHERE id = ''T-OK''', 'rows:1');
SELECT pg_temp.t('desk cannot delete a member', 'DELETE FROM public.members WHERE id = ''T-OK''', 'rows:0');
SELECT pg_temp.t('desk cannot make itself owner', 'UPDATE public.staff SET role_type = ''owner''', 'rows:0');
SELECT pg_temp.t('desk checks in an active member', pg_temp.visit('T-OK', studio_today()), 'rows:1');
SELECT pg_temp.t('second check-in refused', pg_temp.visit('T-OK', studio_today()), 'error:Already checked in');
SELECT pg_temp.t('grace period allowed', pg_temp.visit('T-GRACE', studio_today()), 'rows:1');
SELECT pg_temp.t('expired refused', pg_temp.visit('T-EXP', studio_today()), 'error:This plan has expired');
SELECT pg_temp.t('frozen refused', pg_temp.visit('T-ICE', studio_today()), 'error:This plan is frozen');
SELECT pg_temp.t('not started refused', pg_temp.visit('T-SOON', studio_today()), 'error:This plan has not started');
SELECT pg_temp.t('desk cannot add past visits', pg_temp.visit('T-EXP', studio_today() - 9), 'error:Only the owner');
SELECT pg_temp.t('future visit refused', pg_temp.visit('T-OK', studio_today() + 1), 'error:Check-in date is in the future');
SELECT pg_temp.t('desk undoes today''s check-in', 'DELETE FROM public.attendance WHERE member_id = ''T-GRACE''', 'rows:1');
SELECT pg_temp.t('message is added', 'SELECT public.log_messages(''[{"member_id":"T-OK","message":{"id":"m1"}}]'')', 'rows:1');
SELECT pg_temp.t('message is stored', 'SELECT 1 FROM public.members WHERE id = ''T-OK'' AND communication_history->0->>''id'' = ''m1''', 'rows:1');
SELECT pg_temp.t('desk cannot read audit log', 'SELECT * FROM public.audit_logs', 'rows:0');
RESET ROLE;

SELECT pg_temp.act('authenticated', '1');
SELECT pg_temp.t('owner adds past visits', pg_temp.visit('T-OK', studio_today() - 9), 'rows:1');
SELECT pg_temp.t('owner adds staff', 'INSERT INTO public.staff (id, name, role, role_type, phone, email) VALUES (''X'', ''New'', ''Coach'', ''staff'', ''1'', ''stranger@example.com'')', 'rows:1');
RESET ROLE;
SELECT pg_temp.act('authenticated', '3');
SELECT pg_temp.t('new staff member now gets in', 'SELECT * FROM public.members', 'rows:+');
RESET ROLE;
SELECT pg_temp.act('authenticated', '1');
SELECT pg_temp.t('owner removes staff', 'DELETE FROM public.staff WHERE id = ''X''', 'rows:1');
SELECT pg_temp.t('owner removes a member with old visits', 'DELETE FROM public.members WHERE id = ''T-OK''', 'rows:1');
SELECT pg_temp.t('their event place is freed', 'SELECT 1 FROM public.events WHERE id = ''T-EVT'' AND attendees = ARRAY[''T-GRACE''] AND registered_count = 1', 'rows:1');
SELECT pg_temp.t('last owner is kept', 'DELETE FROM public.staff WHERE role_type = ''owner''', 'error:At least one owner');
RESET ROLE;
SELECT pg_temp.act('authenticated', '3');
SELECT pg_temp.t('removed staff member is locked out', 'SELECT * FROM public.members', 'rows:0');
RESET ROLE;
ROLLBACK;
