"""Generate the public calendar feed from plan.json."""
import datetime as dt
import hashlib
import json
from pathlib import Path
from zoneinfo import ZoneInfo
ROOT = Path(__file__).parent
plan = json.loads((ROOT/'plan.json').read_text())
def esc(s):
    return s.replace('\\','\\\\').replace('\n','\\n').replace(';','\\;').replace(',','\\,')
def fold(s):
    parts, current = [], ''
    for c in s:
        if len((current+c).encode())>73:
            parts.append(current)
            current=' '+c
        else: current+=c
    return '\r\n'.join(parts+[current])
lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//ArtSocial805//Content Calendar//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:ArtSocial Content','X-WR-TIMEZONE:America/Los_Angeles','REFRESH-INTERVAL;VALUE=DURATION:PT6H','X-PUBLISHED-TTL:PT6H']
additions = json.loads((ROOT/'additions.json').read_text()) if (ROOT/'additions.json').exists() else []
base_ids = {e['id'] for e in plan['events']}
events = plan['events'] + [e for e in additions if e['id'] not in base_ids]
events.sort(key=lambda e: (e['date'], e['title']))
for e in events:
    if not e['id'].startswith('pub-'):
        e['id']='pub-'+hashlib.sha256(e['id'].encode()).hexdigest()[:24]
    day=dt.date.fromisoformat(e['date'])
    alarm=dt.datetime.combine(day-dt.timedelta(days=2),dt.time(9),ZoneInfo(plan['timezone']))
    stamp=plan['updated'].replace('-','')+'T230000Z'
    lines+=['BEGIN:VEVENT','UID:'+e['id']+'@artsocial-content-calendar','DTSTAMP:'+stamp,'LAST-MODIFIED:'+stamp,'SEQUENCE:'+str(plan.get('revision',1)),'DTSTART;VALUE=DATE:'+day.strftime('%Y%m%d'),'DTEND;VALUE=DATE:'+(day+dt.timedelta(days=1)).strftime('%Y%m%d'),'SUMMARY:'+esc(e['title']),'DESCRIPTION:'+esc(e['description']),'STATUS:CONFIRMED','TRANSP:TRANSPARENT','BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc(e['title']),'TRIGGER;VALUE=DATE-TIME:'+alarm.astimezone(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ'),'END:VALARM','END:VEVENT']
lines+=['END:VCALENDAR']
(ROOT/'content.ics').write_bytes(('\r\n'.join(map(fold,lines))+'\r\n').encode())
(ROOT/'plan.json').write_text(json.dumps(plan,indent=2,ensure_ascii=False)+'\n')
print(f"Built {len(events)} publications")
