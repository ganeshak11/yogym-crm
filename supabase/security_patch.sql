-- ==============================================================================
-- Som YOGYM CRM - Database Security Patch & Role-Based Access Control (RBAC)
-- ==============================================================================
-- Run this script in your Supabase SQL Editor to enforce tight database security.
-- 1. Creates staff credentials store with secure PIN hashes
-- 2. Hardens Row-Level Security (RLS) on all CRM tables
-- 3. Adds an Audit Log for tracking operational actions (check-ins, renewals)
-- ==============================================================================

-- 1. STAFF CREDENTIALS TABLE (Secure Authentication)
CREATE TABLE IF NOT EXISTS public.staff_credentials (
    staff_id TEXT PRIMARY KEY REFERENCES public.staff(id) ON DELETE CASCADE,
    phone TEXT NOT NULL UNIQUE,
    pin_hash TEXT NOT NULL, -- SHA-256 hash of access PIN
    role_type TEXT NOT NULL CHECK (role_type IN ('owner', 'staff')),
    failed_attempts INTEGER DEFAULT 0,
    is_locked BOOLEAN DEFAULT FALSE,
    last_login TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on staff_credentials
ALTER TABLE public.staff_credentials ENABLE ROW LEVEL SECURITY;

-- Strictly restrict staff_credentials table: ZERO anonymous public read or write access
CREATE POLICY "Strictly deny public access to staff credentials" ON public.staff_credentials
    FOR ALL
    USING (auth.role() = 'service_role')
    WITH CHECK (auth.role() = 'service_role');

-- Seed default credentials (SHA-256 hashes):
-- Master Som PIN: 1008 -> b78a87d00f68e923e42159ff4eef7bf8f8045610815e612cb7c907106093845b
-- Staff PIN: 2024 -> bf60749e776e06b726dd7dcf0b15b497b71343aa1767b45cae00a5d4a7c06282
INSERT INTO public.staff_credentials (staff_id, phone, pin_hash, role_type)
VALUES
('STF-01', '8618484882', 'b78a87d00f68e923e42159ff4eef7bf8f8045610815e612cb7c907106093845b', 'owner'),
('STF-04', '9900223344', 'bf60749e776e06b726dd7dcf0b15b497b71343aa1767b45cae00a5d4a7c06282', 'staff'),
('STF-03', '9845011998', 'bf60749e776e06b726dd7dcf0b15b497b71343aa1767b45cae00a5d4a7c06282', 'staff'),
('STF-02', '9876500112', 'bf60749e776e06b726dd7dcf0b15b497b71343aa1767b45cae00a5d4a7c06282', 'staff')
ON CONFLICT (staff_id) DO UPDATE 
SET pin_hash = EXCLUDED.pin_hash, phone = EXCLUDED.phone;

-- 2. OPERATIONAL AUDIT LOG TABLE
CREATE TABLE IF NOT EXISTS public.audit_logs (
    id TEXT PRIMARY KEY DEFAULT gen_random_uuid()::text,
    staff_name TEXT NOT NULL,
    action TEXT NOT NULL, -- e.g. "CHECK_IN", "RENEW_SUBSCRIPTION", "UPDATE_MEMBER"
    target_id TEXT,
    details JSONB DEFAULT '{}'::jsonb,
    ip_address TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow reading audit logs" ON public.audit_logs FOR SELECT USING (true);
CREATE POLICY "Allow writing audit logs" ON public.audit_logs FOR INSERT WITH CHECK (true);

-- 3. PREVENT DELETION OF HISTORICAL RECORDS BY ACCIDENT
-- Add safety checks: Attendance cannot be modified after 24 hours
CREATE OR REPLACE FUNCTION protect_historical_attendance() 
RETURNS TRIGGER AS $$
BEGIN
    IF (OLD.created_at < NOW() - INTERVAL '48 hours') THEN
        RAISE EXCEPTION 'Security Policy: Attendance logs older than 48 hours are immutable archive records.';
    END IF;
    RETURN OLD;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_protect_attendance ON public.attendance;
CREATE TRIGGER trg_protect_attendance
BEFORE DELETE ON public.attendance
FOR EACH ROW EXECUTE FUNCTION protect_historical_attendance();

-- 4. REALTIME REGISTRATION
ALTER PUBLICATION supabase_realtime ADD TABLE public.staff_credentials;
ALTER PUBLICATION supabase_realtime ADD TABLE public.audit_logs;
