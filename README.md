# ArtSocial 805 Content Calendar

- Website: https://imanirose1.github.io/artsocial-content-calendar/
- Subscription: https://imanirose1.github.io/artsocial-content-calendar/content.ics

Google Calendar on a computer: Other calendars → + → From URL. Subscribe once rather than repeatedly importing files. Google controls refresh timing. Check the subscription's notification settings; embedded reminders may not carry over.

Edit plan.json, run `python3 build.py`, then publish both files together. Stable IDs allow updates to existing feed events. January 2027 only until the next month is approved.

Public publication information only. Private tasks, source-calendar exports and private planner credentials stay outside this repository. The old planner and existing Google calendars are not changed.

## Photos, notes and approvals
Open a shared review link to click any calendar publication and add up to five compressed photo previews, a caption, notes and feedback. Review statuses are Draft, Ready for review, Approved and Changes requested. Editing content invalidates prior approval. Review links allow viewing and editing without a sign-in screen, so share them only with intended reviewers. This does not verify reviewer identity.

Add event saves a January publication immediately to the website. Its title, date and short calendar note are public. Photos and review details stay separate. The publishing workflow checks public additions about every 15 minutes, commits additions.json and the rebuilt content.ics, and deploys the site. Scheduled runs can be delayed by GitHub; Google controls its own later subscription refresh. No review key is needed by the publishing workflow.

Click an entry through the shared review link to change its publication date or delete it from the calendar. Undo restores a recently removed entry. Dates stay within the January planning scope. Photos and notes remain attached to its ID; schedule changes require fresh approval. Public date changes and recoverable deletions are merged into the website and feed; deleted entries are represented as cancelled feed events with the same UID. Google applies subscription changes on its own refresh schedule.
