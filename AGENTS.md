# ArtSocial public calendar
This repository is public. Include publication dates, simple content-type/topic titles and short creative notes only. Never add private tasks, bookings, customer/staff records, credentials or source-calendar exports. Do not copy the private planner backend.

Maintain January 2027 only until Imani extends the plan. Weeks begin Sunday; newsletter publishes Monday. Last-chance Stories are two days before events; optional reminder Stories five days before. Confirm ambiguous public listings and never invent seat counts. Preserve IDs, published history and user edits. Increment plan revision and updated date when changing publications.

Source of truth is plan.json. Run python3 build.py to regenerate content.ics; commit both together. Event UIDs remain stable when titles/dates change. Embedded alarms target 9am Pacific two calendar days prior; clients may ignore them. Google controls refresh timing. Existing Google Calendar events are separate; do not alter them without instruction.

Palette: cream #FFF4E9, navy #233653, pink #E75B9B, apricot #F09A44, teal #269B95, olive #C7CF68, optional lilac #B8A2D8. Keep layout simple. GitHub Pages serves main from root. Verify website and feed after publishing.
