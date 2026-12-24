# Moving to real sign-in

The database change and the new app version must go live together. The old app stops loading data once the
database is locked, and the new app cannot save until it is. Pick a time when the gym is closed. Allow 30 minutes.

## Before you start
1. **Find out where the current records are.** Older versions did not save everyday changes to the cloud, only
   "Push to Cloud" did. On **each** device the gym uses, open the app and export the members CSV.
   Do not clear any browser data.
2. In Supabase, take a backup (Database > Backups), or export each table as CSV on the free plan.

## Go live
1. **Supabase > Authentication > Sign In / Providers > Email:** on, with **Confirm email on**.
   This matters: without it, someone could register another person's email and get their access.
2. **Authentication > URL Configuration:** set the Site URL to the app's address, and add it to the redirect URLs.
3. **Authentication > Users > Add user:** create one for each email below, with a new password and "Auto Confirm User"
   ticked. Do not reuse the old passwords.
   Check the emails in section 2 of `supabase/002_secure_access.sql` first, and correct them there if any is wrong.
   - Master Som (owner)
   - Gym Desk (staff)
   - Tech Co-Admin (owner)
4. **SQL Editor:** on a new project, run `supabase/schema.sql` first. It adds sample members, so delete those later.
   Then run `supabase/002_secure_access.sql`, and after it `supabase/003_sessions_workouts_enquiries.sql`.
5. **Deploy the new app** with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` set.
   Never use the `service_role` key in the app.
6. **Sign in as owner on each device.** Click "Supabase Live". If it lists older records on that device, upload them,
   then check any end dates it says are different.

## Check it worked
- Signed out, no member data shows.
- Add a test member, reload, and they are still there. Then remove them.
- Try to check in an expired member. It should be refused.
- Sign in as Gym Desk: Staff, Analytics and Broadcasts are locked.

## Afterwards
- **Email:** Supabase's built-in email only reaches your own Supabase team and is tightly limited. Password resets and
  "First time here?" need your own email service under Authentication > Emails > SMTP Settings.
  Until then, add staff sign-ins by hand as in step 3.
- **New staff:** the owner adds them with their email under Staff & Roles, then they get a sign-in.
- **Member app:** a member signs in at the same address with the email on their record, using "First time here?". They see
  only their own plan, visits, workouts, events and messages. Desk and health notes are never sent to them.
  If two members share an email, neither can sign in until one is changed.
- **Removed staff** lose access at once. Also delete their user under Authentication.
- **Old passwords** are still in this repository's history. They no longer open anything after go-live, but change them
  anywhere else they were used.
- **Email service keys:** if a Resend, EmailJS or Web3Forms key was ever set for the old app, revoke it. Keys starting
  with `VITE_` were visible to anyone who opened the site.
- `staff_credentials` (the old PINs) is locked and unused. Drop it when you are ready.

## Going back
Redeploy the previous version and restore the backup. The old version cannot read the locked database, and unlocking it
would expose member records again, so fix forward if you can.

## Tests
- `npm test` checks dates, freezing, renewals, entry and device upload.
- `tests/access_rules.sql` and `tests/member_rules.sql` check who can do what. Run them only on a throwaway database.
