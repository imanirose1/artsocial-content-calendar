# ArtSocial public calendar
This repository is public. Include publication dates, simple content-type/topic titles and short creative notes only. Never add private tasks, bookings, customer/staff records, credentials or source-calendar exports. Do not copy the private planner backend.

Maintain January 2027 only until Imani extends the plan. Weeks begin Sunday; newsletter publishes Monday. Last-chance Stories are two days before events; optional reminder Stories five days before. Confirm ambiguous public listings and never invent seat counts. Preserve IDs, published history and user edits. Increment plan revision and updated date when changing publications.

Source of truth is plan.json. Run python3 build.py to regenerate content.ics; commit both together. Event UIDs remain stable when titles/dates change. Embedded alarms target 9am Pacific two calendar days prior; clients may ignore them. Google controls refresh timing. Existing Google Calendar events are separate; do not alter them without instruction.

Palette: cream #FFF4E9, navy #233653, pink #E75B9B, apricot #F09A44, teal #269B95, olive #C7CF68, optional lilac #B8A2D8. Keep layout simple. GitHub Pages serves main from root. Verify website and feed after publishing.

## Shared reviews and user additions
The password-free review UI is review.js. The browser-safe Supabase publishable key is public configuration; never replace it with a service-role key or embed a shared review link. Review data and compressed photo previews live in the separate artsocial_review_private database schema, guarded by an unguessable shared access link. No shared access key is stored in GitHub. Do not export photos, captions, feedback or reviewer names into plan.json, additions.json, the ICS feed or logs. The old signed-in planner remains separate.

User-created PUBLIC publication entries are read through artsocial_review_events(). sync_additions.py fetches only these public fields. additions.json is its generated snapshot; preserve user additions rather than copying them into the base plan. build.py merges base and additions by stable ID. Publishing is handled by .github/workflows/publish.yml on push and approximately every 15 minutes while January is active. The calendar frontend reads additions directly for immediate display, falling back to the last snapshot. Google refresh is separate and may lag. At January month-end, disable the scheduled publishing workflow if the user does not extend the plan; preserve the website and manual publishing capability.

The setup SQL is maintained locally outside the public repository. Do not reset the board key or private review records. Content changes after approval must reset status to Draft; save operations use revision checks to prevent lost updates. Preview photos are limited to 5 per post, compressed to 650,000 data-URL characters each. Originals and video remain in Canva or an external viewing link.
