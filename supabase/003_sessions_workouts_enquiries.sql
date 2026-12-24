-- ==============================================================================
-- Som YOGYM CRM - check-out, workout log, enquiries and the member app
-- Run in the Supabase SQL Editor after 002_secure_access.sql. Safe to run again.
-- ==============================================================================
BEGIN;

-- 1. Check-out -----------------------------------------------------------------
ALTER TABLE public.attendance ADD COLUMN IF NOT EXISTS checked_out_at TIMESTAMPTZ;

-- Staff cannot edit visits, only close one that is open today.
CREATE OR REPLACE FUNCTION public.check_out(visit_id TEXT) RETURNS TIMESTAMPTZ
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE done TIMESTAMPTZ;
BEGIN
  IF public.staff_role() IS NULL THEN RAISE EXCEPTION 'Your account is not allowed to do this.'; END IF;
  UPDATE public.attendance SET checked_out_at = now()
  WHERE id = visit_id AND date = public.studio_today() AND checked_out_at IS NULL
  RETURNING checked_out_at INTO done;
  IF done IS NULL THEN RAISE EXCEPTION 'This visit is already closed.'; END IF;
  RETURN done;
END $$;

-- 2. Workouts ------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.workouts (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  member_id TEXT NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  date DATE NOT NULL DEFAULT public.studio_today(),
  day TEXT NOT NULL,
  exercises JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (member_id, date)
);

-- 3. Enquiries -----------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.enquiries (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  interest TEXT DEFAULT '',
  source TEXT DEFAULT '',
  stage TEXT NOT NULL DEFAULT 'New' CHECK (stage IN ('New', 'Contacted', 'Trial booked', 'Joined', 'Closed')),
  note TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Access --------------------------------------------------------------------
ALTER TABLE public.workouts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.workouts, public.enquiries FROM anon, authenticated;
GRANT SELECT ON public.workouts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.enquiries TO authenticated;

DROP POLICY IF EXISTS "Staff read workouts" ON public.workouts;
CREATE POLICY "Staff read workouts" ON public.workouts FOR SELECT TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL);
DROP POLICY IF EXISTS "Staff read enquiries" ON public.enquiries;
CREATE POLICY "Staff read enquiries" ON public.enquiries FOR SELECT TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL);
DROP POLICY IF EXISTS "Staff add enquiries" ON public.enquiries;
CREATE POLICY "Staff add enquiries" ON public.enquiries FOR INSERT TO authenticated WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
DROP POLICY IF EXISTS "Staff change enquiries" ON public.enquiries;
CREATE POLICY "Staff change enquiries" ON public.enquiries FOR UPDATE TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL) WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
DROP POLICY IF EXISTS "Owner removes enquiries" ON public.enquiries;
CREATE POLICY "Owner removes enquiries" ON public.enquiries FOR DELETE TO authenticated USING ((SELECT public.staff_role()) = 'owner');

DO $$
DECLARE t TEXT;
BEGIN
  FOREACH t IN ARRAY ARRAY['workouts', 'enquiries'] LOOP
    IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = t) THEN
      EXECUTE format('ALTER PUBLICATION supabase_realtime ADD TABLE public.%I', t);
    END IF;
  END LOOP;
END $$;

-- 5. Member app ----------------------------------------------------------------
-- Members never touch the tables. These functions return or change only their own data.
-- The sign-in email must be confirmed and belong to exactly one member.
CREATE OR REPLACE FUNCTION public.my_member_id() RETURNS TEXT
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT min(m.id) FROM public.members m
  JOIN auth.users u ON lower(u.email) = lower(trim(m.email))
  WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL AND trim(m.email) <> ''
  HAVING count(*) = 1
$$;

CREATE OR REPLACE FUNCTION public.my_member_app() RETURNS JSONB
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT jsonb_build_object(
    -- Desk notes and health notes stay with the staff.
    'member', jsonb_build_object('id', m.id, 'name', m.name, 'program', m.program, 'plan_duration', m.plan_duration,
      'start_date', m.start_date, 'end_date', m.end_date, 'is_frozen', m.is_frozen, 'frozen_on', m.frozen_on,
      'batch_time', m.batch_time, 'trainer_assigned', m.trainer_assigned, 'fitness_goal', m.fitness_goal),
    'visits', coalesce((SELECT jsonb_agg(v ORDER BY v.date DESC) FROM (
      SELECT a.id, a.date, a.check_in_time, a.streak, a.created_at, a.checked_out_at FROM public.attendance a
      WHERE a.member_id = m.id ORDER BY a.date DESC LIMIT 60) v), '[]'::jsonb),
    'workouts', coalesce((SELECT jsonb_agg(w ORDER BY w.date DESC) FROM (
      SELECT x.id, x.date, x.day, x.exercises FROM public.workouts x
      WHERE x.member_id = m.id ORDER BY x.date DESC LIMIT 100) w), '[]'::jsonb),
    'events', coalesce((SELECT jsonb_agg(e ORDER BY e.date) FROM (
      SELECT v.id, v.title, v.date, v.time, v.venue, v.instructor, v.description, v.capacity,
        cardinality(v.attendees) AS taken, m.id = ANY (v.attendees) AS joined
      FROM public.events v WHERE v.date >= public.studio_today() AND v.status = 'Open') e), '[]'::jsonb),
    'offers', coalesce((SELECT jsonb_agg(o ORDER BY o.valid_until) FROM (
      SELECT f.id, f.title, f.code, f.description, f.valid_until FROM public.offers f
      WHERE f.valid_until >= public.studio_today()) o), '[]'::jsonb),
    'messages', coalesce((SELECT jsonb_agg(jsonb_build_object('type', c.msg->>'type', 'message', c.msg->>'message', 'timestamp', c.msg->>'timestamp') ORDER BY c.n)
      FROM jsonb_array_elements(CASE WHEN jsonb_typeof(m.communication_history) = 'array' THEN m.communication_history ELSE '[]'::jsonb END) WITH ORDINALITY c(msg, n)
      WHERE c.n <= 5), '[]'::jsonb)
  )
  FROM public.members m WHERE m.id = public.my_member_id()
$$;

CREATE OR REPLACE FUNCTION public.save_my_workout(workout_day TEXT, workout_exercises JSONB) RETURNS TEXT
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me TEXT := public.my_member_id(); new_id TEXT;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Your account is not linked to a membership.'; END IF;
  IF coalesce(jsonb_typeof(workout_exercises), '') <> 'array' OR jsonb_array_length(workout_exercises) NOT BETWEEN 1 AND 30
     OR length(workout_exercises::text) > 20000 OR length(trim(coalesce(workout_day, ''))) NOT BETWEEN 1 AND 60 THEN
    RAISE EXCEPTION 'This workout could not be saved.';
  END IF;
  INSERT INTO public.workouts (member_id, day, exercises) VALUES (me, trim(workout_day), workout_exercises) RETURNING id INTO new_id;
  RETURN new_id;
EXCEPTION WHEN unique_violation THEN RAISE EXCEPTION 'Today''s workout is already saved.';
END $$;

CREATE OR REPLACE FUNCTION public.toggle_my_event(event_id TEXT) RETURNS BOOLEAN
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE me TEXT := public.my_member_id(); e public.events; m public.members; joining BOOLEAN;
BEGIN
  IF me IS NULL THEN RAISE EXCEPTION 'Your account is not linked to a membership.'; END IF;
  SELECT * INTO e FROM public.events WHERE id = event_id AND date >= public.studio_today() AND status = 'Open' FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'This event is closed.'; END IF;
  joining := NOT me = ANY (e.attendees);
  IF joining THEN
    SELECT * INTO m FROM public.members WHERE id = me;
    IF m.is_frozen OR m.start_date > public.studio_today() OR m.end_date < public.studio_today() THEN RAISE EXCEPTION 'An active plan is needed to join events.'; END IF;
    IF cardinality(e.attendees) >= e.capacity THEN RAISE EXCEPTION 'This event is full.'; END IF;
    e.attendees := array_append(e.attendees, me);
  ELSE
    e.attendees := array_remove(e.attendees, me);
  END IF;
  UPDATE public.events SET attendees = e.attendees, registered_count = cardinality(e.attendees) WHERE id = e.id;
  RETURN joining;
END $$;

REVOKE ALL ON FUNCTION public.check_out(TEXT), public.my_member_id(), public.my_member_app(), public.save_my_workout(TEXT, JSONB), public.toggle_my_event(TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.my_member_id() FROM authenticated;
GRANT EXECUTE ON FUNCTION public.check_out(TEXT), public.my_member_app(), public.save_my_workout(TEXT, JSONB), public.toggle_my_event(TEXT) TO authenticated;

COMMIT;
