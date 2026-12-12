import json
import re,os,shutil
# Build: python3 src/build.py  (run from the repo root or anywhere)
HERE=os.path.dirname(os.path.abspath(__file__))+'/'
OUT=os.path.join(HERE,'..','app')+'/'
s=open(HERE+'template3.html').read()
rv=open(HERE+'runes-view.js').read()
def rep(src,a,b,cnt=1):
    assert src.count(a)==cnt,(a[:90],src.count(a))
    return src.replace(a,b)

# ---------- head / header ----------
s=rep(s,"<title>Monster Box</title>","<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>Monster Box</title>")
s=rep(s,'<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap">','<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&family=Barlow:wght@400;500;600&display=swap"></head><body>\n<div id="boot"><div class="welcome"><h1>Monster Box</h1><p class="note">Loading…</p></div></div>\n<div id="app" hidden>')
s=rep(s,"""<header>
  <h1>Monster Box</h1>
  <p>Your monsters with ratings, builds and usage from three sites, plus your teams and the re-rune plan. Tap a monster, then Runes, to see its new build.</p>
</header>""","""<header>
  <h1>Monster Box</h1>
  <p id="acctLine"></p>
  <span class="hdrbtns"><button class="btn" id="hdrCred">Credits</button><button class="btn bell" id="hdrHelp" aria-label="Take the tour" title="Take the tour"><b style="font-size:1.05rem">?</b></button><button class="btn bell" id="hdrBell" aria-label="Alerts" title="Alerts"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg><i id="bellDot" hidden></i></button><button class="btn" id="hdrLoad">Load new export</button></span>
</header>""")
# footer
s=re.sub(r'<footer>.*?</footer>','',s,flags=re.S)
# close app div before the data scripts
s=rep(s,'<script id="data" type="application/json">__DATA__</script>','</div><!-- /app -->\n<script src="data/monsters.js"></script>\n<script src="data/monster-icons.js"></script>\n<script src="data/skill-icons.js"></script>\n<script src="data/rune-icons.js"></script>\n<script>/*__MATCH__*/\n/*__RSNAP__*/\n/*__BOOT__*/</script>')
for tag in ['plan','ricons','teams','runedata','skills']:
    s=re.sub(r'<script id="%s" type="application/json">__[A-Z]+__</script>\n?'%tag,'',s)
# main script becomes the deferred app source
i=s.index('<script>\nconst M=JSON.parse')
s=s[:i]+'<script type="text/plain" id="appsrc">\n'+s[i+len('<script>\n'):]
s=rep(s,"const M=JSON.parse(document.getElementById('data').textContent);","const M=__BOOT.M;")
s=rep(s,"const PLAN=JSON.parse(document.getElementById('plan').textContent);const RI=JSON.parse(document.getElementById('ricons').textContent);const TD=JSON.parse(document.getElementById('teams').textContent);",
      "let PLAN=[];const RI=window.MB_RICONS||{};const TD=[];")
s=rep(s,"const PBY={};PLAN.forEach(p=>PBY[p.n+'|'+p.el]=p);","const PBY={};")
# skills from monster records
s=rep(s,"const SK=JSON.parse(document.getElementById('skills').textContent);","")
s=re.sub(r"function skillsHTML\(m\)\{const k=SK\.map\[.*?\n","function skillsHTML(m){const k=m.sk;\n",s,count=1)
s=rep(s,'<img src="${SK.icons[s.i]||\'\'}" alt="" width="44" height="44">','<img src="${s.i!=null&&SICONS[s.i]?SICONS[s.i]:\'\'}" alt="" width="44" height="44">')
# PBY keyed by monster key
s=s.replace("PBY[m.n+'|'+m.e]","PBY[m.key]")
# findM by key
s=rep(s,"function findM(n){const p=PLAN.find(x=>x.n===n);return p?M.find(m=>m.n===n&&m.e===p.el):M.find(m=>m.n===n)}","function findM(k){return M.find(m=>m.key===k)||M.find(m=>m.n===k)}")
s=rep(s,"const ALLT=TD.flatMap(","let ALLT=TD.flatMap(")
# team display names
s=rep(s,'<div class="xh" data-close="1"><img src="${m.img}" alt=""><div><h3>${esc(n)}</h3>','<div class="xh" data-close="1"><img src="${m.img}" alt=""><div><h3>${esc(m.n)}</h3>')
s=rep(s,'<div class="mn">${esc(n)}</div>','<div class="mn">${esc(m.n)}</div>')
s=rep(s,'<span class="name">${esc(n)}</span><span class="sub"><b>${m.e}</b> ${esc(m.f)}</span><span class="own">${esc(role(t,n)||\'\')}','<span class="name">${esc(m.n)}</span><span class="sub"><b>${m.e}</b> ${esc(m.f)}</span><span class="own">${esc(role(t,n)||\'\')}')
s=rep(s,"<h4 style=\"margin-top:6px\">Re-rune plan</h4>${planBox(m,p)}","<h4 style=\"margin-top:6px\">${p&&p.team!=='Current runes'?'Roadmap':'Current runes'}</h4>${planBox(m,p||curPlan(m))}")
s=rep(s,"const el2=0;","") if "const el2=0;" in s else s
s=rep(s,"<div class=\"ms\">${p?esc(p.build.replace(/\\(.*?\\) \\[override (.*)\\]/,'$1')):'No rune plan'}</div>","<div class=\"ms\">${p?esc(p.team)+' · '+esc(p.build):(m.cur?esc(m.cur.set||'Broken sets')+' (current)':'No runes')}</div>")
s=rep(s,"const k=s?[['HP',s.hp.toLocaleString()]","const s2=s||(m.cur?m.cur:null);const k=s2?[['HP',s2.hp.toLocaleString()],['DEF',s2.def],['ATK',s2.atk],['SPD',s2.spd],['CR',s2.cr+'%'],['CD',s2.cd+'%'],['RES',s2.res+'%'],['ACC',s2.acc+'%']]:[];const _k0=s?[['HP',s.hp.toLocaleString()]")
s=rep(s,"${s?`<div class=\"mk\">${k.map(","${s2?`<div class=\"mk\">${k.map(")
# expanded card ring popover needs a plan object even without roadmap
s=rep(s,"const m=findM(el.dataset.n);const p=m&&PBY[m.key];const pop=","const m=findM(el.dataset.n);const p=m&&(PBY[m.key]||curPlan(m));const pop=")
# team detail header: rename pencil + edit + new
s=rep(s,"""   <div class="note">★ = also a World Guild Battle team</div></div>
   <div class="tdet"><h3>${esc(t0.name)}</h3>""","""   <div class="tbg"><h5></h5><div class="tbl"><button class="btn sm" id="tNew">+ New team</button></div></div></div>
   ${t0?`<div class="tdet"><div class="tdh"><h3 id="tName">${esc(t0.name)}</h3><button class="ico" id="tRen" title="Rename" aria-label="Rename team">✎</button><button class="btn sm" id="tEdit">Edit team</button></div>`:'<div class="tdet"><p class="note">No teams yet. Press + New team.</p>'}""")
s=rep(s,"""   <div class="mrow" style="--k:${(()=>{const n=t0.rows.flatMap(r=>r.mons).length;return n>4?Math.ceil(n/2):n})()}">${t0.rows.flatMap(r=>r.mons).map(n=>miniCard(t0,n)).join('')}</div></div>`;""","""   ${t0?`<div class="mrow" style="--k:${(()=>{const n=t0.rows.flatMap(r=>r.mons).length;return Math.max(1,n>4?Math.ceil(n/2):n)})()}">${t0.rows.flatMap(r=>r.mons).map(n=>miniCard(t0,n)).join('')}${texp&&t0.rows.flatMap(r=>r.mons).includes(texp)?(BIGN=texp,miniCard(t0,texp)):''}</div>`:''}</div>`;BIGN=null;
  const tn=$('tNew');if(tn)tn.onclick=()=>teamEditor(null);const te=$('tEdit');if(te)te.onclick=()=>teamEditor(t0.id);
  const tr=$('tRen');if(tr)tr.onclick=()=>{const h=$('tName');h.innerHTML=`<input class="dq" id="tRenI" value="${esc(t0.name)}" style="font:inherit;min-width:0;width:260px">`;const i=$('tRenI');i.focus();i.select();const done=ok=>{if(ok)renameTeam(t0.id,i.value);else renderTeams()};i.onkeydown=e=>{if(e.key==='Enter')done(true);if(e.key==='Escape')done(false)};i.onblur=()=>done(true)};""")
s=rep(s,"  const t=ALLT[tsel]||ALLT[0];\n  $('teamMons').innerHTML=t.rows","  const t=ALLT[tsel]||ALLT[0];if(!t){$('teamMons').innerHTML='';return}\n  $('teamMons').innerHTML=t.rows")
s=rep(s,"  let idx=0;const t0=ALLT[tsel]||ALLT[0];","  let idx=0;if(tsel>=ALLT.length)tsel=0;const t0=ALLT[tsel]||ALLT[0];")
# Monsters panel runes tab: show current runes when there's no roadmap
s=rep(s,"  if(!p)return '<p class=\"note\" style=\"margin-top:12px\">Not on the re-rune list. Only the monsters on your teams get a rune plan.</p>';",
      "  if(!p)return m.cur?runesHTML_cur(m):'<p class=\"note\" style=\"margin-top:12px\">This monster has no runes and no roadmap. Use Runes → Optimizer to plan some.</p>';")
# init: teams + plan before first render; drop old roadmap loader
s=rep(s,"buildFilters();render();setView(view);loadHist().then(()=>{if(view==='runes')renderRunes();rmLoad()});",
      "teamsToTD(__BOOT.teams).forEach(g=>TD.push(g));ALLT=TD.flatMap(g=>g.teams.map(t=>Object.assign({group:g.group},t)));refreshPlan();initHeader();\nbuildFilters();render();setView(view);logInit().then(()=>{if(view==='log')renderLog()});$('hdrHelp').onclick=()=>tourStart();$('hdrCred').onclick=()=>{if(view==='credits')setView(prevView||'box');else{prevView=view;setView('credits')}};tourMaybe();")
s=rep(s,"/*__RUNESJS__*/\n/*__BUILDERJS__*/","/*__RUNESJS__*/\n/*__OPTJS__*/\n/*__TEAMSJS__*/\n/*__EXTRA__*/")
s=s.replace("const TEAMS=[...new Set(M.flatMap(m=>m.t))];","let TEAMS=[];")
s=rep(s,"  ${dd('teams',TEAMS.map(t=>[t,t]))}`;","  ${dd('teams',(TEAMS=[...new Set(M.flatMap(m=>m.t))]).map(t=>[t,t]))}`;")
s=s.replace("flags',[['new','New since return']","flags',[['new','New in the last 30 days']")
s=s.replace("['rta','Played in RTA S36']","['rta','Played in RTA']")

s=s.replace('<div class="from">Take from: <b>${esc(r.from)}</b></div>','${r.from?`<div class="from">Take from: <b>${esc(r.from)}</b></div>`:\'\'}')
s=s.replace('*{box-sizing:border-box}','*{box-sizing:border-box}\n[hidden]{display:none!important}',1)
# ---------- runes view ----------
rv=rep(rv,"const RD=JSON.parse(document.getElementById('runedata').textContent);","const RD={maps:{sets:D.rmaps.sets,stat:D.rmaps.stat,mainMax:D.rmaps.mainMax,subMax:D.rmaps.subMax,grind:D.rmaps.grind,gem:D.rmaps.gem,names:D.names},snaps:__BOOT.hist,plan:{},cand:{},prom:[]};")
a=rv.index('// ---- storage (IndexedDB) ----');b=rv.index('// ---- roadmap analysis ----')
rv=rv[:a]+r"""// ---- export history (from boot) ----
let HIST=__BOOT.hist.slice();let rtab='roadmap';let rsel=null;let rfilter='all';let rmsg='';
try{rtab=localStorage.getItem('box-rtab')||'roadmap';rfilter=localStorage.getItem('box-rfilter')||'all'}catch(e){}
let ALLSNAPS=__BOOT.allSnaps;let ACTIVE=__BOOT.active;const isHome=()=>false;
function accounts(){const m=new Map();ALLSNAPS.forEach(s=>{const o=m.get(s.wiz);if(!o||s.ts>o.ts)m.set(s.wiz,s)});return [...m.values()]}
function askLoad(msg){return new Promise(res=>{const ov=document.createElement('div');ov.className='teov';ov.innerHTML=`<div class="tebox" role="dialog" aria-label="Check export" style="width:min(520px,100%)"><div class="tehead"><h3>Check this export</h3></div><p>${msg}</p><div class="wznav"><button class="btn" id="alNo">Cancel</button><button class="btn primary" id="alYes">Load anyway</button></div></div>`;document.body.appendChild(ov);const end=v=>{ov.remove();res(v)};ov.querySelector('#alNo').onclick=()=>end(false);ov.querySelector('#alYes').onclick=()=>end(true);ov.querySelector('#alYes').focus()})}
function loadCheck(s){const c=cur_();if(!c)return true;if(s.wiz!==c.wiz)return askLoad(`This export is for a different account${s.wname?' (<b>'+esc(s.wname)+'</b>)':''}, not <b>${esc(c.wname||'the one loaded')}</b>. Loading it switches the box to that account. Your current account's data stays saved.`);
  if(s.ts<c.ts)return askLoad(`This export is from <b>${fmtTs(s.ts)}</b>, which is older than the one you have loaded (<b>${fmtTs(c.ts)}</b>). It won't replace your current export. It gets saved as an earlier record, which can change the baseline your rune progress is compared against. Make sure you picked the newest file.`);return true}
async function ingest(text,label){rmsg='Loading…';try{renderRunes()}catch(e){}const r=await ingestExport(text,label,loadCheck);if(r==='cancel'){rmsg='';try{renderRunes()}catch(e){}return}if(r){rmsg=r;try{renderRunes()}catch(e){}alertMsg(r);return}location.reload()}
async function pickFolder(){if(!window.showDirectoryPicker){alertMsg('This browser cannot open folders. Use "Load a file" instead (Chrome and Edge can open folders).');return}
  try{const h=await window.showDirectoryPicker({id:'swex',mode:'read'});await BIDB.set('dir',h);await loadLatest(h)}catch(e){if(e.name!=='AbortError')alertMsg('Could not open that folder here. Use "Load a file" instead.')}}
async function loadLatest(h){h=h||await BIDB.get('dir');if(!h)return pickFolder();
  try{if((await h.queryPermission({mode:'read'}))!=='granted'&&(await h.requestPermission({mode:'read'}))!=='granted'){alertMsg('Folder access was not allowed.');return}
    const best=await newestJson(h);if(!best){alertMsg('No export (.json) found in that folder.');return}await ingest(await best.text(),best.name)}catch(e){alertMsg('Could not read the folder ('+e.message+'). Try "Choose folder" again or "Load a file".')}}
function loadFile(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(f)await ingest(await f.text(),f.name)};i.click()}
function alertMsg(t){let d=$('toast');if(!d){d=document.createElement('div');d.id='toast';d.className='toast';document.body.appendChild(d)}d.textContent=t;d.hidden=false;clearTimeout(d._t);d._t=setTimeout(()=>d.hidden=true,6000)}
"""+rv[b:]
rv=rep(rv,"  const ac=$('acct');if(ac)ac.onchange=async()=>{ACTIVE=+ac.value;try{await IDB.set('active',ACTIVE)}catch(e){}pickHist();rmsg='';renderRunes()};","  const ac=$('acct');if(ac)ac.onchange=async()=>{try{await BIDB.set('active',+ac.value)}catch(e){}location.reload()};")
rv=rep(rv,'<p class="note" style="margin:6px 0 0">Each new export becomes the current record and the one before it becomes the baseline. Exports you load here are remembered in this browser.</p>','<p class="note" style="margin:6px 0 0">Each new export becomes the current record and the one before it becomes the baseline. Everything is remembered in this browser.</p>')
rv=rep(rv,'<button role="tab" data-r="builder" aria-selected="${rtab===\'builder\'}">Builder</button>','<button role="tab" data-r="builder" aria-selected="${rtab===\'builder\'}">Optimizer</button>')
rv=rep(rv,'<button role="tab" data-r="roadmap" aria-selected="${rtab===\'roadmap\'}">Roadmap</button><button role="tab" data-r="builder" aria-selected="${rtab===\'builder\'}">Optimizer</button><button role="tab" data-r="db" aria-selected="${rtab===\'db\'}">Database</button><button role="tab" data-r="overview" aria-selected="${rtab===\'overview\'}">Overview</button>','<button role="tab" data-r="overview" aria-selected="${rtab===\'overview\'}">Overview</button><button role="tab" data-r="db" aria-selected="${rtab===\'db\'}">Database</button><button role="tab" data-r="builder" aria-selected="${rtab===\'builder\'}">Optimizer</button><button role="tab" data-r="roadmap" aria-selected="${rtab===\'roadmap\'}">Roadmap</button>')
rv=rep(rv,"rmBind();const nb=$('rmNew');if(nb)nb.onclick=()=>{rtab='builder';WZ={step:1,uid:null,mode:null,sets:[0,0],targets:{},mains:{2:0,4:0,6:0},prio:[],pick:{},q:'',swap:null};renderRunes()};","rmBind();const nb=$('rmNew');if(nb)nb.onclick=()=>{rtab='builder';OZ=ozNew();renderRunes()};")
rv=rep(rv,"function renderRunes(){","function renderRunes(){navSync();")
import re as _re
_n=len(_re.findall(r'<div class="ptabs" role="tablist" style="max-width:620px">',rv));assert _n==1,_n
OVDB='<button role="tab" data-r="overview" aria-selected="${rtab===\'overview\'}">Overview</button><button role="tab" data-r="db" aria-selected="${rtab===\'db\'}">Database</button>'
PNAV='<div class="ptabs pnav" role="tablist" style="max-width:420px"><button role="tab" data-r="builder" aria-selected="${rtab===\'builder\'}">Optimizer</button><button role="tab" data-r="roadmap" aria-selected="${rtab===\'roadmap\'}">Roadmap</button></div>'
rv=_re.sub(r'<div class="ptabs" role="tablist" style="max-width:620px">.*?</div>',lambda mm:"${rtab==='builder'||rtab==='roadmap'?'':`<div class=\"ptabs\" role=\"tablist\" style=\"max-width:420px;margin-top:8px\">"+OVDB+"</div>`}",rv,count=1,flags=_re.S)
rv=rep(rv,'id="rlFile">Load a file</button></div></div>','id="rlFile">Load a file</button></div></div>${rtab===\'roadmap\'?`<div class="rbtns rmbtns"><button class="btn" id="rmPrompt">Get the Claude prompt</button><button class="btn" id="rmImp">Import roadmap</button><button class="btn primary" id="rmNew">New roadmap</button></div>`:\'\'}')
rv=rep(rv,"const types=kind==='gem'?(anc?[6,4]:[2,4]):(anc?[5,3]:[1,3]);","const types=kind==='gem'?(anc?[5,3]:[1,3]):(anc?[6,4]:[2,4]);")
rv=rep(rv,"['','Grindstone','Enchanted Gem','Immemorial Grindstone','Immemorial Gem','Ancient Grindstone','Ancient Gem']","['','Conversion stone','Amplify stone','Immemorial conversion stone','Immemorial amplify stone','Ancient conversion stone','Ancient amplify stone']")
rv=rv.replace("Swap it with an Enchanted Gem","Swap it with a Conversion stone").replace("(no matching gem on hand)","(no matching Conversion stone on hand)").replace(" only a Conversion Stone can change it"," only that substat can be converted again").replace(", or use a Conversion Stone if you have one for a better stat.",".").replace("(no matching grindstone on hand)","(no matching Amplify stone on hand)").replace("`Grind ${RST[x.t]}: up to","`Amplify ${RST[x.t]}: up to")
rv=rep(rv,"function dbHTML(){","function dbHTML(){if(DBMODE==='arts')return dbModeBar()+artsDB();if(DBMODE!=='runes')return dbModeBar()+stonesDB(DBMODE);return dbModeBar()+dbHTML0()}\nfunction dbHTML0(){")
rv=rep(rv,'<div class="note">+${b[6]} → <b style="color:var(--fg)">+${r[6]}</b> · ${it.rolls} roll${it.rolls===1?\'\':\'s\'} · on ${esc(r[10])}</div>','<div class="note">Previous: +${b[6]} · Current: <b style="color:var(--fg)">+${r[6]}</b> · ${it.rolls} substat upgrade${it.rolls===1?\'\':\'s\'} · ${/inventory|storage/i.test(r[10])?esc(r[10]):\'Worn by \'+esc(r[10])}${runeGoesTo(r[0],r[11])}</div>')
rv=rep(rv,"""<header><img src="${RI[RSETS[r[1]]]||''}" alt=""><div><h3>${esc(RSETS[r[1]])} ${r[2]} <span class="note">${runeQ(r[4])}${r[3]>10?' · Ancient':''} · ${sv(r[7][0],r[7][1])}</span></h3>
   <div class="note">Previous: +${b[6]} · Current: <b style="color:var(--fg)">+${r[6]}</b> · ${it.rolls} substat upgrade${it.rolls===1?'':'s'} · ${/inventory|storage/i.test(r[10])?esc(r[10]):'Worn by '+esc(r[10])}${runeGoesTo(r[0],r[11])}</div></div><span class="rstat">${st[0]}</span></header>""",
"""<header><img src="${RI[RSETS[r[1]]]||''}" alt=""><h3>${esc(RSETS[r[1]])} ${r[2]} <span class="note">${runeQ(r[4])}${r[3]>10?' · Ancient':''} · ${sv(r[7][0],r[7][1])}</span></h3><span class="note rmpc">Previous: +${b[6]} · Current: <b style="color:var(--fg)">+${r[6]}</b></span></header>
   <div class="note rmup">${it.rolls} substat upgrade${it.rolls===1?'':'s'}</div>
   <div class="rmcols rmwho"><div class="note">${/inventory|storage/i.test(r[10])?esc(r[10]):'Worn by <span data-mon="'+r[11]+'">'+esc(String(r[10]).replace(/\\s*\\(\\d★\\)$/,''))+'</span>'}</div><div class="note">${runeGoesTo(r[0],r[11]).replace(/^ · /,'')}</div></div>
   <div class="rmstrow"><span class="rstat">${st[0]}</span></div>""")
rv=rep(rv,"const items=A?A.items.filter(it=>rfilter==='all'||it.tags.length):[];","const RMIDS=new Set();RMS.forEach(rm=>rm.members.forEach(mb=>Object.values(mb.runes||{}).forEach(id=>RMIDS.add(id))));const items=A?A.items.filter(it=>rfilter!=='road'||RMIDS.has(it.r[0])):[];")
rv=rep(rv,'<button data-f="watch" aria-pressed="${rfilter===\'watch\'}">Watch list only</button>','<button data-f="road" aria-pressed="${rfilter===\'road\'}">Roadmap runes only</button>')
rv=rep(rv,"rfilter=localStorage.getItem('box-rfilter')||'all'","rfilter=localStorage.getItem('box-rfilter')||'all';if(rfilter==='watch')rfilter='all'")
rv=rep(rv,'<button data-f="road" aria-pressed="${rfilter===\'road\'}">Roadmap runes only</button>','<button data-f="road" aria-pressed="${rfilter===\'road\'}">Roadmap runes only</button><button data-f="new" aria-pressed="${rfilter===\'new\'}">New runes</button>')
rv=rep(rv,"<div class=\"rmgrid\">${items.map(rcard).join('')||'<p class=\"note\">Nothing here for this filter.</p>'}</div>","<div class=\"rmgrid\">${rfilter==='new'?newRunesHTML():items.map(rcard).join('')||'<p class=\"note\">Nothing here for this filter.</p>'}</div>")
rv=rep(rv,'<span class="rhex"><img src="${RI[RSETS[r[1]]]||\'\'}" alt=""><i>${r[2]}</i></span>','<span class="rhex" style="--rot:${(r[2]-1)*60}deg"><img src="${RI[RSETS[r[1]]]||\'\'}" alt=""><i>${r[2]}</i></span>')
# drop runes-view's own roadmap list helpers (the optimizer defines them)
a=rv.index('function myRoadmaps(){');rv=rv[:a]
rv=rv.replace("<p class=\"note\">Watching: ${Object.keys(RD.plan).length} plan runes, ${Object.keys(RD.cand).length} candidates and ${RD.prom.length} promising runes, plus any other rune you level.</p>","")

extra=r"""
function curPlan(m){const u=unitById(m.uid);if(!u)return null;const R=cur_().runes.filter(r=>r[11]===m.uid).sort((a,b)=>a[2]-b[2]);const runes=[1,2,3,4,5,6].map(s=>R.find(r=>r[2]===s)||null);const b=baseOf(u);const ca=[1,2].map(s=>artsOn(m.uid).find(a=>a[1]===s)||null);const t=totals(b,runes.filter(Boolean).concat(ca.filter(Boolean).map(a=>({art:1,k:ART_MK[a[7][0]],v:a[7][1]}))),false);
  return {arts:ca,uid:m.uid,n:m.n,el:u[13],team:'Current runes',build:(m.cur&&m.cur.set)||'',targets:{},miss:{},setOk:true,base:b,stats:t,runes:runes.map(r=>r?Object.assign(runeDetail(r),{main:[ETN[r[7][0]],r[7][1]],from:''}):null)}}
function runesHTML_cur(m){const p=curPlan(m);PBY[m.key]=p;const h=runesHTML(m);delete PBY[m.key];return '<p class="note" style="margin:10px 0 0">No roadmap for this monster yet, so these are its current runes. Use Runes → Optimizer to plan new ones.</p>'+h}
function initHeader(){const s=cur_();const accts=accounts();$('acctLine').innerHTML=`<b>${esc(s.wname||'Your account')}</b> · export from ${fmtTs(s.ts)} · ${M.length} monsters, ${s.runes.length.toLocaleString()} runes${accts.length>1?` · <select id="hdrAcct">${accts.map(a=>`<option value="${a.wiz}"${a.wiz===ACTIVE?' selected':''}>${esc(a.wname||('Account '+a.wiz))}</option>`).join('')}</select>`:''}`;
  $('hdrLoad').onclick=()=>{BIDB.get('dir').then(h=>h?loadLatest(h):loadFile())};const ha=$('hdrAcct');if(ha)ha.onchange=async()=>{await BIDB.set('active',+ha.value);location.reload()};
  const dd=$('dataDate');if(dd)dd.textContent='Monster data collected '+(D.built||'')+'.'}
"""
css=""".welcome{max-width:640px;margin:10vh auto;padding:24px;background:var(--panel);border:1px solid var(--line);border-radius:16px;text-align:center}
.welcome h1{font:700 2.4rem var(--display);margin:0 0 8px}.welcome code{background:var(--sunk);padding:1px 6px;border-radius:5px}
.drop{border:2px dashed var(--line);border-radius:14px;padding:22px;margin:16px 0}.drop.on{border-color:var(--water);background:var(--sunk)}.bootmsg{color:var(--low);font-weight:600}
.hdrbtns{margin-left:auto;display:flex;gap:8px;align-items:stretch}.bell{position:relative;width:44px;padding:0;align-self:stretch;display:inline-flex;align-items:center;justify-content:center}.bell svg{display:block}#bellDot{position:absolute;top:5px;right:6px;width:9px;height:9px;border-radius:50%;background:#e5484d;box-shadow:0 0 0 2px var(--panel)}.bell[aria-pressed=true]{border-color:var(--water);color:var(--water)}
#logView{max-width:900px}.lghead{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.lghead .rbtns{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap}
.lglist{display:flex;flex-direction:column;gap:6px;margin-top:10px}.lgi{border:1px solid var(--line);border-radius:10px;background:var(--bg)}.lgi.read .lgrow{opacity:.5}.lgi.read .lgrow:hover{opacity:.8}
.lgrow{display:flex;align-items:center;gap:8px;padding:6px 8px}.lgck{width:18px;height:18px;flex:none;accent-color:var(--water)}
.lgt{flex:1;min-width:0;text-align:left;background:none;border:0;color:inherit;font:inherit;cursor:pointer;padding:2px 0}.lgt b{display:block}.lgt .note{font-size:.8rem}
.lgstar{align-self:flex-start;background:none;border:0;font-size:1.25rem;line-height:1;color:var(--muted);cursor:pointer;padding:2px 4px}.lgstar[aria-pressed=true]{color:#f5b301}
.lgarr{background:none;border:1px solid var(--line);border-radius:7px;width:30px;height:30px;color:var(--muted);cursor:pointer;transition:transform .15s}.lgi.open .lgarr{transform:rotate(180deg)}
.lgb{border-top:1px solid var(--line);padding:10px}.lgcmp{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lgrune{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px}.lgrune img{width:26px;height:26px}.lgrune .note{flex-basis:100%}
.lgdiff{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.lgdiff span{font-size:.8rem;font-weight:600;padding:2px 7px;border-radius:6px;background:var(--sunk)}.lgdiff .ok{color:var(--good)}.lgdiff .bad{color:var(--low)}
.lgact{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.lgact .note{margin-right:auto}.lgmon{display:flex;align-items:center;gap:10px}.lgmon>div{flex:1}.lgmon img,.lgmon .noimg{width:44px;height:44px;border-radius:8px}
.lgsug{margin:4px 0 8px 34px;border:1px solid var(--water);border-radius:10px;padding:8px 10px;background:var(--sunk)}.lgsug>b{display:block;margin-bottom:4px}
.flash{animation:flash 2s}@keyframes flash{0%,60%{box-shadow:0 0 0 3px var(--water)}100%{box-shadow:none}}
@media(max-width:600px){.lgcmp{grid-template-columns:1fr}.lgsug{margin-left:0}}#acctLine select{font:inherit;padding:2px 6px}
.toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:var(--fg);color:var(--bg);padding:10px 16px;border-radius:10px;z-index:60;max-width:90vw;font-weight:600}
.tdh{display:flex;align-items:center;gap:8px}.tdh .btn{margin-left:auto}.ico{background:none;border:1px solid var(--line);border-radius:7px;color:var(--muted);width:30px;height:30px;font-size:1rem}.ico:hover{color:var(--fg);border-color:var(--water)}
.teov{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:50;display:flex;align-items:flex-start;justify-content:center;padding:4vh 12px;overflow:auto}
.tebox{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:16px;width:min(860px,100%)}.tehead{display:flex;align-items:center;justify-content:space-between}.tehead h3{margin:0;font:700 1.4rem var(--display)}
.tebox h4{margin:14px 0 6px}.tebox input:not([type]),.tebox input[type=search],.tebox select{font:500 .9rem var(--body);padding:6px 8px;border-radius:7px;border:1px solid var(--line);background:var(--bg);color:var(--fg)}
.teus{display:flex;flex-direction:column;gap:6px}.teu{display:flex;align-items:center;gap:8px;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:6px 8px}.teu img,.teu .noimg{width:38px;height:38px;border-radius:7px}.teu>span{flex:1;min-width:0}.teu b{display:block}.tel{font-size:.8rem;display:flex;gap:4px;align-items:center}
.tepick{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px;margin-top:8px;max-height:320px;overflow:auto}
.wzmon.on{border-color:var(--water);box-shadow:0 0 0 1px var(--water)}.wzmon{position:relative}.wzmon .ord{position:absolute;top:-6px;left:-6px;width:20px;height:20px;border-radius:50%;background:var(--water);color:#fff;font-size:.72rem;display:flex;align-items:center;justify-content:center}
.wzteam{align-items:flex-start}.tmini{display:flex;flex-wrap:wrap;gap:2px;margin-top:4px}.tmini img{width:22px!important;height:22px!important;border-radius:4px}
.wzrec{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px}
.ozpick{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin-bottom:6px;background:var(--bg)}.ozpick>div{flex:1;min-width:0}.ozpick b{display:block}.ozpick .ord{position:static;flex:none;width:22px;height:22px;border-radius:50%;background:var(--water);color:#fff;font-size:.75rem;display:inline-flex;align-items:center;justify-content:center}
.tepick.full .wzmon{opacity:.4;cursor:not-allowed}.tewarn{color:var(--low);font-weight:600;margin:6px 0}.teconf{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;padding:10px 12px;border:1px solid var(--mid);border-radius:10px;background:var(--sunk)}.teconf span{margin-left:auto;display:flex;gap:8px}
.mrow{position:relative}.mc.mcov{position:absolute;left:0;right:0;top:0;z-index:6;box-shadow:0 0 0 1px var(--accent),0 10px 30px rgba(0,0,0,.25)}
:root{--navh:62px}.navband{position:sticky;top:0;z-index:30;background:var(--bg);border-bottom:1px solid var(--line);margin:0 calc(-1*max(16px,env(safe-area-inset-left,0px)));padding:10px max(16px,env(safe-area-inset-left,0px));box-shadow:0 6px 12px -10px rgba(0,0,0,.25)}.navband .views{margin-top:0}
.layout{margin-top:14px}
@media(max-width:600px){.navband .views{display:flex;width:100%;overflow-x:auto}.navband .views button{flex:1 0 auto;padding:8px 9px;font-size:.8rem}}
@media (min-width:901px){html,body{height:100%;overflow:hidden}#app,.wrap{height:100%}.wrap{display:flex;flex-direction:column;box-sizing:border-box}.wrap>header,.wrap>.navband,.wrap>footer{flex:none}.wrap>footer{padding-top:6px;padding-bottom:8px}
.layout{flex:1;min-height:0}.layout>.left{position:relative!important;top:auto!important;max-height:none!important;height:100%;overflow-y:auto;overscroll-behavior:contain}.layout>.listcol{height:100%;overflow-y:auto;overscroll-behavior:contain;padding-right:4px}#logView:not([hidden]),#creditsView:not([hidden]){flex:1;min-height:0;overflow-y:auto}#boxControls{position:sticky;top:0;z-index:8;background:var(--bg);padding-bottom:10px;box-shadow:0 8px 10px -10px rgba(0,0,0,.2)}}
.pmsteps{margin:8px 0 12px;padding-left:20px;line-height:1.5}.pmtext{width:100%;height:280px;font:400 .8rem/1.45 ui-monospace,Consolas,monospace;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:10px;resize:vertical}.pmwarn{margin:6px 0;padding-left:20px;color:var(--muted)}.rmhead .rbtns{display:flex;gap:6px;flex-wrap:wrap}
.rmsec{border:1px solid var(--line);border-radius:10px;margin-top:8px;background:var(--bg)}.rmsech{display:flex;align-items:center;gap:10px;width:100%;background:none;border:0;color:inherit;font:inherit;text-align:left;padding:8px 10px;cursor:pointer}.rmsect{flex:1;min-width:0}.rmsect b{display:block;font:700 1.05rem var(--display)}.rmsech .tmini img,.rmsech .tmini .noimg{width:26px!important;height:26px!important;border-radius:5px}.rmsech .lgarr{display:inline-flex;align-items:center;justify-content:center;flex:none}.rmsec.open .lgarr{transform:rotate(180deg)}.rmsecb{padding:0 10px 10px}.rmsecb .mbb:first-child{border-top:0;margin-top:0}
@media(max-width:600px){.rmsech .tmini{display:none}}
#tourOv{position:fixed;inset:0;z-index:1000;pointer-events:none}#tourOv .tblk{position:fixed;background:rgba(10,16,28,.62);pointer-events:auto}#tourOv .tring{position:fixed;border:2px solid var(--water);border-radius:10px;box-shadow:0 0 0 4px rgba(59,130,246,.35);pointer-events:none;animation:tpulse 1.6s infinite}@keyframes tpulse{50%{box-shadow:0 0 0 9px rgba(59,130,246,.12)}}
#tourOv .tpop{position:fixed;pointer-events:auto;background:var(--panel);color:var(--fg);border:1px solid var(--line);border-radius:12px;padding:14px 16px;box-shadow:0 14px 40px rgba(0,0,0,.35);max-width:calc(100vw - 32px);width:340px}#tourOv .tpop h3{margin:2px 0 6px;font:700 1.15rem var(--display)}#tourOv .tpop p{margin:0 0 12px;line-height:1.45}#tourOv .tpnum{font-size:.75rem;color:var(--muted);font-weight:600}#tourOv .tpbtns{display:flex;gap:8px;justify-content:flex-end}
.rmbtns{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:10px}
.spl{border:1px solid var(--line);border-radius:10px;padding:8px 10px;margin:8px 0;background:var(--panel)}.splh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}.splh .ok{color:var(--good);font-weight:700;margin-left:auto}.splh .bad{color:var(--low);font-weight:700;margin-left:auto}
.splr{display:flex;flex-wrap:wrap;align-items:center;gap:4px 6px;margin-top:6px}.spm{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:8px;padding:3px 8px 3px 3px;background:var(--bg)}.spm img,.spm .noimg{width:28px;height:28px;border-radius:6px}.spm b{display:block;line-height:1.1}.spm .note{font-size:.72rem}.spm.bad{border-color:var(--low);box-shadow:inset 0 0 0 1px var(--low)}.spg{color:var(--muted);font-weight:700}
.spi{margin:6px 0 0;padding-left:18px;color:var(--low);font-size:.85rem}.sprule{border:1px dashed var(--line);border-radius:10px;padding:8px 10px;margin:10px 0}.spbox{border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:10px}.spteam h4{margin:10px 0 0}
.dbmode{display:flex;border:1px solid var(--line);border-radius:9px;overflow:hidden;margin:10px 0;max-width:520px}.dbmode button{flex:1;font:600 .9rem var(--body);padding:8px 16px;border:0;background:var(--panel);color:var(--muted);cursor:pointer}.dbmode button[aria-selected="true"]{background:var(--water);color:#fff}
.stfrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.stfrow select{width:auto;max-width:100%}
.spswap{display:flex;align-items:center;gap:8px;border:1px solid var(--water);border-radius:10px;padding:8px 10px;margin:8px 0;background:var(--sunk)}.spswap>div{flex:1;min-width:0}.spswap img,.spswap .noimg{width:34px;height:34px;border-radius:7px}
.step1{border:1px solid var(--mid);border-left:4px solid var(--mid);border-radius:8px;padding:6px 10px;margin:6px 0;background:var(--sunk)}.step1 b{margin-right:6px}
.rmcard header{flex-wrap:nowrap}.rmcard header h3{flex:1;min-width:0}.rmcard .rmpc{margin-left:auto;text-align:right;white-space:nowrap;font-size:.8rem}
[data-mon]{cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px}[data-mon]:hover{color:var(--water)}.spm[data-mon]{text-decoration:none}
.monpop{display:flex;align-items:flex-start;justify-content:center;padding:40px 16px;overflow:auto}.monpopbox{width:min(1000px,100%)}.monpopbox .mc.big{position:relative;inset:auto;box-shadow:0 20px 50px rgba(0,0,0,.4)}.rmcard .rmup{margin-top:4px}.rmcard .rmwho{margin-top:2px}.rmcard .rmstrow{display:flex;justify-content:flex-end;margin:4px 0}.rmcard .rmstrow .rstat{margin-left:0}
.nrcard .nrsubs{margin-top:6px;display:grid;grid-template-columns:1fr 1fr;gap:0 10px}
.hex,.rhex{clip-path:none!important;background:none!important;position:relative;overflow:visible}
.hex::before,.rhex::before{content:"";position:absolute;left:50%;top:50%;width:var(--rw);height:var(--rh);transform:translate(-50%,-50%) rotate(var(--rot,0deg));clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:linear-gradient(180deg,var(--g),#2a1d10 90%);z-index:0}
.hex>*,.rhex>*{position:relative;z-index:1}.hex{--rw:44px;--rh:76px}.ring{overflow:visible!important}.ring .hex i{display:none}.ring .plus{position:absolute;left:50%;top:50%;transform:translate(-50%,10px);z-index:2;font-weight:700;font-size:10px;color:#fff;text-shadow:0 1px 2px #000,0 0 4px #000;pointer-events:none}.ring .hex img{margin-top:-10px}.rhex{--rw:30px;--rh:52px}.rhex::before{background:linear-gradient(180deg,var(--g),#1b2333 90%)}
.ring .slot[aria-pressed="true"] .hex::before{filter:brightness(1.3)}
#creditsView{max-width:1000px;margin-top:14px}.crpanel p{line-height:1.55}.crgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px;margin-top:12px}.crc{display:flex;flex-direction:column;gap:4px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;background:var(--bg);color:inherit;text-decoration:none}.crc:hover{border-color:var(--water)}.crc b{font:700 1.05rem var(--display)}.crby{margin:16px 0 0;padding-top:12px;border-top:1px solid var(--line);font-weight:600}.crby a{color:var(--water)}.crl{font-size:.8rem;color:var(--water);margin-top:auto}#hdrCred[aria-pressed=true]{border-color:var(--water);color:var(--water)}
.stgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin-top:10px}.stc{border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--bg);display:flex;flex-direction:column;gap:2px}.stc b{font-size:1.05rem}.stset{display:flex;align-items:center;gap:5px;font-size:.82rem;color:var(--muted)}.stset img{width:18px;height:18px}.stq{font-size:.72rem;font-weight:700;align-self:flex-start;border-radius:5px;padding:1px 6px;background:var(--sunk)}.stq.q5{color:#e0a020}.stq.q4{color:#b070e0}.stq.q3{color:#4a90e2}.stn{font-weight:700}
.stplan{font-size:.82rem;color:var(--water);margin-top:2px}.stplan.done{color:var(--good)}.spidea{border:1px dashed var(--water);border-radius:10px;padding:8px 10px;margin:8px 0}.spidea b{display:block;margin-bottom:4px}
.ozchoose{margin-top:10px;border:1px dashed var(--line);border-radius:10px;padding:10px}.ozchoose h4{margin:0 0 8px}
.ozres{border-top:1px solid var(--line);padding-top:12px;margin-top:12px}
.mbb{border-top:1px solid var(--line);margin-top:10px;padding-top:10px}.mbb .wzwho img,.mbb .wzwho .noimg{width:38px;height:38px}
footer{color:var(--muted)"""
s=rep(s,"$('runesView').hidden=v!=='runes';$('runeList').hidden=v!=='runes';if(v==='teams')","$('runesView').hidden=v!=='runes';$('runeList').hidden=v!=='runes';$('logView').hidden=v!=='log';$('creditsView').hidden=v!=='credits';document.querySelector('.layout').hidden=v==='log'||v==='credits';const cb=$('hdrCred');if(cb)cb.setAttribute('aria-pressed',v==='credits');if(v==='credits')renderCredits();const bl=$('hdrBell');if(bl)bl.setAttribute('aria-pressed',v==='log');if(v==='log')renderLog();if(v==='teams')")
s=rep(s,'<div class="layout">','<div id="logView" hidden></div><div id="creditsView" hidden></div>\n<div class="layout">')

s=rep(s,"if(texp===n)return `<div class=\"mc big\" data-n=","if(BIGN===n)return `<div class=\"mc big mcov\" data-n=")
s=rep(s,"if(el.classList.contains('big')){el.querySelector('.xh').onclick=tog;","if(el.classList.contains('big')){el.querySelector('.xh').onclick=()=>mcClose(el);")
s=rep(s,"b.onclick=()=>{texp=texp===b.dataset.n?null:b.dataset.n;renderTeams();const mc=$('teamsView').querySelector(`.mc[data-n=\"${CSS.escape(b.dataset.n)}\"]`);mc&&mc.scrollIntoView({block:'nearest',behavior:'smooth'})}});\n}",
 "b.onclick=()=>{const ov=$('teamsView').querySelector('.mcov');if(ov&&texp===b.dataset.n){mcClose(ov);return}texp=b.dataset.n;renderTeams();const mc=$('teamsView').querySelector('.mcov');mc&&mc.scrollIntoView({block:'nearest',behavior:'smooth'})}});\n  mcOpen();\n}\nlet BIGN=null;const mcReduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;\nfunction mcRect(ov){const row=ov.parentElement;const c=row.querySelector(`.mc:not(.mcov)[data-n=\"${CSS.escape(ov.dataset.n)}\"]`);if(!c)return null;const a=row.getBoundingClientRect(),b=c.getBoundingClientRect();return `inset(${b.top-a.top}px ${a.right-b.right}px ${Math.max(0,ov.offsetHeight-(b.bottom-a.top))}px ${b.left-a.left}px round 10px)`}\nfunction mcOpen(){const ov=$('teamsView').querySelector('.mcov');if(!ov)return;const row=ov.parentElement;row.style.minHeight=ov.offsetHeight+'px';const r=mcRect(ov);if(!r||mcReduce())return;ov.style.transition='none';ov.style.clipPath=r;ov.offsetHeight;ov.style.transition='clip-path .3s ease';ov.style.clipPath='inset(0px 0px 0px 0px round 10px)'}\nfunction mcClose(ov){const done=()=>{texp=null;renderTeams()};const r=mcRect(ov);if(!r||mcReduce())return done();ov.style.transition='clip-path .26s ease';ov.style.clipPath=r;ov.style.pointerEvents='none';setTimeout(()=>{const row=ov.parentElement;done()},270)}")

s=rep(s,'<div class="views" role="tablist" aria-label="View">','<div class="navband"><div class="views" role="tablist" aria-label="View">')
s=rep(s,'<button role="tab" data-view="runes">Runes</button></div>','<button role="tab" data-view="runes">Runes</button><button role="tab" data-view="opt">Optimizer</button><button role="tab" data-view="road">Roadmap</button></div></div>')
s=rep(s,"function setView(v){view=v;try{localStorage.setItem('box-view',v)}catch(e){}\n  document.querySelectorAll('.views button').forEach(b=>b.setAttribute('aria-selected',b.dataset.view===v));",
 "let RLAST='overview';try{const t=localStorage.getItem('box-rlast');if(t==='db'||t==='overview')RLAST=t}catch(e){}\nfunction navKey(){return view==='runes'?(rtab==='builder'?'opt':rtab==='roadmap'?'road':'runes'):view}\nfunction navSync(){if(rtab==='overview'||rtab==='db')RLAST=rtab;try{localStorage.setItem('box-rtab',rtab);localStorage.setItem('box-rlast',RLAST)}catch(e){}const k=navKey();document.querySelectorAll('.views button').forEach(b=>b.setAttribute('aria-selected',b.dataset.view===k))}\nfunction setView(v){if(v==='opt'){rtab='builder';v='runes'}else if(v==='road'){rtab='roadmap';v='runes'}else if(v==='runesTab'){if(rtab==='builder'||rtab==='roadmap')rtab=RLAST;v='runes'}view=v;try{localStorage.setItem('box-view',v)}catch(e){}\n  navSync();")
s=rep(s,"document.querySelectorAll('.views button').forEach(b=>b.onclick=()=>setView(b.dataset.view));","document.querySelectorAll('.views button').forEach(b=>b.onclick=()=>setView(b.dataset.view==='runes'?'runesTab':b.dataset.view));")
s=rep(s,"function skillsHTML(m){const k=m.sk;","function skillsHTML(m){const k=m.sk;const _u=m.uid&&cur_().units.find(x=>x[0]===m.uid);const LV=_u&&_u[18];")
s=rep(s,"`Skill-ups (${s.u.length})`","`Skill-ups (${LV&&LV[i]!=null?Math.min(LV[i],s.u.length+1)+'/'+(s.u.length+1):s.u.length})`")
s=s.replace('<div class="hex">','<div class="hex" style="--rot:${i*60}deg">')
s=rep(s,"footer{color:var(--muted)",css)
s=s.replace('</script>\n</body>','</script>\n</body></html>') if '</body>' in s else s+'\n</body></html>'
# ---------- compact team picker (teamgrid.js) ----------
s=rep(s,'  $(\'teamsView\').innerHTML=`<div class="tbtns">${TD.map(g=>`<div class="tbg"><h5>${esc(g.group.replace(/ \\(.*\\)/,\'\'))}</h5><div class="tbl">${g.teams.map(t=>{const i=idx++;return `<button class="tb" data-t="${i}" aria-pressed="${i===tsel}">${esc(t.name.replace(/ · WGB$/,\'\')+(/WGB$/.test(t.name)?\' ★\':\'\'))}</button>`}).join(\'\')}</div></div>`).join(\'\')}'+"\n"+'   <div class="tbg"><h5></h5><div class="tbl"><button class="btn sm" id="tNew">+ New team</button></div></div></div>',"  $('teamsView').innerHTML=`${tgGridHTML()}")
s=rep(s,'<button class="ico" id="tRen" title="Rename" aria-label="Rename team">✎</button>','')
s=rep(s,"""'<div class="tdet"><p class="note">No teams yet. Press + New team.</p>'}<div class="tn">${esc(t0.group)}${t0.note?' · '+esc(t0.note):''}</div>""","""(TEMPTY?`<div class="tdet"><div class="tdh"><h3>${esc(tgLabel(TEMPTY))}</h3></div><p class="note">No teams built.</p><button class="btn primary" id="tAddNow">Add one now</button>`:'<div class="tdet"><p class="note">No teams yet. Press + New team.</p>')}${t0?`<div class="tn">${esc(t0.group)}${t0.note?' · '+esc(t0.note):''}</div>`:''}""")
s=rep(s,"let idx=0;if(tsel>=ALLT.length)tsel=0;const t0=ALLT[tsel]||ALLT[0];","let idx=0;if(tsel>=ALLT.length||(tsel<0&&!TEMPTY))tsel=0;const t0=tsel<0?null:(ALLT[tsel]||ALLT[0]);")
s=rep(s,"$('teamsView').querySelectorAll('.tb').forEach(el=>el.onclick=()=>{texp=null;tsel=+el.dataset.t;try{localStorage.setItem('box-team',tsel)}catch(e){}renderTeams()});","$('teamsView').querySelectorAll('.tb[data-t]').forEach(el=>el.onclick=()=>tgSelect(+el.dataset.t));tgBind();")
s=rep(s,"  const t=ALLT[tsel]||ALLT[0];if(!t){$('teamMons').innerHTML='';return}","  const t=tsel<0?null:(ALLT[tsel]||ALLT[0]);if(!t){$('teamMons').innerHTML='';return}")
TGCSS=""".tgrid{display:grid;grid-template-columns:1fr 1fr;gap:0}.tgc{padding-right:24px}.tgc+.tgc{border-left:1px solid var(--line);padding:0 0 0 24px}
.tgr{display:flex;align-items:center;gap:10px;margin-bottom:2px}.tgrid .tb,.tgo .tb{padding-top:2px;padding-bottom:2px;line-height:1.25;min-height:0;margin:0}.tgb{row-gap:2px}.tgn{flex:0 0 128px;font:600 .88rem/1.2 var(--body);padding-top:2px}.tgb{display:flex;flex-wrap:wrap;gap:6px}.tg{min-width:42px;text-align:center}
.tgo{display:flex;align-items:center;gap:10px;border-top:1px solid var(--line);margin-top:2px;padding-top:6px}#teamsView .tbtns{padding-top:8px;padding-bottom:8px;gap:4px}#tNew{margin:0}.tgo .tgb{flex:1}
.tgpop{position:fixed;z-index:950;background:var(--panel);border:1px solid var(--line);border-radius:10px;box-shadow:0 10px 30px rgba(0,0,0,.18);padding:6px;width:min(320px,calc(100vw - 24px))}
.tgph{font:700 .72rem var(--body);letter-spacing:.08em;text-transform:uppercase;color:var(--muted);padding:4px 8px 6px}
.tgpop button{display:block;width:100%;text-align:left;background:none;border:0;border-radius:7px;padding:7px 8px;color:var(--fg);font:inherit;cursor:pointer}.tgpop button:hover,.tgpop button:focus-visible{background:var(--sunk)}
.tgpop b{display:block;font-size:.9rem}.tgpop span{display:block;font-size:.78rem;color:var(--muted)}
.mbname{display:flex;gap:6px;align-items:center;margin-bottom:4px}.mbname input{flex:1;min-width:0;max-width:260px}
@media (max-width:760px){.tgrid{grid-template-columns:1fr}.tgc{padding:0}.tgc+.tgc{border-left:0;border-top:1px solid var(--line);padding:8px 0 0;margin-top:4px}.tgn{flex-basis:96px;font-size:.82rem}.tg{min-width:36px;padding:3px 8px}.tgr{gap:8px}}
"""
s=s.replace('</style>',TGCSS+'</style>',1)
# ---------- base stats for unknown monsters (unknown.js) ----------
s=rep(s,"\n  <h4>Ratings by content</h4>${rat}","${baseHTML(m)}\n  <h4>Ratings by content</h4>${rat}")
s=rep(s,"curHTML(m)}<h4>Ratings by content</h4>","curHTML(m)}${baseHTML(m)}<h4>Ratings by content</h4>")
# ---------- unknown natural stars show ? ----------
s=s.replace("natural ${m.ns}★","natural ${m.ns||'?'}★")
# ---------- Monsters page: grid in main area + zoom-open card (monsgrid.js) ----------
s=rep(s,'  <aside class="panel" id="panel" aria-live="polite"></aside>\n</div>\n<main class="listcol">','  <div id="boxView">\n  <div id="mgw"><div class="grid" id="grid"></div><aside class="panel mpov" id="panel" aria-live="polite" hidden></aside></div>\n  <p class="empty" id="empty" hidden>Nothing matches these filters. Loosen one or press Clear all.</p>\n  </div>\n</div>\n<main class="listcol">')
s=rep(s,'  <div id="boxView">\n  <div class="grid" id="grid"></div>\n  <p class="empty" id="empty" hidden>Nothing matches these filters. Loosen one or press Clear all.</p>\n  </div>\n</main>','</main>')
s=rep(s,"""  $('grid').querySelectorAll('.card').forEach(b=>b.onclick=()=>{sel=list[+b.dataset.i];detail(sel);$('grid').querySelectorAll('.card').forEach(x=>x.setAttribute('aria-current',x===b))});""","""  mgHide();$('grid').querySelectorAll('.card').forEach(b=>b.onclick=()=>{const m=list[+b.dataset.i];if(sel===m&&!$('panel').hidden){mgClose();return}const was=!$('panel').hidden;sel=m;detail(m);mgOpen(b,!was)});""")
s=rep(s,"""  if(!sel||!list.includes(sel)){if(list.length&&window.innerWidth>900){sel=list[0];detail(sel);const f=$('grid').querySelector('.card');f&&f.setAttribute('aria-current','true')}else if(!list.length)$('panel').innerHTML='<p class="note">No monster selected.</p>'}""","")
s=rep(s,"""<button class="btn close" onclick="document.getElementById('panel').hidden=true">Close</button>""","""<button class="btn close" onclick="mgClose()">Click to close ▴</button>""")
s=rep(s,"""  $('panel').hidden=false;\n}\n$('q').value=st.q;""","""  $('panel').hidden=false;mgFit();\n}\n$('q').value=st.q;""")
s=rep(s,"""$('clear').onclick=()=>{st=def();""","""$('clear').onclick=()=>{mgHide();st=def();""")
s=rep(s,"""if(window.innerWidth<=900){$('panel').hidden=true}""","""$('panel').hidden=true;""")
s=rep(s,"""$('panel').hidden=v!=='box'||(window.innerWidth<=900&&!$('panel').dataset.open);""","""$('panel').hidden=v!=='box'||!sel;document.querySelector('.layout').classList.toggle('boxmode',v==='box');""")
MGCSS=""".layout.boxmode{grid-template-columns:minmax(0,1fr)}.layout.boxmode>.listcol{display:none}
#mgw{position:relative;margin-top:2px}#boxView #grid{grid-template-columns:repeat(auto-fill,minmax(230px,1fr))}
#panel.mpov{position:absolute;left:0;right:0;z-index:6;box-shadow:0 0 0 1px var(--accent),0 10px 30px rgba(0,0,0,.25)}
#panel.mpov .close{display:inline-block;margin-left:auto;background:none;border:0;color:var(--muted);font-size:.8rem}#panel.mpov .ph{cursor:pointer}
@media (max-width:560px){#boxView #grid{grid-template-columns:repeat(auto-fill,minmax(150px,1fr))}}
"""
s=s.replace('</style>',MGCSS+'</style>',1)
# ---------- blank rune card ----------
s=rep(s,"""if(!p)return m.cur?runesHTML_cur(m):'<p class="note" style="margin-top:12px">This monster has no runes and no roadmap. Use Runes → Optimizer to plan some.</p>';""","""if(!p)return m.cur?runesHTML_cur(m):runesHTML_blank(m);""")
s=rep(s,"const ring=p.runes.map((r,i)=>{if(!r)return '';const a=ang[i]*Math.PI/180,R=98;","""const ring=p.runes.map((r,i)=>{const a=ang[i]*Math.PI/180,R=98;if(!r)return `<span class="slot empty" style="left:${125+R*Math.cos(a)}px;top:${125+R*Math.sin(a)}px" aria-hidden="true"><div class="hex" style="--rot:${i*60}deg;--g:#6a5638"><i>${i+1}</i></div></span>`;""",2)
s=s.replace('</style>','.ring .slot.empty{opacity:.45;pointer-events:none}.ring .slot.empty .hex i{display:block;margin-top:2px;font-size:13px;color:#e8d3a6}\n</style>',1)
# ---------- Collab filter ----------
s=rep(s,"ldrScope:[],flags:[],teams:[]});","ldrScope:[],flags:[],teams:[],collab:[]});")
s=rep(s,"flags:'Usage & data',teams:'My teams'};","flags:'Usage & data',teams:'My teams',collab:'Collab'};")
s=rep(s,"  ${dd('ty',[['Attack','Attack'],['Defense','Defense'],['HP','HP'],['Support','Support']])}\n","  ${dd('ty',[['Attack','Attack'],['Defense','Defense'],['HP','HP'],['Support','Support']])}\n  ${dd('collab',[['yes','Collab monsters'],['twin','Collab skill-ups'],['no','Not collab']])}\n")
s=rep(s,"  if(st.ty.length&&!st.ty.includes(m.ty))return false;","  if(st.ty.length&&!st.ty.includes(m.ty))return false;\n  if(st.collab&&st.collab.length){const c=isCollab(m);if(!((st.collab.includes('yes')&&c)||(st.collab.includes('no')&&!c)||(st.collab.includes('twin')&&twinOf(m))))return false}")
# ---------- collab twin skill-up icon ----------
s=rep(s,'<span class="info"><span class="name">${esc(m.n)}</span><span class="sub"><b>${m.e}</b> ${esc(m.f)}</span>\n  <span class="own">','<span class="info"><span class="name">${esc(m.n)}${twinIcon(m)}</span><span class="sub"><b>${m.e}</b> ${esc(m.f)}</span>\n  <span class="own">')
s=rep(s,"""${m.skillups?` · ${m.skillups} skill-ups to max`:''}</div></div>""","""${m.skillups?` · ${m.skillups} skill-ups to max`:''}</div>${twinLine(m)}</div>""",2)
s=s.replace('</style>','.twin{display:inline-flex;vertical-align:-2px;margin-left:5px;color:var(--accent)}.twinl{display:flex;align-items:center;gap:5px;color:var(--fg)}.twinl .lnk{color:var(--accent)}\n</style>',1)
# ---------- sort by rune score ----------
s=rep(s,"['skill','Skill-ups needed']","['skill','Skill-ups needed'],['runescore','Rune score']")
s=rep(s,"skill:(a,b)=>(+b.skillups||0)-(+a.skillups||0)};","skill:(a,b)=>(+b.skillups||0)-(+a.skillups||0),runescore:(a,b)=>runeScore(b)-runeScore(a)||a.n.localeCompare(b.n)};")
s=rep(s,"case 'skill':return m.skillups||'–';","case 'skill':return m.skillups||'–';case 'runescore':{const v=runeScore(m);return v>0?'Rune score '+Math.round(v):'No runes'}")
HLOGO='<svg class="hlogo" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="5 6 200 200"><defs><linearGradient id="mbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5EA0FF"/><stop offset="1" stop-color="#1B4FB0"/></linearGradient><linearGradient id="mbgg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F3C870"/><stop offset="1" stop-color="#B7822A"/></linearGradient></defs><g transform="translate(20,10)"><path d="M20 95 L150 95 L140 180 L30 180 Z" fill="url(#mbg)"/><path d="M12 85 L158 85 L150 100 L20 100 Z" fill="#1B4FB0"/><polygon points="85.0,52.0 98.0,32.0 85.0,12.0 72.0,32.0" fill="url(#mbgg)" stroke="none" stroke-width="0" stroke-linejoin="round"/><polygon points="90.2,55.0 114.0,56.3 124.8,35.0 101.0,33.7" fill="url(#mbgg)" stroke="none" stroke-width="0" stroke-linejoin="round"/><polygon points="90.2,61.0 101.0,82.3 124.8,81.0 114.0,59.7" fill="url(#mbgg)" stroke="none" stroke-width="0" stroke-linejoin="round"/><polygon points="85.0,64.0 72.0,84.0 85.0,104.0 98.0,84.0" fill="url(#mbgg)" stroke="none" stroke-width="0" stroke-linejoin="round"/><polygon points="79.8,61.0 56.0,59.7 45.2,81.0 69.0,82.3" fill="url(#mbgg)" stroke="none" stroke-width="0" stroke-linejoin="round"/><polygon points="79.8,55.0 69.0,33.7 45.2,35.0 56.0,56.3" fill="url(#mbgg)" stroke="none" stroke-width="0" stroke-linejoin="round"/><circle cx="85" cy="58" r="6" fill="#1B4FB0"/></g></svg>'
# ---------- logo left of the header title ----------
s=rep(s,'<header>\n  <h1>Monster Box</h1>','<header>\n  <h1>'+HLOGO+'Monster Box</h1>')
s=s.replace('</style>','header h1{display:flex;align-items:center;gap:6px}.hlogo{width:56px;height:56px;flex:none;margin:-6px 0 -6px -6px}@media (max-width:560px){.hlogo{width:42px;height:42px;margin:-4px 0 -4px -4px}}\n</style>',1)
# ---------- ascending / descending toggle ----------
s=rep(s,"const SORTS=[['name','Name A–Z']","const SORTS=[['name','Name']")
s=rep(s,'<select id="sort" aria-label="Sort by"></select>','<select id="sort" aria-label="Sort by"></select><button class="btn" id="sortDir" type="button"></button>')
s=rep(s,"ldrScope:[],flags:[],teams:[],collab:[]});","ldrScope:[],flags:[],teams:[],collab:[],rev:false});")
s=rep(s,"list=M.filter(pass).sort(SORTF[st.sort]||SORTF.name);","{const c=SORTF[st.sort]||SORTF.name;const pr=(a,b)=>c(a,Object.assign({},b,{n:a.n}));list=M.filter(pass).sort(!st.rev?c:st.sort==='name'?(a,b)=>b.n.localeCompare(a.n):(a,b)=>pr(b,a)||a.n.localeCompare(b.n))}{const asc=(st.sort==='name')!==!!st.rev;const b=$('sortDir');b.textContent=asc?'↑ Ascending':'↓ Descending';b.title='Click to flip the order';}")
s=rep(s,"$('sort').onchange=render;","$('sort').onchange=()=>{st.rev=false;render()};$('sortDir').onclick=()=>{st.rev=!st.rev;render()};")
s=s.replace('</style>','#sortDir{white-space:nowrap}\n</style>',1)
# ---------- monster data updates (dataupd.js) ----------
B2=HERE
s=s.replace('/*__MATCH__*/',open(B2+'match.js').read().replace("if(typeof module!=='undefined')module.exports=mbMatcher;",''))
s=s.replace('/*__RSNAP__*/',open(B2+'rsnap.js').read().replace("if(typeof module!=='undefined')module.exports=rsnapBuild;",''))
s=s.replace('/*__BOOT__*/',open(B2+'boot.js').read())
s=s.replace('/*__RSNAP__*/','')
s=s.replace('/*__RUNESJS__*/',rv).replace('/*__OPTJS__*/',open(B2+'optimizer.js').read()).replace('/*__TEAMSJS__*/',open(B2+'teams-edit.js').read()+'\n'+open(B2+'log.js').read()+'\nconst RMPROMPT='+json.dumps(open(B2+'roadmap-prompt.txt').read()).replace('</','<\\/')+';\n'+open(B2+'rmimport.js').read()+'\n'+open(B2+'tour.js').read()+'\n'+open(B2+'speed.js').read()+'\n'+open(B2+'stones.js').read()+'\n'+open(B2+'credits.js').read()+'\n'+open(B2+'teamgrid.js').read()+'\n'+open(B2+'unknown.js').read()+'\n'+open(B2+'monsgrid.js').read()+'\n'+open(B2+'dataupd.js').read()+'\n'+open(B2+'settings.js').read()+'\n'+open(B2+'artifacts.js').read()+'\n'+open(B2+'templates.js').read()).replace('/*__EXTRA__*/',extra)
assert '__DATA__' not in s and '__PLAN__' not in s
# ---------- settings page (settings.js) ----------
GEAR='<button class="btn bell" id="hdrSet" aria-label="Settings" title="Settings"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg></button>'
s=rep(s,'<button class="btn" id="hdrCred">Credits</button>',GEAR)
s=rep(s,'#hdrCred[aria-pressed=true]','#hdrSet[aria-pressed=true]')
s=rep(s,"$('hdrCred').onclick=()=>{if(view==='credits')setView(prevView||'box');else{prevView=view;setView('credits')}};","$('hdrSet').onclick=()=>{if(view==='settings'||view==='credits')setView(prevView||'box');else{prevView=view;setView('settings')}};")
s=rep(s,"$('creditsView').hidden=v!=='credits';document.querySelector('.layout').hidden=v==='log'||v==='credits';const cb=$('hdrCred');if(cb)cb.setAttribute('aria-pressed',v==='credits');if(v==='credits')renderCredits();",
 "$('creditsView').hidden=v!=='credits';$('setView').hidden=v!=='settings';document.querySelector('.layout').hidden=v==='log'||v==='credits'||v==='settings';const cb=$('hdrSet');if(cb)cb.setAttribute('aria-pressed',v==='settings'||v==='credits');if(v==='credits')renderCredits();if(v==='settings')renderSettings();")
s=rep(s,'<div id="creditsView" hidden></div>','<div id="creditsView" hidden></div><div id="setView" hidden></div>')
s=rep(s,'#creditsView:not([hidden]){flex:1;','#creditsView:not([hidden]),#setView:not([hidden]){flex:1;')
s=s.replace('</style>','#setView .panel,#creditsView .panel{position:static;max-height:none;border-radius:12px;box-shadow:none;padding:14px;z-index:auto}#setView{max-width:1000px;margin-top:14px}.wznav.wztop{margin:0 0 12px;padding:0 0 12px;border-top:0;border-bottom:1px solid var(--line)}.crhead{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0 0 6px}.setsec{margin:0 0 12px}.setsec h3{margin:0 0 8px;font-family:var(--display)}.setdu{border:1px solid var(--line);border-radius:10px;padding:10px;margin:0 0 10px}.duch{margin:0 0 8px;padding-left:20px}.duch li{margin:2px 0}.rmtop{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:4px}\n</style>',1)
# the export panel moves out of the Runes / Optimizer / Roadmap pages into Settings
import re as _re2
_a=s.index("$('runesView').innerHTML=`<div class=\"panel rload\">");_e=s.index("Everything is remembered in this browser.</p></div>",_a)+len("Everything is remembered in this browser.</p></div>")
s=s[:_a]+"$('runesView').innerHTML=`${rtab==='roadmap'||rmsg?`<div class=\"rmtop\">${rtab==='roadmap'?`<div class=\"rbtns rmbtns\"><button class=\"btn\" id=\"rmImp\">Import roadmap</button><button class=\"btn primary\" id=\"rmNew\">New roadmap</button></div>`:''}${rmsg?`<p class=\"note\" style=\"margin:0;color:var(--fg)\">${esc(rmsg)}</p>`:''}</div>`:''}"+s[_e:]
assert s.count('class="panel rload"')==0
s=rep(s,"  $('rlLatest').onclick=()=>{rmsg='';loadLatest()};$('rlFolder').onclick=()=>{rmsg='';pickFolder()};$('rlFile').onclick=()=>{rmsg='';loadFile()};\n  // right column list","  // right column list")
s=rep(s,"export again, then press <b>Load latest export</b>.","export again, then press <b>Load new export</b> at the top.")
s=rep(s,"(Runes → Roadmap → <b>Get the Claude prompt</b>)","(Settings → <b>Get the Claude prompt</b>)")
# ---------- Roadmap runes only: every roadmap rune, compared with how it was when planned ----------
s=rep(s,"function analyze(){if(HIST.length<2)return null;","function anItem(r,b,C){const w=wFor(r[0]);const rolls=Math.max(0,Math.min(4,Math.floor(Math.min(r[6],12)/3))-Math.min(4,Math.floor(Math.min(b[6],12)/3)));\n    const changes=r[9].map(s=>{const o=b[9].find(x=>x[0]===s[0]);const dv=(s[1]+(s[3]||0))-(o?o[1]+(o[3]||0):0);return {t:s[0],v:s[1]+(s[3]||0),dv,isNew:!o,gem:s[2],grind:s[3]||0}});\n    let q=0;changes.forEach(c=>{if(c.dv>0)q+=(w[c.t]||0)*c.dv/ROLLMAX[c.t]});const per=rolls?q/rolls:null;\n    let status=per==null?'info':per>=.75?'good':per>=.4?'mixed':'bad';\n    const tags=[];const p=RD.plan[r[0]];if(p)tags.push(['plan','Plan rune for '+p[0]]);\n    const cd=RD.cand[r[0]];let vs=null;if(cd){const other=C.get(cd[1]);const ws=RD.plan[cd[1]]?RD.plan[cd[1]][1]:w;const a=wscore(r,ws),o=other?wscore(other,ws):null;vs={mon:cd[0],ok:o!=null&&a>=o,a,o};tags.push(['cand','Candidate for '+cd[0]])}\n    if(RD.prom.includes(r[0]))tags.push(['prom','Promising rune']);\n    if(vs&&r[6]>=12)status=vs.ok?'good':'bad';\n    return {r,b,rolls,changes,per,status,tags,vs,w,todo:Math.max(0,4-Math.floor(Math.min(r[6],12)/3))}}\nconst ANORD={bad:0,mixed:1,good:2,info:3,wait:4,done:5};\nfunction rmAllItems(){const cur=HIST[HIST.length-1];const C=new Map(cur.runes.map(r=>[r[0],r]));const seen=new Set();const out=[];\n  RMS.forEach(rm=>rm.members.forEach(mb=>Object.values(mb.runes||{}).forEach(id=>{if(seen.has(id))return;seen.add(id);const r=C.get(id);if(!r)return;const b=(mb.base&&mb.base[id])||r;\n    const it=anItem(r,b,C);it.planned=true;if(r[6]===b[6]&&JSON.stringify(r[9])===JSON.stringify(b[9])&&it.status==='info')it.status=r[6]>=15?'done':'wait';out.push(it)})));\n  return out.sort((a,b)=>ANORD[a.status]-ANORD[b.status]||b.rolls-a.rolls)}\nfunction analyze(){if(HIST.length<2)return null;")
s=rep(s,"const items=A?A.items.filter(it=>rfilter!=='road'||RMIDS.has(it.r[0])):[];","const items=rfilter==='road'?rmAllItems():A?A.items:[];")
s=rep(s,"myRoadmaps()+(!A?","myRoadmaps()+(!A&&rfilter!=='road'?")
s=rep(s,"$('runeList').innerHTML=(A&&rtab==='roadmap'?","$('runeList').innerHTML=((A||rfilter==='road')&&rtab==='roadmap'?")
s=rep(s,"${items.length} rune${items.length===1?'':'s'} changed","${items.length} ${rfilter==='road'?'roadmap ':''}rune${items.length===1?'':'s'}${rfilter==='road'?'':' changed'}")
s=rep(s,"info:['Changed','var(--muted)']}[it.status];","info:['Changed','var(--muted)'],wait:['Not powered up yet','var(--muted)'],done:['Already +15','var(--muted)']}[it.status];")
s=rep(s,'<span class="note rmpc">Previous: +${b[6]} · Current:','<span class="note rmpc">${it.planned?\'When planned\':\'Previous\'}: +${b[6]} · Current:')
s=rep(s,"<div><h5>Baseline</h5>","<div><h5>${it.planned?'When planned':'Baseline'}</h5>")
s=rep(s,"{good:'var(--good)',mixed:'var(--mid)',bad:'var(--low)',info:'var(--muted)'}[it.status];","{good:'var(--good)',mixed:'var(--mid)',bad:'var(--low)',info:'var(--muted)',wait:'var(--muted)',done:'var(--muted)'}[it.status];")
s=rep(s,"{good:'On track',mixed:'Mixed',bad:'Off track',info:'Changed'}[it.status]","{good:'On track',mixed:'Mixed',bad:'Off track',info:'Changed',wait:'Not powered up yet',done:'Already +15'}[it.status]")
# ---------- swap options, original rune grade ----------
s=s.replace('</style>','.spswap.spgroup{display:block}.sphead,.spopt{display:flex;align-items:center;gap:8px}.spopt{margin:6px 0 0 42px;padding-top:6px;border-top:1px solid var(--line)}.sphead>div,.spopt>div{flex:1;min-width:0}\n</style>',1)
s=rep(s,"${runeQ(r[4])}${r[3]>10?' · Ancient':''} · ${sv(r[7][0],r[7][1])}</span></h3>","${runeQ(r[4])}${r[3]>10?' · Ancient':''} · ${sv(r[7][0],r[7][1])}${r[5]?' · Dropped '+(r[5]>10?'Ancient ':'')+runeQ(r[5]):''}</span></h3>")
s=rep(s,"+${b0?b0[6]:r[6]} → +${r[6]}</b> <span class=\"note\">${sv(r[7][0],r[7][1])}</span>","+${b0?b0[6]:r[6]} → +${r[6]}</b> <span class=\"note\">${sv(r[7][0],r[7][1])}${r[5]?' · Dropped '+(r[5]>10?'Ancient ':'')+runeQ(r[5]):''}</span>")
# ---------- artifacts on the monster card, CSS ----------
s=rep(s,'<div class="rtop"><div class="ring"><div class="por" style="background-image:url(${m.img})"></div>${ring}</div><div>','<div class="rtop"><div class="rleft">${p.arts?`<div class="artcol">${[1,2].map(i=>artCardHTML(p.arts[i-1],i,p.uid)).join(\'\')}</div>`:\'\'}<div class="ring"><div class="por" style="background-image:url(${m.img})"></div>${ring}</div></div><div>',2)
s=rep(s,'Green = what runes add.','Green = what runes and artifacts add.',2)
s=s.replace('</style>','.rleft{display:flex;gap:12px;align-items:center}.artcol{display:flex;flex-direction:column;gap:8px;width:190px;flex:none}.artrd{font-size:.8rem}.artrd .rh{margin-bottom:2px}\n@media (max-width:700px){.rleft{flex-direction:column-reverse}.artcol{width:100%;flex-direction:row}.artcol>.rd{flex:1;min-width:0}}\n.rc{container-type:inline-size}@container (max-width:760px){.rleft{display:contents}.artcol{grid-column:1/-1;grid-row:2;width:100%;flex-direction:row}.artcol>.rd{flex:1;min-width:0}}\n.wzarts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:8px}@media (max-width:700px){.wzarts{grid-template-columns:minmax(0,1fr)}}\n.arttile{border:1px solid var(--line);border-left:4px solid var(--aq,var(--line));border-radius:9px;padding:8px 10px;background:var(--sunk);font-size:.85rem;min-width:0}.arttile.q5{--aq:#d9a400}.arttile.q4{--aq:#b35ce0}.arttile.q3{--aq:#3a8ee6}.arttile.q2{--aq:#3aa35a}.arttile[role=button]{cursor:pointer}.arttile[role=button]:hover,.arttile[role=button]:focus-visible{border-color:var(--accent)}\n.arth{display:flex;justify-content:space-between;gap:8px}.arth span{color:var(--muted);white-space:nowrap}.artm{font-weight:600;margin:2px 0}.arts{color:var(--fg)}.artw{margin-top:4px;color:var(--muted);font-size:.8rem}.arttile.empty{display:flex;flex-direction:column;gap:2px}\n.artgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px}.artalt{display:grid;gap:6px;margin-top:6px}.artic{width:28px;text-align:center;font-size:1.2rem;color:var(--muted)}\n</style>',1)
# monster data updates: hooks into the final page
s=rep(s,"const mbMatch=mbMatcher(D);","let mbMatch=mbMatcher(D);")
s=rep(s,"async function boot(){let snaps=[],active;","async function boot(){await duLoad();let snaps=[],active;")
open(OUT+'Monster Box.html','w').write(s)
import shutil;shutil.copy(B2+'roadmap-prompt.txt',OUT+'Claude roadmap prompt.txt')
print('ok',len(s))
