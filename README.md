# Som YOGYM CRM

Members, renewals, attendance, events and message history for Som YOGYM. React and Vite, with Supabase for sign-in and data.

## Run it
1. `npm install`
2. Copy `.env.example` to `.env.local` and add the Supabase URL and anon key.
3. Set up the database and staff sign-ins: see [docs/ROLLOUT.md](docs/ROLLOUT.md).
4. `npm run dev`

`npm test` runs the rule checks. `npm run build` makes the production build.

## Where things are
- `src/lib/membership.js`: dates, freezing, renewals and who may enter
- `src/context/AppContext.jsx`: sign-in, loading and saving
- `supabase/002_secure_access.sql`: who can read and change what, and the entry rule

Messages are saved to each member's history. The app does not send them on WhatsApp by itself.
