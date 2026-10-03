-- ==============================================================================
-- Som YOGYM CRM - Complete Supabase Database Schema & Seed Data
-- ==============================================================================
-- INSTRUCTIONS FOR SETUP:
-- 1. Create a project at https://supabase.com
-- 2. Open SQL Editor in your Supabase dashboard
-- 3. Paste this entire script and click "RUN"
-- 4. Copy your Project URL & Anon Public Key from Project Settings -> API
-- 5. Paste them into your .env.local file in this repository:
--      VITE_SUPABASE_URL=https://xyz.supabase.co
--      VITE_SUPABASE_ANON_KEY=your-anon-key
-- ==============================================================================

-- 1. MEMBERS TABLE
CREATE TABLE IF NOT EXISTS public.members (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT DEFAULT '',
    emergency_contact TEXT DEFAULT '',
    gender TEXT DEFAULT 'Male',
    date_of_birth DATE,
    joined_date DATE DEFAULT CURRENT_DATE,
    program TEXT NOT NULL CHECK (program IN ('Gym', 'Yoga', 'Hybrid')),
    plan_duration TEXT DEFAULT '3 Months',
    start_date DATE NOT NULL DEFAULT CURRENT_DATE,
    end_date DATE NOT NULL,
    fitness_goal TEXT DEFAULT '',
    health_conditions TEXT DEFAULT 'None reported',
    trainer_assigned TEXT DEFAULT 'Master Som (Head Coach)',
    batch_time TEXT DEFAULT 'Morning (06:00 AM - 07:30 AM)',
    notes TEXT DEFAULT '',
    is_frozen BOOLEAN DEFAULT FALSE,
    communication_history JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. ATTENDANCE TABLE
CREATE TABLE IF NOT EXISTS public.attendance (
    id TEXT PRIMARY KEY,
    member_id TEXT REFERENCES public.members(id) ON DELETE CASCADE,
    member_name TEXT NOT NULL,
    phone TEXT NOT NULL,
    program TEXT NOT NULL,
    batch_time TEXT DEFAULT '',
    trainer TEXT DEFAULT '',
    date DATE NOT NULL DEFAULT CURRENT_DATE,
    check_in_time TEXT NOT NULL,
    streak INTEGER DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. EVENTS TABLE
CREATE TABLE IF NOT EXISTS public.events (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT DEFAULT 'Gym & Strength',
    date DATE NOT NULL,
    time TEXT NOT NULL,
    venue TEXT DEFAULT 'Som YOGYM Flagship Studio, Mysuru',
    instructor TEXT DEFAULT 'Master Som',
    capacity INTEGER DEFAULT 40,
    registered_count INTEGER DEFAULT 0,
    attendees TEXT[] DEFAULT ARRAY[]::TEXT[],
    status TEXT DEFAULT 'Open',
    description TEXT DEFAULT '',
    broadcast_template TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. OFFERS TABLE
CREATE TABLE IF NOT EXISTS public.offers (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    code TEXT NOT NULL UNIQUE,
    program TEXT DEFAULT 'All Programs',
    valid_until DATE NOT NULL,
    description TEXT DEFAULT '',
    target_audience TEXT DEFAULT 'All Active Members',
    broadcast_message TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. STAFF TABLE
CREATE TABLE IF NOT EXISTS public.staff (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    role TEXT NOT NULL,
    role_type TEXT NOT NULL CHECK (role_type IN ('owner', 'staff')),
    phone TEXT NOT NULL,
    specialization TEXT DEFAULT '',
    joined_date DATE DEFAULT CURRENT_DATE,
    status TEXT DEFAULT 'Active',
    can_view_analytics BOOLEAN DEFAULT FALSE,
    can_send_broadcasts BOOLEAN DEFAULT FALSE,
    can_configure_api BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;

-- Allow read, insert & update access for operational gym terminals
CREATE POLICY "Allow operational read members" ON public.members FOR SELECT USING (true);
CREATE POLICY "Allow operational insert members" ON public.members FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow operational update members" ON public.members FOR UPDATE USING (true);
-- Restrict member deletion to authenticated service role / owner sessions
CREATE POLICY "Restrict delete members" ON public.members FOR DELETE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Attendance: Immutable audit trail for gym check-ins
CREATE POLICY "Allow operational read attendance" ON public.attendance FOR SELECT USING (true);
CREATE POLICY "Allow operational insert attendance" ON public.attendance FOR INSERT WITH CHECK (true);
CREATE POLICY "Deny delete attendance" ON public.attendance FOR DELETE USING (false);

-- Events & Offers
CREATE POLICY "Allow operational read events" ON public.events FOR SELECT USING (true);
CREATE POLICY "Allow operational insert events" ON public.events FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow operational update events" ON public.events FOR UPDATE USING (true);
CREATE POLICY "Restrict delete events" ON public.events FOR DELETE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

CREATE POLICY "Allow operational read offers" ON public.offers FOR SELECT USING (true);
CREATE POLICY "Allow operational insert offers" ON public.offers FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow operational update offers" ON public.offers FOR UPDATE USING (true);
CREATE POLICY "Restrict delete offers" ON public.offers FOR DELETE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Staff Roster: Read/insert/update allowed, deletion strictly restricted to service role
CREATE POLICY "Allow operational read staff" ON public.staff FOR SELECT USING (true);
CREATE POLICY "Allow operational insert staff" ON public.staff FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow operational update staff" ON public.staff FOR UPDATE USING (true);
CREATE POLICY "Deny unauthenticated delete staff" ON public.staff FOR DELETE USING (auth.role() = 'authenticated' OR auth.role() = 'service_role');

-- Enable Realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance;
ALTER PUBLICATION supabase_realtime ADD TABLE public.events;
ALTER PUBLICATION supabase_realtime ADD TABLE public.offers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.staff;

-- ==============================================================================
-- SEED INITIAL DATA (SOM YOGYM MYSURU)
-- ==============================================================================

-- Seed Staff Members
INSERT INTO public.staff (id, name, role, role_type, phone, specialization, joined_date, status, can_view_analytics, can_send_broadcasts, can_configure_api)
VALUES
('STF-01', 'Som', 'Owner / Head Coach', 'owner', '8618484882', 'Strength, Bodybuilding & Overall Gym Management', '2020-01-01', 'Active', true, true, true),
('STF-02', 'Ananya Sharma', 'Lead Yoga Guru', 'staff', '9876500112', 'Ashtanga, Vinyasa, Pranayama & Sound Meditation', '2022-03-15', 'Active', false, false, false),
('STF-03', 'Vikram Rao', 'Senior Strength Trainer', 'staff', '9845011998', 'Hypertrophy, Powerlifting & Functional Conditioning', '2023-06-01', 'Active', false, false, false),
('STF-04', 'Sneha Patel', 'Front Desk & Member Relations', 'staff', '9900223344', 'Member Check-in, Expiry Tracking & WhatsApp Alerts', '2024-02-01', 'Active', false, false, false)
ON CONFLICT (id) DO NOTHING;

-- Seed Members
INSERT INTO public.members (id, name, phone, email, emergency_contact, gender, date_of_birth, joined_date, program, plan_duration, start_date, end_date, fitness_goal, health_conditions, trainer_assigned, batch_time, notes, is_frozen, communication_history)
VALUES
('YGM-1001', 'Rohan Verma', '9845123456', 'rohan.verma@gmail.com', '+91 98451 99999 (Father)', 'Male', '1995-09-25', '2025-09-24', 'Gym', '3 Months', '2026-06-25', '2026-09-25', 'Chest & Bench Press Strength Progression', 'No acute injuries; right shoulder mobility check required', 'Vikram Rao (Gym Coach)', 'Morning (06:00 AM - 07:30 AM)', 'Consistently benches 95kg. High discipline.', false, '[{"id":"msg-101","timestamp":"2026-09-18T10:15:00","sender":"7019292002","recipient":"9845123456","recipientName":"Rohan Verma","type":"Expiry Reminder (7 Days)","message":"Namaste Rohan! Your Som YOGYM Gym membership expires in 7 days on 25-Sep-2026. Keep your bench press streak going! Speak with Master Som or front desk to renew your subscription.","status":"Read","ownerAlert":"Alert: Rohan Verma subscription expiring in 7 days (Gym - 3M)"}]'::jsonb),
('YGM-1002', 'Priya Sundaram', '9876543210', 'priya.sundaram@yoga.in', '+91 98765 11111 (Husband)', 'Female', '1992-04-12', '2025-03-15', 'Yoga', '6 Months', '2026-03-27', '2026-09-27', 'Ashtanga Flow, Pranayama & Stress Relief', 'Mild cervical spondylosis; advised avoid intense headstands', 'Ananya Sharma (Lead Yoga Guru)', 'Sunrise Yoga (06:30 AM - 07:45 AM)', 'Attends all Saturday Sound Healing sessions faithfully.', false, '[]'::jsonb),
('YGM-1003', 'Arjun Nair', '9123456789', 'arjun.nair@techcorp.com', '+91 91234 88888 (Sister)', 'Male', '1989-11-08', '2024-10-10', 'Hybrid', '12 Months', '2025-10-10', '2026-10-10', 'Hypertrophy + Dynamic Flexibility (Weightlifting + Vinyasa)', 'None', 'Som & Ananya (Dual Coaching)', 'Evening (06:30 PM - 08:00 PM)', 'Annual member for 2 consecutive years. Highly satisfied.', false, '[]'::jsonb),
('YGM-1004', 'Meera Kulkarni', '9731234567', 'meera.kulkarni@outlook.com', '+91 97312 00000 (Mother)', 'Female', '1998-09-24', '2026-01-15', 'Yoga', '3 Months', '2026-07-15', '2026-10-15', 'Core Stability, Flexibility & Meditation', 'None', 'Ananya Sharma (Lead Yoga Guru)', 'Morning (08:00 AM - 09:15 AM)', 'Requested weekend workshop updates.', false, '[]'::jsonb),
('YGM-1005', 'Karthik Raja', '9900112233', 'karthik.raja@mysuru.in', '+91 99001 55555 (Spouse)', 'Male', '1991-03-30', '2026-06-24', 'Gym', '3 Months', '2026-06-24', '2026-09-24', 'Weight Loss & Functional Conditioning', 'Hypertension under control with physician clearance', 'Vikram Rao (Gym Coach)', 'Evening (07:30 PM - 08:45 PM)', 'Lost 5kg in 90 days. Very proud of progress.', false, '[]'::jsonb),
('YGM-1006', 'Dr. Shalini Hegde', '9880123987', 'dr.shalini@hospital.org', '+91 98801 77777 (Clinic)', 'Female', '1983-08-19', '2026-03-20', 'Yoga', '6 Months', '2026-03-20', '2026-09-20', 'Hatha Yoga, Breathwork & Mental Clarity', 'Knee osteo-strain; practices gentle knee-supported variations', 'Ananya Sharma (Lead Yoga Guru)', 'Evening Gentle Yoga (05:30 PM - 06:45 PM)', 'Doctor with irregular on-call duty. Loves peaceful atmosphere.', false, '[]'::jsonb),
('YGM-1011', 'Gaurav Malhotra', '9811223344', 'gaurav.m@fitness.org', '+91 98112 88899 (Father)', 'Male', '1990-05-18', '2025-09-26', 'Gym', '12 Months', '2025-09-26', '2026-09-26', 'Powerlifting (Squat, Bench, Deadlift)', 'Lower back stiffness; requires strict belt discipline', 'Master Som (Head Coach)', 'Morning (06:30 AM - 08:00 AM)', 'Competes in regional powerlifting meets.', false, '[]'::jsonb)
ON CONFLICT (id) DO NOTHING;

-- Seed Events
INSERT INTO public.events (id, title, category, date, time, venue, instructor, capacity, registered_count, attendees, status, description, broadcast_template)
VALUES
('evt-01', 'International Yoga & Tibetan Sound Bath Evening', 'Yoga & Mindfulness', '2026-10-04', '05:30 PM - 07:30 PM', 'Som YOGYM Grand Yoga Shala', 'Ananya Sharma & Guest Sound Healer', 45, 4, ARRAY['YGM-1002', 'YGM-1004', 'YGM-1006'], 'Open', 'An immersive evening featuring 90 minutes of restorative Yin Yoga coupled with resonant Tibetan singing bowls.', '*Som YOGYM Special Event Alert*\n\nJoin us for the *International Yoga & Tibetan Sound Bath Evening*!'),
('evt-02', 'YOGYM Annual Bench Press Championship 2026', 'Gym & Strength', '2026-10-18', '09:00 AM - 01:00 PM', 'Som YOGYM Heavy Iron Zone', 'Master Som (Head Coach)', 30, 4, ARRAY['YGM-1001', 'YGM-1003', 'YGM-1005', 'YGM-1011'], 'Open', 'Our signature annual bench press tournament! Compete for the Golden Bench Trophy.', '*THE BENCH OF FITNESS CHAMPIONSHIP 2026*\n\nShow your strength!'),
('evt-03', 'Pranayama & Breathwork Masterclass for Lung Capacity', 'Yoga', '2026-10-11', '06:30 AM - 08:00 AM', 'Som YOGYM Terrace Garden', 'Ananya Sharma', 50, 3, ARRAY['YGM-1002', 'YGM-1004'], 'Open', 'Learn ancient breath control techniques: Kapalabhati, Bhastrika, and Nadi Shodhana.', '*Sunrise Breathwork Masterclass*\n\nBoost endurance and lung capacity.')
ON CONFLICT (id) DO NOTHING;

-- Seed Offers
INSERT INTO public.offers (id, title, code, program, valid_until, description, target_audience, broadcast_message)
VALUES
('off-01', 'Festive Pre-Season Renewal Privilege', 'YOGYM-RENEW-BONUS', 'All Programs (Gym / Yoga / Hybrid)', '2026-10-15', 'Renew before expiry and receive 15 extra complimentary workout days.', 'Expiring within 14 Days', '*EXCLUSIVE MEMBER PRIVILEGE*\n\nRenew your plan this week and get 15 Extra Days!'),
('off-02', 'Dual Discipline Hybrid Upgrade Month', 'HYBRID-UPGRADE', 'Hybrid Combo', '2026-10-31', 'Upgrade current single plan to Som YOGYM Hybrid Pass with priority coach assessment.', 'Gym Only & Yoga Only Members', '*UPGRADE TO DUAL FITNESS*\n\nCombine Gym & Yoga under one pass!')
ON CONFLICT (id) DO NOTHING;

-- Seed Attendance
INSERT INTO public.attendance (id, member_id, member_name, phone, program, batch_time, trainer, date, check_in_time, streak)
VALUES
('att-101', 'YGM-1001', 'Rohan Verma', '9845123456', 'Gym', 'Morning (06:00 AM - 07:30 AM)', 'Vikram Rao (Gym Coach)', CURRENT_DATE, '06:14 AM', 6),
('att-102', 'YGM-1002', 'Priya Sundaram', '9876543210', 'Yoga', 'Sunrise Yoga (06:30 AM - 07:45 AM)', 'Ananya Sharma (Lead Yoga Guru)', CURRENT_DATE, '06:28 AM', 11),
('att-103', 'YGM-1004', 'Meera Kulkarni', '9731234567', 'Yoga', 'Morning (08:00 AM - 09:15 AM)', 'Ananya Sharma (Lead Yoga Guru)', CURRENT_DATE, '08:02 AM', 4),
('att-104', 'YGM-1011', 'Gaurav Malhotra', '9811223344', 'Gym', 'Morning (06:30 AM - 08:00 AM)', 'Master Som (Head Coach)', CURRENT_DATE, '06:45 AM', 18),
('att-105', 'YGM-1003', 'Arjun Nair', '9123456789', 'Hybrid', 'Evening (06:30 PM - 08:00 PM)', 'Som & Ananya (Dual Coaching)', CURRENT_DATE, '06:32 PM', 9)
ON CONFLICT (id) DO NOTHING;
