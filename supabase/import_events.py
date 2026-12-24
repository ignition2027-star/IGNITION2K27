"""Build public event data offline. Usage: python supabase/import_events.py EVENTS.xlsx"""
import json, re, sys
from datetime import datetime
from pathlib import Path
from openpyxl import load_workbook

root = Path(__file__).resolve().parent.parent
sheet = load_workbook(sys.argv[1], data_only=True).active
clubs, events = [], []
art = iter(['game-grid','skill-forge','innovation-arena','idea-pitch','brain-battle','robo-rush','machining'])
clean = lambda s: ' '.join(str(s or '').split())
slug = lambda s: re.sub('[^a-z0-9]+','-',s.lower()).strip('-')
for row in sheet.iter_rows(min_row=2,max_col=9,values_only=True):
    club, _, name, date, kind, fee, _, prize, mode = row
    if not name: continue
    if club:
        club_name = clean(club)
        cat = dict(id='club-'+slug(club_name),name=club_name,image='/generated/'+next(art)+'.webp',description='')
        clubs.append(cat)
    name = clean(name).rstrip(' (')
    day = date.strftime('%d %b %Y') if isinstance(date,datetime) else {'5/01/26 - 6/01/26':'05–06 Jan 2026','PRE':'Pre-event'}.get(clean(date),'TBA')
    price = {'FREE':0,'TEAM - 100':100,'DUO - 60':60,'40 PER PERSON':40,'FREE, EXTERNAL-100.':0,'200 OTHER BRANCHES + COMBO 50':0}
    amount = fee if isinstance(fee,int) else price[clean(fee)]
    label = {'FREE, EXTERNAL-100.':'Free · External ₹100','TEAM - 100':'₹100 per team','DUO - 60':'₹60 per duo','40 PER PERSON':'₹40 per person','200 OTHER BRANCHES + COMBO 50':'₹200 OTHER BRANCHES + COMBO ₹50'}.get(clean(fee),'Free' if not amount else f'₹{amount}')
    events.append(dict(id=slug(name),category=cat['id'],name=name,day=day,fee=amount,feeLabel=label,
        mode=clean(mode),prize=clean(prize) or 'TBA',description=' · '.join([clean(kind),clean(mode),club_name]),
        image=cat['image'],size=2 if fee=='DUO - 60' else 0 if fee=='TEAM - 100' else 1,
        time='',venue='',limit=0,deadline='',rules='TBA'))
assert len(set(e['id'] for e in events))==len(events)==27 and len(clubs)==7
for c in clubs:
    c['description']=' · '.join(e['name'] for e in events if e['category']==c['id'])
data=json.dumps(dict(categories=clubs,events=events),ensure_ascii=False,indent=2)
(root/'src/data/catalog.json').write_text(data+'\n',encoding='utf8')
sql = "update public.ignite_catalog set data=data || '"+data.replace("'","''")+"'::jsonb where id=1;\n"
(root/'supabase/migrations/20261224000300_events.sql').write_text(sql,encoding='utf8')
