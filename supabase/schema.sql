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

-- No policies here on purpose: with RLS on and no policy, nobody can read or write.
-- Run 002_secure_access.sql next. It lets signed-in staff in.

-- Enable Realtime for all tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.attendance;
ALTER PUBLICATION supabase_realtime ADD TABLE public.events;
ALTER PUBLICATION supabase_realtime ADD TABLE public.offers;
ALTER PUBLICATION supabase_realtime ADD TABLE public.staff;
