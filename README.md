# Som YOGYM CRM

Members, renewals, attendance, events and message history for Som YOGYM. React and Vite, with Supabase for sign-in and data.

## Run it
1. `npm install`
2. Copy `.env.example` to `.env.local` and add the Supabase URL and anon key.
3. Set up the database and staff sign-ins: see [docs/ROLLOUT.md](docs/ROLLOUT.md).
4. `npm run dev`

`npm test` runs the rule checks. `npm run build` makes the production build.

## Show it without a database
`npm run demo` makes `dist-demo/yogym-demo.html`, one file with made-up data that opens in any browser. Use the bar at the
top to view it as the owner, the front desk or a member. `npm run dev:demo` runs the same thing while developing.

## Where things are
- `src/lib/workouts.js`: workout plans, session length and progress
- `src/components/MemberApp.jsx`: what members see
- `src/lib/membership.js`: dates, freezing, renewals and who may enter
- `src/context/AppContext.jsx`: sign-in, loading and saving
- `supabase/002_secure_access.sql`: who can read and change what, and the entry rule
- `supabase/003_sessions_workouts_enquiries.sql`: check-out, workouts, enquiries and the member app

The door screen is a preview: no fingerprint machine is connected. Messages are saved to each member's history. The app does not send them on WhatsApp by itself.
