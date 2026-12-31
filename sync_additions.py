"""Read public added events only; never reads reviews or uses their shared key."""
import datetime as dt
import json
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.error import HTTPError
ROOT=Path(__file__).parent
URL='https://crysynidomxmkhzagctk.supabase.co/rest/v1/rpc/artsocial_review_events'
KEY='sb_publishable_i2Yk7NYVmqrhQ9w8P0zXUA_z5lmSEpS'
def main():
    req=Request(URL,headers={'apikey':KEY,'Accept':'application/json'})
    try:
        with urlopen(req,timeout=25) as response:
            events=json.load(response)
    except HTTPError as error:
        if error.code==404:
            print('Review setup not installed yet; preserving published additions.')
            return
        raise
    if not isinstance(events,list): raise ValueError('Unexpected added-event response')
    import re
    clean=[]
    for e in events:
        if not isinstance(e,dict) or not re.fullmatch(r'pub-[a-f0-9]{24}',e.get('id','')): raise ValueError('Invalid ID')
        date=dt.date.fromisoformat(e['date'])
        if date.year!=2027 or date.month!=1: raise ValueError('Outside January scope')
        if e['title'].split(' | ')[0] not in ('Feed','Carousel','Reel','Story','Newsletter'): raise ValueError('Invalid content type')
        if len(e['title'])>180 or len(e.get('description',''))>1000: raise ValueError('Invalid public content')
        record={k:e.get(k,'') for k in ('id','date','title','description')}
        record['deleted']=e.get('deleted',False)
        record['revision']=e.get('revision',1)
        if not isinstance(record['deleted'],bool) or type(record['revision']) is not int or record['revision']<1: raise ValueError('Invalid change metadata')
        if e.get('updated_at'):
            dt.datetime.fromisoformat(e['updated_at'].replace('Z','+00:00'))
            record['updated_at']=e['updated_at']
        clean.append(record)
    if len({e['id'] for e in clean})!=len(clean): raise ValueError('Duplicate IDs')
    clean.sort(key=lambda e:(e['date'],e['title'],e['id']))
    (ROOT/'additions.json').write_text(json.dumps(clean,indent=2,ensure_ascii=False)+'\n')
    print(f'Synced {len(clean)} public additions. No review data requested.')
if __name__=='__main__': main()
