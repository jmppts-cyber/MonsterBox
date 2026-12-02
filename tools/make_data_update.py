"""Build a Monster Box data update (the file players' apps download from GitHub).

usage: python3 tools/make_data_update.py BASE_DATA_DIR NEW_DATA_DIR VERSION "summary" [NOTICE_JSON]
  NOTICE_JSON (optional) = a .json file {"notice":{"title","url","date"},"changes":["Monster: what changed", ...]}
                           shown in the app's alert and Settings as the brief of what the update changes
  BASE_DATA_DIR = app/data as shipped in the latest release
  NEW_DATA_DIR  = app/data after the refresh (same 3 files: monsters.js, monster-icons.js, skill-icons.js)
  VERSION       = YYYY-MM-DD (add .2, .3 for more than one update in a day); must be newer than monsters.js 'built'
Writes app/data-updates/monster-data-VERSION.json and app/data-updates/latest.json.
"""
import json, os, sys
def load(d, fn, var):
    t = open(os.path.join(d, fn), encoding='utf8').read(); i = t.index('window.' + var + '=')
    return json.loads(t[i + len('window.' + var + '='):].rstrip().rstrip(';'))
base_dir, new_dir, ver, summary = sys.argv[1:5]
EXTRA = json.load(open(sys.argv[5], encoding='utf8')) if len(sys.argv) > 5 else {}
B = load(base_dir, 'monsters.js', 'MB_DATA'); N = load(new_dir, 'monsters.js', 'MB_DATA')
NMI = load(new_dir, 'monster-icons.js', 'MB_MICONS'); NSI = load(new_dir, 'skill-icons.js', 'MB_SICONS')
BMI = load(base_dir, 'monster-icons.js', 'MB_MICONS'); BSI = load(base_dir, 'skill-icons.js', 'MB_SICONS')
assert ver > str(B.get('built', '')), 'version must be newer than the shipped data (%s)' % B.get('built')
key = lambda m: m['n'] + '|' + m['e']
bm = {key(m): m for m in B['mons']}; nm = {key(m): m for m in N['mons']}
dup = [k for k in nm if sum(1 for m in N['mons'] if key(m) == k) > 1]
assert not dup, 'duplicate monsters in new data: %s' % dup[:10]
names = {k: v for k, v in N['names'].items() if B['names'].get(k) != v}
remove = [k for k in bm if k not in nm]
mi, si, mons = {}, {}, []
def icon_changed(m):
    b = bm.get(key(m))
    if not b: return True
    if NMI.get(str(m.get('ic'))) != BMI.get(str(b.get('ic'))): return True
    return any(NSI.get(str(s.get('i'))) != BSI.get(str(t.get('i'))) for s, t in zip(m.get('sk', []), b.get('sk', [])))
for k, m in nm.items():
    b = bm.get(k)
    if b is not None and json.dumps(b, sort_keys=True) == json.dumps(m, sort_keys=True) and not icon_changed(m): continue
    m = json.loads(json.dumps(m))
    if m.get('ic') is not None and str(m['ic']) in NMI:
        nk = 'p%s:m%s' % (ver, m['ic']); mi[nk] = NMI[str(m['ic'])]; m['ic'] = nk
    for s in m.get('sk', []):
        if s.get('i') is not None and str(s['i']) in NSI:
            nk = 'p%s:s%s' % (ver, s['i']); si[nk] = NSI[str(s['i'])]; s['i'] = nk
    mons.append(m)
P = {'format': 'monster-box-data', 'version': ver, 'summary': summary, 'names': names, 'remove': remove, 'mons': mons, 'micons': mi, 'sicons': si}
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'app', 'data-updates'); os.makedirs(out, exist_ok=True)
fn = 'monster-data-%s.json' % ver
json.dump(P, open(os.path.join(out, fn), 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
LATEST = {'format': 'monster-box-data', 'version': ver, 'file': fn, 'summary': summary}
if EXTRA.get('notice'): LATEST['notice'] = {k: str(EXTRA['notice'].get(k, '')) for k in ('title', 'url', 'date')}
if EXTRA.get('changes'): LATEST['changes'] = [str(c) for c in EXTRA['changes']]
json.dump(LATEST, open(os.path.join(out, 'latest.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('update %s: %d monsters added/changed, %d removed, %d game IDs, %d+%d pictures' % (ver, len(mons), len(remove), len(names), len(mi), len(si)))
