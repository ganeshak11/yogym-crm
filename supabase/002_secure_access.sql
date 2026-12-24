-- ==============================================================================
-- Som YOGYM CRM - real sign-in, access rules and entry rules
-- Run once in the Supabase SQL Editor, after schema.sql. Safe to run again.
-- READ docs/ROLLOUT.md FIRST: create the staff sign-ins before running this.
-- ==============================================================================
BEGIN;

-- 1. New columns ---------------------------------------------------------------
ALTER TABLE public.members ADD COLUMN IF NOT EXISTS frozen_on DATE;
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS email TEXT;
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS emergency_contact TEXT DEFAULT '';
ALTER TABLE public.staff ADD COLUMN IF NOT EXISTS batch_assigned TEXT DEFAULT '';
CREATE UNIQUE INDEX IF NOT EXISTS staff_email_unique ON public.staff (lower(email)) WHERE email <> '';

-- Members already frozen: take the date from their last "Subscription Paused" message.
UPDATE public.members m SET frozen_on = p.paused_on
FROM (
  SELECT x.id, max(((msg->>'timestamp')::timestamptz AT TIME ZONE 'Asia/Kolkata')::date) AS paused_on
  FROM public.members x, jsonb_array_elements(CASE WHEN jsonb_typeof(x.communication_history) = 'array' THEN x.communication_history ELSE '[]'::jsonb END) msg
  WHERE msg->>'type' = 'Subscription Paused'
  GROUP BY x.id
) p
WHERE m.id = p.id AND m.is_frozen AND m.frozen_on IS NULL;

-- 2. The three existing sign-ins, matched by phone -----------------------------
CREATE TEMP TABLE first_staff (n INT, name TEXT, role TEXT, role_type TEXT, phone TEXT, email TEXT) ON COMMIT DROP;
INSERT INTO first_staff VALUES
  (1, 'Master Som', 'Owner / Super Admin', 'owner', '8618484882', 'sowmyabhumi@gmail.com'),
  (2, 'Gym Desk', 'Gym Desk Administrator', 'staff', '7019292002', 'yogymclub@gmail.com'),
  (3, 'Tech Co-Admin', 'Technical Co-Admin', 'owner', '9483512676', 'akshayakshay.k12333@gmail.com');

UPDATE public.staff s SET email = f.email
FROM first_staff f
WHERE right(regexp_replace(s.phone, '\D', '', 'g'), 10) = f.phone AND coalesce(s.email, '') = '';

INSERT INTO public.staff (id, name, role, role_type, phone, email, can_view_analytics, can_send_broadcasts, can_configure_api)
SELECT 'STF-' || lpad((
         (SELECT coalesce(max(substring(id FROM '^STF-(\d+)$')::int), 0) FROM public.staff)
         + row_number() OVER (ORDER BY f.n))::text, 2, '0'),
       f.name, f.role, f.role_type, f.phone, f.email, f.role_type = 'owner', f.role_type = 'owner', f.role_type = 'owner'
FROM first_staff f
WHERE NOT EXISTS (SELECT 1 FROM public.staff s WHERE lower(s.email) = f.email OR right(regexp_replace(s.phone, '\D', '', 'g'), 10) = f.phone);

-- 3. Who is signed in ----------------------------------------------------------
-- 'owner', 'staff', or NULL. Needs a confirmed email that matches an active staff row.
CREATE OR REPLACE FUNCTION public.staff_role() RETURNS TEXT
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT s.role_type FROM public.staff s
  JOIN auth.users u ON lower(u.email) = lower(s.email)
  WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL AND s.status = 'Active' AND s.email <> ''
  LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.my_staff_profile() RETURNS SETOF public.staff
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT s.* FROM public.staff s
  JOIN auth.users u ON lower(u.email) = lower(s.email)
  WHERE u.id = auth.uid() AND u.email_confirmed_at IS NOT NULL AND s.status = 'Active' AND s.email <> ''
  LIMIT 1
$$;

REVOKE ALL ON FUNCTION public.staff_role(), public.my_staff_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.staff_role(), public.my_staff_profile() TO authenticated;

CREATE OR REPLACE FUNCTION public.studio_today() RETURNS DATE
LANGUAGE sql STABLE SET search_path = '' AS $$ SELECT (now() AT TIME ZONE 'Asia/Kolkata')::date $$;

-- 4. Access rules: remove every old policy, then add the new ones --------------
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
  staff_name TEXT NOT NULL,
  action TEXT NOT NULL,
  target_id TEXT,
  details JSONB DEFAULT '{}'::jsonb,
  ip_address TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

DO $$
DECLARE t TEXT; p RECORD;
BEGIN
  FOREACH t IN ARRAY ARRAY['members', 'attendance', 'events', 'offers', 'staff', 'audit_logs', 'staff_credentials'] LOOP
    CONTINUE WHEN to_regclass('public.' || t) IS NULL;
    FOR p IN SELECT policyname FROM pg_policies WHERE schemaname = 'public' AND tablename = t LOOP
      EXECUTE format('DROP POLICY %I ON public.%I', p.policyname, t);
    END LOOP;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON public.%I FROM anon', t);
  END LOOP;
  -- The old PIN table is no longer used. Nobody can reach it through the app or live updates.
  IF to_regclass('public.staff_credentials') IS NOT NULL THEN
    REVOKE ALL ON public.staff_credentials FROM authenticated;
    IF EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'staff_credentials') THEN
      ALTER PUBLICATION supabase_realtime DROP TABLE public.staff_credentials;
    END IF;
  END IF;
END $$;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.members, public.events, public.offers, public.staff TO authenticated;
GRANT SELECT, INSERT, DELETE ON public.attendance TO authenticated;
REVOKE UPDATE ON public.attendance FROM authenticated;
REVOKE INSERT, UPDATE, DELETE ON public.audit_logs FROM authenticated;
GRANT SELECT ON public.audit_logs TO authenticated;

CREATE POLICY "Staff read members" ON public.members FOR SELECT TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff add members" ON public.members FOR INSERT TO authenticated WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff change members" ON public.members FOR UPDATE TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL) WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Owner removes members" ON public.members FOR DELETE TO authenticated USING ((SELECT public.staff_role()) = 'owner');

CREATE POLICY "Staff read attendance" ON public.attendance FOR SELECT TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff add attendance" ON public.attendance FOR INSERT TO authenticated WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff undo today's check-in" ON public.attendance FOR DELETE TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL AND date = public.studio_today());

CREATE POLICY "Staff read events" ON public.events FOR SELECT TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff add events" ON public.events FOR INSERT TO authenticated WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff change events" ON public.events FOR UPDATE TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL) WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Owner removes events" ON public.events FOR DELETE TO authenticated USING ((SELECT public.staff_role()) = 'owner');

CREATE POLICY "Staff read offers" ON public.offers FOR SELECT TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff add offers" ON public.offers FOR INSERT TO authenticated WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Staff change offers" ON public.offers FOR UPDATE TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL) WITH CHECK ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Owner removes offers" ON public.offers FOR DELETE TO authenticated USING ((SELECT public.staff_role()) = 'owner');

CREATE POLICY "Staff read staff" ON public.staff FOR SELECT TO authenticated USING ((SELECT public.staff_role()) IS NOT NULL);
CREATE POLICY "Owner adds staff" ON public.staff FOR INSERT TO authenticated WITH CHECK ((SELECT public.staff_role()) = 'owner');
CREATE POLICY "Owner changes staff" ON public.staff FOR UPDATE TO authenticated USING ((SELECT public.staff_role()) = 'owner') WITH CHECK ((SELECT public.staff_role()) = 'owner');
CREATE POLICY "Owner removes staff" ON public.staff FOR DELETE TO authenticated USING ((SELECT public.staff_role()) = 'owner');

CREATE POLICY "Owner reads audit log" ON public.audit_logs FOR SELECT TO authenticated USING ((SELECT public.staff_role()) = 'owner');

-- 5. Entry rule, checked by the database so no screen or door can skip it ------
CREATE OR REPLACE FUNCTION public.check_entry() RETURNS TRIGGER
LANGUAGE plpgsql SET search_path = '' AS $$
DECLARE m public.members; today DATE := public.studio_today();
BEGIN
  IF EXISTS (SELECT 1 FROM public.attendance a WHERE a.member_id = NEW.member_id AND a.date = NEW.date) THEN
    RAISE EXCEPTION 'Already checked in on this day.';
  END IF;
  IF NEW.date > today THEN RAISE EXCEPTION 'Check-in date is in the future.'; END IF;
  -- Older visits may only be added by the owner, when uploading records from a device.
  IF NEW.date < today THEN
    IF auth.uid() IS NOT NULL AND public.staff_role() IS DISTINCT FROM 'owner' THEN
      RAISE EXCEPTION 'Only the owner can add past visits.';
    END IF;
    RETURN NEW;
  END IF;
  -- Lock the member so two desks cannot check the same person in at once.
  SELECT * INTO m FROM public.members WHERE id = NEW.member_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Member not found.'; END IF;
  IF EXISTS (SELECT 1 FROM public.attendance a WHERE a.member_id = NEW.member_id AND a.date = NEW.date) THEN
    RAISE EXCEPTION 'Already checked in on this day.';
  END IF;
  IF m.is_frozen THEN RAISE EXCEPTION 'This plan is frozen. Resume it before checking in.'; END IF;
  IF m.start_date > today THEN RAISE EXCEPTION 'This plan has not started yet.'; END IF;
  IF m.end_date < today - 3 THEN RAISE EXCEPTION 'This plan has expired. Renew it before checking in.'; END IF;
  RETURN NEW;
END $$;

-- Replaced by the "today only" delete rule above. It also stopped owners removing members with old visits.
DO $$ BEGIN
  DROP TRIGGER IF EXISTS trg_protect_attendance ON public.attendance;
  DROP FUNCTION IF EXISTS public.protect_historical_attendance();
END $$;

DROP TRIGGER IF EXISTS trg_check_entry ON public.attendance;
CREATE TRIGGER trg_check_entry BEFORE INSERT ON public.attendance FOR EACH ROW EXECUTE FUNCTION public.check_entry();

-- 6. The last active owner cannot be removed or demoted -------------------------
CREATE OR REPLACE FUNCTION public.keep_one_owner() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  IF OLD.role_type = 'owner' AND OLD.status = 'Active'
     AND (TG_OP = 'DELETE' OR NEW.role_type <> 'owner' OR NEW.status <> 'Active' OR coalesce(NEW.email, '') = '')
     AND NOT EXISTS (SELECT 1 FROM public.staff s WHERE s.id <> OLD.id AND s.role_type = 'owner' AND s.status = 'Active' AND s.email <> '') THEN
    RAISE EXCEPTION 'At least one owner with an email is required.';
  END IF;
  RETURN CASE WHEN TG_OP = 'DELETE' THEN OLD ELSE NEW END;
END $$;

DROP TRIGGER IF EXISTS trg_keep_one_owner ON public.staff;
CREATE TRIGGER trg_keep_one_owner BEFORE UPDATE OR DELETE ON public.staff FOR EACH ROW EXECUTE FUNCTION public.keep_one_owner();

-- 7. Removing a member also frees their event places ---------------------------
CREATE OR REPLACE FUNCTION public.clear_event_places() RETURNS TRIGGER
LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
BEGIN
  UPDATE public.events e
  SET attendees = array_remove(e.attendees, OLD.id), registered_count = cardinality(array_remove(e.attendees, OLD.id))
  WHERE OLD.id = ANY (e.attendees);
  RETURN OLD;
END $$;

DROP TRIGGER IF EXISTS trg_clear_event_places ON public.members;
CREATE TRIGGER trg_clear_event_places AFTER DELETE ON public.members FOR EACH ROW EXECUTE FUNCTION public.clear_event_places();

-- 8. Add messages without overwriting ones saved by another device --------------
CREATE OR REPLACE FUNCTION public.log_messages(entries JSONB) RETURNS INT
LANGUAGE sql SECURITY INVOKER SET search_path = '' AS $$
  WITH changed AS (
    UPDATE public.members m
    SET communication_history = jsonb_build_array(e->'message') || coalesce(m.communication_history, '[]'::jsonb), updated_at = now()
    FROM jsonb_array_elements(entries) e
    WHERE m.id = e->>'member_id'
    RETURNING 1
  ) SELECT count(*)::int FROM changed
$$;
REVOKE ALL ON FUNCTION public.log_messages(JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_messages(JSONB) TO authenticated;

COMMIT;
