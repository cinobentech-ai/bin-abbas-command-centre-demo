# Bin Abbas Youth & Supporters Hub

A mobile-friendly community hub concept with community interests, event listings and RSVP, activities, source-attributed news, policy information, state directory, and administrator publishing tools.

The public site works on GitHub Pages as a clearly labelled demonstration. Until a Supabase project is configured, listings are illustrative, statistics remain unavailable, form submissions are disabled, and the admin panel is read-only. The static demo does not collect or transmit personal information.

## Set up the live backend

1. Create a Supabase project and open its SQL editor.
2. Run [`supabase/schema.sql`](supabase/schema.sql). This creates the tables, public and administrator access policies, a private registration store, and the image bucket. The script seeds the three supplied news items and leaves the running-mate publication date empty because the source date could not be verified during development.
3. In Supabase Authentication, create an administrator account. Add its user ID to `public.hub_admins` from the SQL editor:

   ```sql
   insert into public.hub_admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```

4. Put the project URL and **public anon/publishable key** in `config.js`. Never put a Supabase service-role key in the website or repository.
5. Enable email/password sign-in, set an appropriate production site URL and redirect allowlist, and configure email delivery. Keep account creation invite-only; don't enable public administrator signup.
6. Publish the site to GitHub Pages. After the site loads, administrator sign-in, event RSVPs, interest registrations, content publishing and administrator-only image uploads use Supabase. Administrators can maintain verified statistics through the Admin page.

Supabase row-level policies permit public reading of published content only, public registration inserts, and content/registration administration only for user IDs explicitly assigned in `hub_admins`. Registration data is never publicly readable. The public image bucket contains published images only; uploads and changes require an administrator.

## Demo and privacy

Demo event and activity cards are illustrative examples, not real announcements or records. No coordinator names, event venues, participation counts or attendance records are fabricated. The running-mate article's publication date remains blank until confirmed from the source. Leadership portrait photos were not obtainable from verified sources in this environment, so no unrelated or synthetic portraits are used.

The forms explain their purpose and request consent. Before collecting real data, the project owner should review the retention period, privacy contact, Supabase region and backup/restore policy. The database owner should configure routine backups. Do not collect political preferences or use member records for profiling or targeted persuasion.

## Local preview

Serve this directory with any static web server, then open its `index.html`. The Supabase CDN client loads only after configuration is supplied.
