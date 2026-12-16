# Bin Abbas Youth & Supporters Hub

A mobile-friendly youth and community hub with five Youth O’Clock priority programmes: The Conversation, The Meet-up, Skills & Opportunities, Community Action, and Women’s Safety & Support. It also includes event registration, community activities, source-attributed news, policy information, a state directory and administrator publishing tools.

The home page also features two proposed programme concepts: **Youth O’Clock — It’s Our Time**, a National Youth Fireside Conversation, and **Rep Your Hood — I Am Nigerian Challenge**. Their dedicated pages provide illustrative event and campaign plans, proposed budgets, transparent participation information and clear notices wherever dates, partners, opportunities or other details remain unconfirmed. The opportunity challenge does not promise cash giveaways and does not condition access on political affiliation.

The public site works on GitHub Pages as a clearly labelled demonstration. Until a Supabase project is configured, listings are illustrative, statistics remain unavailable, form submissions are disabled, and the admin panel is read-only. The static demo does not collect or transmit personal information.

## Set up the live backend

1. Create a Supabase project and open its SQL editor.
2. Run [`supabase/schema.sql`](supabase/schema.sql). This creates the tables, public and role-based access policies, a private registration store, and the image bucket. For an existing installation, back up the database and review the additive schema changes before applying the script. It seeds the three supplied news items and leaves the running-mate publication date empty because the source date could not be verified during development.
3. In Supabase Authentication, create an administrator account. Add its user ID to `public.hub_admins` from the SQL editor:

   ```sql
   insert into public.hub_admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```

4. Assign safeguarding personnel separately. Only assigned users can read or update safeguarding reports:

   ```sql
   insert into public.safeguarding_personnel (user_id)
   select id from auth.users where email = 'safeguarding@example.com';
   ```

   Do not grant the safeguarding role to ordinary content administrators unless required.
5. Put the project URL and **public anon/publishable key** in `config.js`. Never put a Supabase service-role key in the website or repository.
6. Enable email/password sign-in, set an appropriate production site URL and redirect allowlist, and configure email delivery. Keep account creation invite-only; don't enable public administrator signup.
7. Publish the site to GitHub Pages. Administrator sign-in, event RSVPs, interest and topic submissions, programme publishing and administrator-only image uploads use Supabase. Administrators can maintain verified statistics and support resources in the Admin page.

Supabase row-level policies permit public reading of published content only. Topic submissions do not collect submitter identity. Safety reports are never publicly readable; only users explicitly assigned in `safeguarding_personnel` can review them, independently of ordinary `hub_admins` access. Do not copy reports into public channels. The public image bucket contains published images only; uploads and changes require an administrator.

## Demo and privacy

Demo event and activity cards are illustrative examples, not real announcements or records. No coordinator names, event venues, participation counts, support organisations, emergency contacts or attendance records are fabricated. The running-mate article's publication date remains blank until confirmed from the source. Leadership portrait photos were not obtainable from verified sources in this environment, so no unrelated or synthetic portraits are used. Health-related initiatives cannot be published without a recorded provider verification, licence details and safeguards. Safety resources require a verification date before publication.

The forms explain their purpose and request consent. Confidential safeguarding submissions are not available in demo mode and are not an emergency service. Before enabling reports, the project owner must configure Supabase, appoint and train safeguarding personnel, establish a safe review and follow-up process, and set a retention policy and privacy contact. Before collecting any real data, review the Supabase region and backup/restore policy and configure routine backups. Do not collect political preferences or use member records for profiling or targeted persuasion.

## Local preview

Serve this directory with any static web server, then open its `index.html`. The Supabase CDN client loads only after configuration is supplied.
