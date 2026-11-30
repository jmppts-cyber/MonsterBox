/* ===== Runes view: overview + roadmap ===== */
const RD=JSON.parse(document.getElementById('runedata').textContent);
const RSETS=RD.maps.sets,RST=RD.maps.stat,SUBMAX=RD.maps.subMax,GRIND=RD.maps.grind,GEM=RD.maps.gem;
const ROLLMAX={1:375,2:8,3:20,4:8,5:20,6:8,8:6,9:6,10:7,11:8,12:8};
const GENW={1:.25,2:1,3:.25,4:1,5:.25,6:1,8:1.5,9:1,10:1,11:.7,12:.7};
const QN={1:'Normal',2:'Magic',3:'Rare',4:'Hero',5:'Legend'};
const pctT=t=>[2,4,6,9,10,11,12].includes(t);
const sv=(t,v)=>`${RST[t]} ${v}${pctT(t)&&![2,4,6].includes(t)?'%':''}`;
const runeQ=g=>QN[g%10]||'?';
const fmtTs=ts=>new Date(ts*1000).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'});
// snapshot rune tuple: [id,set,slot,class,rank,extra,lv,main,innate,subs,loc]
const R_={id:0,set:1,slot:2,cls:3,rank:4,extra:5,lv:6,main:7,inn:8,subs:9,loc:10};
function wFor(id){const p=RD.plan[id];return p?p[1]:GENW}
function effOf(r){let ratio=(RD.maps.mainMax[r[7][0]][r[3]%10]||0)/RD.maps.mainMax[r[7][0]][6];
  r[9].forEach(s=>ratio+=(s[1]+(s[3]||0))/SUBMAX[s[0]]);if(r[8])ratio+=r[8][1]/SUBMAX[r[8][0]];
  const cur=ratio/2.8*100;return [cur,cur+Math.max(Math.ceil((12-r[6])/3),0)*.2/2.8*100]}
function wscore(r,w){let s=0;r[9].forEach(x=>{const t=x[0],v=x[1]+(x[3]||0);s+=(w[t]||0)*v/ROLLMAX[t]});if(r[8])s+=(w[r[8][0]]||0)*r[8][1]/ROLLMAX[r[8][0]];return s}

// ---- storage (IndexedDB) ----
const IDB={db:null,async open(){if(this.db)return this.db;this.db=await new Promise((res,rej)=>{const q=indexedDB.open('joes-monster-box',2);q.onupgradeneeded=()=>{const d=q.result;if(!d.objectStoreNames.contains('snaps'))d.createObjectStore('snaps',{keyPath:'ts'});if(!d.objectStoreNames.contains('kv'))d.createObjectStore('kv');if(!d.objectStoreNames.contains('snaps2'))d.createObjectStore('snaps2',{keyPath:'k'})};q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});return this.db},
  async all(){try{const d=await this.open();return await new Promise(res=>{const t=d.transaction(['snaps','snaps2']);let a=[],n=0;const done=()=>{if(++n===2)res(a)};['snaps','snaps2'].forEach(st=>{const q=t.objectStore(st).getAll();q.onsuccess=()=>{a=a.concat(q.result||[]);done()};q.onerror=done})})}catch(e){return []}},
  async put(s){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('snaps2','readwrite');t.objectStore('snaps2').put(Object.assign({k:s.wiz+'_'+s.ts},s));t.oncomplete=res;t.onerror=()=>rej(t.error)})},
  async get(k){try{const d=await this.open();return await new Promise(res=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(null)})}catch(e){return null}},
  async set(k,v){const d=await this.open();return new Promise(res=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=res})}};
let HIST=RD.snaps.slice();let rtab='roadmap';let rsel=null;let rfilter='all';let rmsg='';
try{rtab=localStorage.getItem('box-rtab')||'roadmap';rfilter=localStorage.getItem('box-rfilter')||'all'}catch(e){}
let ALLSNAPS=RD.snaps.slice();let ACTIVE=RD.snaps[0].wiz;
const isHome=()=>ACTIVE===RD.snaps[0].wiz;
function pickHist(){HIST=ALLSNAPS.filter(s=>s.wiz===ACTIVE).sort((a,b)=>a.ts-b.ts);if(!HIST.length){ACTIVE=RD.snaps[0].wiz;HIST=ALLSNAPS.filter(s=>s.wiz===ACTIVE).sort((a,b)=>a.ts-b.ts)}}
async function loadHist(){const local=await IDB.all();const m=new Map();RD.snaps.concat(local).forEach(s=>m.set(s.wiz+'_'+s.ts,s));ALLSNAPS=[...m.values()];const a=await IDB.get('active');if(a&&ALLSNAPS.some(s=>s.wiz===a))ACTIVE=a;pickHist()}
function accounts(){const m=new Map();ALLSNAPS.forEach(s=>{const o=m.get(s.wiz);if(!o||s.ts>o.ts)m.set(s.wiz,s)});return [...m.values()]}
async function ingest(text,label){let E;try{E=JSON.parse(text)}catch(e){rmsg='That file is not a readable export.';return renderRunes()}
  if(!E.unit_list||!E.runes){rmsg='That file does not look like a Summoners War export (no monsters or runes in it).';return renderRunes()}
  const s=rsnapBuild(E,RD.maps.names);s.label=label||'';
  if(ALLSNAPS.some(h=>h.ts===s.ts&&h.wiz===s.wiz)){ACTIVE=s.wiz;try{await IDB.set('active',ACTIVE)}catch(e){}pickHist();rmsg=`That export (${fmtTs(s.ts)}) is already loaded.`;return renderRunes()}
  const newAcct=!ALLSNAPS.some(h=>h.wiz===s.wiz);ACTIVE=s.wiz;
  try{await IDB.put(s);await IDB.set('active',ACTIVE)}catch(e){rmsg='Loaded, but this browser would not save it, so it will be gone after a reload.';ALLSNAPS.push(s);pickHist();return renderRunes()}
  await loadHist();if(newAcct){rmsg=`Loaded ${s.wname||'a new account'}'s export from ${fmtTs(s.ts)}. This is the first record for that account, so it is the baseline until the next export.`;return renderRunes()}rmsg=`Loaded the export from ${fmtTs(s.ts)}. It is now the current record; the one before it is the baseline.`;renderRunes()}
async function pickFolder(){if(!window.showDirectoryPicker){rmsg='This browser cannot open folders. Use "Load a file" instead (Chrome and Edge can open folders).';return renderRunes()}
  try{const h=await window.showDirectoryPicker({id:'swex',mode:'read'});await IDB.set('dir',h);await loadLatest(h)}catch(e){if(e.name!=='AbortError'){rmsg='Could not open that folder here. Use "Load a file" instead.';renderRunes()}}}
async function loadLatest(h){h=h||await IDB.get('dir');if(!h)return pickFolder();
  try{if((await h.queryPermission({mode:'read'}))!=='granted'&&(await h.requestPermission({mode:'read'}))!=='granted'){rmsg='Folder access was not allowed.';return renderRunes()}
    let best=null;for await(const [n,f] of h.entries()){if(f.kind!=='file'||!/\.json$/i.test(n))continue;const file=await f.getFile();if(!best||file.lastModified>best.lastModified)best=file}
    if(!best){rmsg='No export (.json) found in that folder.';return renderRunes()}
    await ingest(await best.text(),best.name)}catch(e){rmsg='Could not read the folder ('+e.message+'). Try "Choose folder" again or "Load a file".';renderRunes()}}
function loadFile(){const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=async()=>{const f=i.files[0];if(f)await ingest(await f.text(),f.name)};i.click()}

// ---- roadmap analysis ----
function analyze(){if(HIST.length<2)return null;const cur=HIST[HIST.length-1],base=HIST[HIST.length-2];
  const B=new Map(base.runes.map(r=>[r[0],r]));const C=new Map(cur.runes.map(r=>[r[0],r]));const items=[];
  for(const r of cur.runes){const b=B.get(r[0]);if(!b)continue;
    const leveled=r[6]>b[6];const subsChanged=JSON.stringify(r[9])!==JSON.stringify(b[9]);if(!leveled&&!subsChanged)continue;
    const w=wFor(r[0]);const rolls=Math.max(0,Math.min(4,Math.floor(Math.min(r[6],12)/3))-Math.min(4,Math.floor(Math.min(b[6],12)/3)));
    const changes=r[9].map(s=>{const o=b[9].find(x=>x[0]===s[0]);const dv=(s[1]+(s[3]||0))-(o?o[1]+(o[3]||0):0);return {t:s[0],v:s[1]+(s[3]||0),dv,isNew:!o,gem:s[2],grind:s[3]||0}});
    let q=0;changes.forEach(c=>{if(c.dv>0)q+=(w[c.t]||0)*c.dv/ROLLMAX[c.t]});const per=rolls?q/rolls:null;
    let status=per==null?'info':per>=.75?'good':per>=.4?'mixed':'bad';
    const tags=[];const p=RD.plan[r[0]];if(p)tags.push(['plan','Plan rune for '+p[0]]);
    const cd=RD.cand[r[0]];let vs=null;if(cd){const other=C.get(cd[1]);const ws=RD.plan[cd[1]]?RD.plan[cd[1]][1]:w;const a=wscore(r,ws),o=other?wscore(other,ws):null;vs={mon:cd[0],ok:o!=null&&a>=o,a,o};tags.push(['cand','Candidate for '+cd[0]])}
    if(RD.prom.includes(r[0]))tags.push(['prom','Promising rune']);
    if(vs&&r[6]>=12)status=vs.ok?'good':'bad';
    items.push({r,b,rolls,changes,per,status,tags,vs,w,todo:Math.max(0,4-Math.floor(Math.min(r[6],12)/3))})}
  const ord={bad:0,mixed:1,good:2,info:3};items.sort((a,b)=>ord[a.status]-ord[b.status]||b.rolls-a.rolls);return {cur,base,items}}
function craftFor(r,kind){// kind 'gem'|'grind' -> matching craft items in current snapshot
  const cur=HIST[HIST.length-1];const anc=r[3]>10;const types=kind==='gem'?(anc?[6,4]:[2,4]):(anc?[5,3]:[1,3]);const out={};
  (cur.craft||[]).forEach(([ty,id,n])=>{if(!types.includes(ty))return;const set=Math.floor(id/10000),stat=Math.floor(id/100)%100,gr=id%100;if(set!==99&&set!==r[1])return;const k=stat+'|'+gr+'|'+(set===99?'any':'set');out[k]=(out[k]||0)+n});
  return Object.entries(out).map(([k,n])=>{const [t,g,s]=k.split('|');return {t:+t,g:+g,any:s==='any',n}})}
function advice(it){const r=it.r,w=it.w;const a=[];if(r[6]<12)return [`${it.todo} roll${it.todo>1?'s':''} still to come (next at +${Math.min(12,(Math.floor(r[6]/3)+1)*3)}).`];
  const hasGem=r[9].some(s=>s[2]);const mainT=r[7][0];const present=new Set(r[9].map(s=>s[0]).concat(r[8]?[r[8][0]]:[]).concat([mainT]));
  const worst=r[9].map(s=>({t:s[0],sc:(w[s[0]]||0)*(s[1]+(s[3]||0))/ROLLMAX[s[0]],gem:s[2]})).sort((x,y)=>x.sc-y.sc)[0];
  if(worst&&(w[worst.t]||0)<.5){const gems=hasGem?[]:craftFor(r,'gem').filter(g=>!present.has(g.t)&&(w[g.t]||0)>=1).sort((x,y)=>(y.g%10)-(x.g%10)||(w[y.t]||0)-(w[x.t]||0)).slice(0,3);
    a.push(`${RST[worst.t]} is dead weight here. ${hasGem?'This rune already has a gemmed substat, so':'Swap it with an Enchanted Gem'}${hasGem?' only a Conversion Stone can change it':gems.length?` (you have: ${gems.map(g=>`${runeQ(g.g)} ${RST[g.t]}${g.any?' immemorial':''} ×${g.n}`).join(', ')})`:' (no matching gem on hand)'}, or use a Conversion Stone if you have one for a better stat.`)}
  const grindable=[1,2,3,4,5,6,8];const g=r[9].filter(s=>grindable.includes(s[0])&&(w[s[0]]||0)>=1).map(s=>{const maxG=(GRIND[s[0]]&&GRIND[s[0]].range[5])?GRIND[s[0]].range[5].max:0;return {t:s[0],room:maxG-(s[3]||0),have:craftFor(r,'grind').filter(c=>c.t===s[0])}}).filter(x=>x.room>0);
  g.forEach(x=>{const n=x.have.reduce((s,c)=>s+c.n,0);a.push(`Grind ${RST[x.t]}: up to +${x.room} more${n?` — you have ${x.have.map(c=>`${runeQ(c.g)}${c.any?' immemorial':''} ×${c.n}`).join(', ')}`:' (no matching grindstone on hand)'}.`)});
  const best=r[9].map(s=>({t:s[0],sc:(w[s[0]]||0)})).sort((x,y)=>y.sc-x.sc)[0];if(best&&best.sc>=1&&it.status!=='good')a.push(`Amplify ${RST[best.t]} if you want to push its best stat further.`);
  if(!a.length)a.push('Nothing to fix. This one rolled where it should.');return a}

// ---- overview ----
function overview(){const cur=HIST[HIST.length-1];const R=cur.runes;const inPlan=id=>RD.plan[id]||RD.cand[id]||RD.prom.includes(id);
  const bySet={},bySlot={},grNow={},grDrop={},lvB={'+15':0,'+12 to +14':0,'+1 to +11':0,'+0':0};let spd={10:0,15:0,20:0,25:0},spdMain=0;
  R.forEach(r=>{bySet[r[1]]=(bySet[r[1]]||0)+1;bySlot[r[2]]=(bySlot[r[2]]||0)+1;grNow[runeQ(r[4])]=(grNow[runeQ(r[4])]||0)+1;grDrop[runeQ(r[5]||r[4])]=(grDrop[runeQ(r[5]||r[4])]||0)+1;
    lvB[r[6]>=15?'+15':r[6]>=12?'+12 to +14':r[6]>0?'+1 to +11':'+0']++;const sp=r[9].filter(s=>s[0]===8).reduce((a,s)=>a+s[1]+(s[3]||0),0)+(r[8]&&r[8][0]===8?r[8][1]:0);[10,15,20,25].forEach(k=>{if(sp>=k)spd[k]++});if(r[2]===2&&r[7][0]===8)spdMain++});
  const sell=R.filter(r=>r[4]%10<5&&!inPlan(r[0]));const top=R.map(r=>({r,e:effOf(r)})).sort((a,b)=>b.e[0]-a.e[0]).slice(0,25);
  const bar=(obj,lab)=>{const mx=Math.max(...Object.values(obj),1);return Object.entries(obj).map(([k,v])=>`<div class="rbar"><span>${lab?lab(k):esc(k)}</span><span class="track"><span class="fill" style="width:${v/mx*100}%;background:var(--accent)"></span></span><span>${v}</span></div>`).join('')};
  const gord=o=>Object.fromEntries(['Legend','Hero','Rare','Magic','Normal'].filter(k=>o[k]).map(k=>[k,o[k]]));
  const rl=r=>`<div class="rlrow"><img src="${RI[RSETS[r[1]]]||''}" alt=""><b>${esc(RSETS[r[1]])} ${r[2]}</b><span>${runeQ(r[4])} +${r[6]} · ${sv(r[7][0],r[7][1])}</span><span class="note">${r[9].map(s=>sv(s[0],s[1]+(s[3]||0))).join(', ')}</span><span class="note">${esc(r[10])}</span></div>`;
  const crafts={};(cur.craft||[]).forEach(([ty,id,n])=>{const k=['','Grindstone','Enchanted Gem','Immemorial Grindstone','Immemorial Gem','Ancient Grindstone','Ancient Gem'][ty]||'Other';const g=runeQ(id%100);(crafts[k]=crafts[k]||{})[g]=((crafts[k]||{})[g]||0)+n});
  return `<div class="ov">
   <section><h4>Totals · ${R.length.toLocaleString()} runes</h4>${bar(Object.fromEntries(Object.entries(lvB)))}</section>
   <section><h4>Grade now</h4>${bar(gord(grNow))}<h4>Grade it dropped at</h4>${bar(gord(grDrop))}</section>
   <section><h4>By slot</h4>${bar(bySlot,k=>'Slot '+k)}</section>
   <section><h4>By set</h4><div class="setgrid">${Object.entries(bySet).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<span><img src="${RI[RSETS[k]]||''}" alt="">${esc(RSETS[k])}<b>${v}</b></span>`).join('')}</div></section>
   <section><h4>Speed substats</h4><div class="kv">${[10,15,20,25].map(k=>`<div>SPD ${k}+<b>${spd[k]}</b></div>`).join('')}</div><p class="note">Slot 2 runes with a Speed main stat: <b>${spdMain}</b></p></section>
   <section><h4>Crafting materials</h4>${Object.entries(crafts).map(([k,g])=>`<p class="note" style="margin:4px 0"><b style="color:var(--fg)">${k}</b>: ${Object.entries(g).map(([q,n])=>q+' ×'+n).join(', ')}</p>`).join('')||'<p class="note">None in this export.</p>'}</section>
   <section class="wide"><h4>Sell candidates · ${sell.length}</h4><p class="note">Below Legendary now and not used by any plan or watch list.</p><details><summary class="btn" style="display:inline-block;margin-top:6px">Show the list</summary><div class="rl">${sell.map(rl).join('')}</div></details></section>
   <section class="wide"><h4>Top 25 by efficiency</h4><div class="rl">${top.map(({r,e})=>rl(r).replace('</b>',`</b><span class="eff">${e[0].toFixed(1)}%${e[1]>e[0]+.05?` → ${e[1].toFixed(1)}% max`:''}</span>`)).join('')}</div></section></div>`}

function rcard(it,i){const r=it.r,b=it.b;const st={good:['On track','var(--good)'],mixed:['Mixed','var(--mid)'],bad:['Off track','var(--low)'],info:['Changed','var(--muted)']}[it.status];
  const tagH=it.tags.map(([k,l])=>`<span class="rtag ${k}">${esc(l)}</span>`).join('');
  const subsB=b[9].map(s=>`<div>${sv(s[0],s[1]+(s[3]||0))}</div>`).join('');
  const subsC=it.changes.map(c=>`<div>${sv(c.t,c.v)}${c.dv>0?` <em>+${c.dv}${c.isNew?' new':''}</em>`:''}${c.gem?' <span class="gem">◆</span>':''}</div>`).join('');
  return `<article class="rmcard" id="rm${i}" style="--sc:${st[1]}"><header><img src="${RI[RSETS[r[1]]]||''}" alt=""><div><h3>${esc(RSETS[r[1]])} ${r[2]} <span class="note">${runeQ(r[4])}${r[3]>10?' · Ancient':''} · ${sv(r[7][0],r[7][1])}</span></h3>
   <div class="note">+${b[6]} → <b style="color:var(--fg)">+${r[6]}</b> · ${it.rolls} roll${it.rolls===1?'':'s'} · on ${esc(r[10])}</div></div><span class="rstat">${st[0]}</span></header>
   ${tagH?`<div style="margin:6px 0">${tagH}</div>`:''}
   <div class="rmcols"><div><h5>Baseline</h5>${b[8]?`<div class="inn">${sv(b[8][0],b[8][1])}</div>`:''}${subsB}</div><div><h5>Now</h5>${r[8]?`<div class="inn">${sv(r[8][0],r[8][1])}</div>`:''}${subsC}</div></div>
   ${it.vs?`<p class="note" style="margin:6px 0 0">${it.vs.o==null?'The rune it was meant to replace is gone from the export.':r[6]<12?'Compared with the rune it would replace: still rolling.':it.vs.ok?`<b style="color:var(--good)">Beats the rune it would replace for ${esc(it.vs.mon)}.</b>`:`<b style="color:var(--low)">Falls short of the rune it would replace for ${esc(it.vs.mon)}.</b>`}</p>`:''}
   <ul class="adv">${advice(it).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></article>`}

let LASTA=null;
function renderRunes(){const A=analyze();LASTA=A;const cur=HIST[HIST.length-1],base=HIST.length>1?HIST[HIST.length-2]:null;
  const items=A?A.items.filter(it=>rfilter==='all'||it.tags.length):[];
  const cnt=s=>items.filter(i=>i.status===s).length;
  $('runesView').innerHTML=`<div class="panel rload"><div class="rlrowtop"><div>${accounts().length>1?`<select id="acct" class="dq" style="min-width:0;flex:none;margin-right:8px">${accounts().map(a=>`<option value="${a.wiz}"${a.wiz===ACTIVE?' selected':''}>${esc(a.wname||('Account '+a.wiz))}</option>`).join('')}</select>`:`<b>${esc(cur.wname||'')}</b>${cur.wname?' · ':''}`}<b>Baseline:</b> ${base?fmtTs(base.ts):'none yet'} &nbsp;·&nbsp; <b>Current:</b> ${fmtTs(cur.ts)} <span class="note">(${HIST.length} record${HIST.length>1?'s':''})</span></div>
     <div class="rbtns"><button class="btn primary" id="rlLatest">Load latest export</button><button class="btn" id="rlFolder">Choose folder</button><button class="btn" id="rlFile">Load a file</button></div></div>
     ${rmsg?`<p class="note" style="margin:8px 0 0;color:var(--fg)">${esc(rmsg)}</p>`:''}
     <p class="note" style="margin:6px 0 0">Each new export becomes the current record and the one before it becomes the baseline. Exports you load here are remembered in this browser.</p></div>
   <div class="ptabs" role="tablist" style="max-width:620px"><button role="tab" data-r="roadmap" aria-selected="${rtab==='roadmap'}">Roadmap</button><button role="tab" data-r="builder" aria-selected="${rtab==='builder'}">Builder</button><button role="tab" data-r="db" aria-selected="${rtab==='db'}">Database</button><button role="tab" data-r="overview" aria-selected="${rtab==='overview'}">Overview</button></div>
   ${rtab==='builder'?bldHTML():rtab==='db'?dbHTML():rtab==='overview'?overview():myRoadmaps()+(!A?`<h2 class="rsec">Leveled runes</h2><div class="panel" style="margin-top:8px"><h3 style="margin:0 0 6px;font-family:var(--display)">No progression yet</h3><p class="note">The baseline is your export from ${fmtTs(cur.ts)}. Power up runes in the game, export again, then press <b>Load latest export</b>. Every rune that gained levels shows up here with its new rolls.</p>
       ${isHome()?`<p class="note">Watching: ${Object.keys(RD.plan).length} plan runes, ${Object.keys(RD.cand).length} candidates and ${RD.prom.length} promising runes, plus any other rune you level.</p>`:''}</div>`
   :`<h2 class="rsec">Leveled runes</h2><div class="rmhead"><span class="note">${items.length} rune${items.length===1?'':'s'} changed · <b style="color:var(--low)">${cnt('bad')} off track</b> · <b style="color:var(--mid)">${cnt('mixed')} mixed</b> · <b style="color:var(--good)">${cnt('good')} on track</b></span>
       <span class="seg"><button data-f="all" aria-pressed="${rfilter==='all'}">All leveled</button><button data-f="watch" aria-pressed="${rfilter==='watch'}">Watch list only</button></span></div>
     <div class="rmgrid">${items.map(rcard).join('')||'<p class="note">Nothing here for this filter.</p>'}</div>`)}`;
  $('runesView').querySelectorAll('.ptabs button').forEach(b=>b.onclick=()=>{rtab=b.dataset.r;try{localStorage.setItem('box-rtab',rtab)}catch(e){}renderRunes()});
  $('runesView').querySelectorAll('.seg button').forEach(b=>b.onclick=()=>{rfilter=b.dataset.f;try{localStorage.setItem('box-rfilter',rfilter)}catch(e){}renderRunes()});
  const ac=$('acct');if(ac)ac.onchange=async()=>{ACTIVE=+ac.value;try{await IDB.set('active',ACTIVE)}catch(e){}pickHist();rmsg='';renderRunes()};
  $('rlLatest').onclick=()=>{rmsg='';loadLatest()};$('rlFolder').onclick=()=>{rmsg='';pickFolder()};$('rlFile').onclick=()=>{rmsg='';loadFile()};
  // right column list
  if(rtab==='db'){dbBind();return}
  if(rtab==='builder'){bldBind();return}
  rmBind();const nb=$('rmNew');if(nb)nb.onclick=()=>{rtab='builder';WZ={step:1,uid:null,mode:null,sets:[0,0],targets:{},mains:{2:0,4:0,6:0},prio:[],pick:{},q:'',swap:null};renderRunes()};
  $('runeList').innerHTML=(A&&rtab==='roadmap'?items.map((it,i)=>{const r=it.r;const c={good:'var(--good)',mixed:'var(--mid)',bad:'var(--low)',info:'var(--muted)'}[it.status];
     return `<button class="card" data-i="${i}" style="--c:${c}"><span class="pic"><img src="${RI[RSETS[r[1]]]||''}" alt="" width="40" height="40" style="width:40px;height:40px"></span><span class="info"><span class="name">${esc(RSETS[r[1]])} ${r[2]}</span><span class="sub">+${it.b[6]} → +${r[6]} · ${sv(r[7][0],r[7][1])}</span><span class="own" style="color:${c}">${{good:'On track',mixed:'Mixed',bad:'Off track',info:'Changed'}[it.status]}</span></span></button>`}).join('')
     :`<p class="note" style="padding:4px">${rtab==='overview'?'Switch to Roadmap to list the runes that changed.':'Leveled runes will be listed here after you load a newer export.'}</p>`);
  $('runeList').querySelectorAll('.card').forEach(b=>b.onclick=()=>{const el=$('rm'+b.dataset.i);if(el){el.scrollIntoView({block:'nearest',behavior:'smooth'});$('runesView').querySelectorAll('.rmcard').forEach(x=>x.classList.toggle('hl',x===el))}$('runeList').querySelectorAll('.card').forEach(x=>x.setAttribute('aria-current',x===b))});
}

/* ===== Rune database ===== */
const DBK='box-rdb';
let DB={sets:[],slots:[],mains:[],subs:[],subMin:{},inn:[],grade:'',drop:'',lv:'',where:'',anc:false,sort:'eff',q:'',lim:120};
try{const v=JSON.parse(localStorage.getItem(DBK)||'null');if(v)DB=Object.assign(DB,v,{lim:120})}catch(e){}
let dbSel=null;
const saveDB=()=>{try{localStorage.setItem(DBK,JSON.stringify(DB))}catch(e){}};
const STATS=[8,2,4,6,9,10,11,12,1,3,5];
const subVal=(r,t)=>{let v=0;r[9].forEach(s=>{if(s[0]===t)v+=s[1]+(s[3]||0)});if(r[8]&&r[8][0]===t)v+=r[8][1];return v};
function dbRows(){const cur=HIST[HIST.length-1];const q=DB.q.trim().toLowerCase();
  let R=cur.runes.filter(r=>{
    if(DB.sets.length&&!DB.sets.includes(r[1]))return false;
    if(DB.slots.length&&!DB.slots.includes(r[2]))return false;
    if(DB.mains.length&&!DB.mains.includes(r[7][0]))return false;
    for(const t of DB.subs){const v=r[9].some(s=>s[0]===t)?subVal(r,t):0;if(!r[9].some(s=>s[0]===t))return false;if(DB.subMin[t]&&v<DB.subMin[t])return false}
    if(DB.inn.length&&!(r[8]&&DB.inn.includes(r[8][0])))return false;
    if(DB.grade&&runeQ(r[4])!==DB.grade)return false;
    if(DB.drop&&runeQ(r[5]||r[4])!==DB.drop)return false;
    if(DB.lv==='15'&&r[6]<15)return false;if(DB.lv==='12'&&(r[6]<12||r[6]>14))return false;if(DB.lv==='low'&&(r[6]<1||r[6]>11))return false;if(DB.lv==='0'&&r[6]!==0)return false;
    if(DB.where==='inv'&&r[10]!=='Inventory')return false;if(DB.where==='eq'&&r[10]==='Inventory')return false;
    if(DB.anc&&r[3]<=10)return false;
    if(q&&!r[10].toLowerCase().includes(q))return false;return true});
  const key={eff:r=>-effOf(r)[0],max:r=>-effOf(r)[1],spd:r=>-subVal(r,8),lv:r=>-r[6]-effOf(r)[0]/1000,sub:r=>-DB.subs.reduce((a,t)=>a+subVal(r,t)/ROLLMAX[t],0)}[DB.sort]||(r=>0);
  return R.map(r=>[key(r),r]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
function chipRow(key,opts){return opts.map(([v,l,ic])=>`<button class="dchip" data-k="${key}" data-v="${v}" aria-pressed="${DB[key].includes(v)}">${ic?`<img src="${ic}" alt="">`:''}${l}</button>`).join('')}
function tile(r){const e=effOf(r);const g=GR[r[4]%10]||GR[5];return `<button class="rtile${dbSel===r[0]?' on':''}" data-id="${r[0]}" style="--g:${g}">
  <span class="rhex"><img src="${RI[RSETS[r[1]]]||''}" alt=""><i>${r[2]}</i></span>
  <span class="rtx"><b>+${r[6]} ${esc(RSETS[r[1]])}</b><span class="rm">${sv(r[7][0],r[7][1])}</span>
  <span class="rs">${r[8]?`<em>${sv(r[8][0],r[8][1])}</em> · `:''}${r[9].map(s=>`<span${DB.subs.includes(s[0])?' class="hit"':''}>${sv(s[0],s[1]+(s[3]||0))}</span>`).join(' · ')}</span>
  <span class="rl2">${e[0].toFixed(0)}%${e[1]>e[0]+.05?`→${e[1].toFixed(0)}%`:''} · ${esc(r[10])}</span></span></button>`}
function dbHTML(){const rows=dbRows();const setIds=Object.keys(RSETS).map(Number).filter(id=>HIST[HIST.length-1].runes.some(r=>r[1]===id));
  const sel=(k,opts)=>`<select data-s="${k}">${opts.map(([v,l])=>`<option value="${v}"${DB[k]===v?' selected':''}>${l}</option>`).join('')}</select>`;
  return `<div class="dbf panel">
   <div class="dbrow"><span class="dbl">Set</span><div class="dbc">${chipRow('sets',setIds.map(id=>[id,esc(RSETS[id]),RI[RSETS[id]]]))}</div></div>
   <div class="dbrow"><span class="dbl">Slot</span><div class="dbc">${chipRow('slots',[1,2,3,4,5,6].map(n=>[n,'Slot '+n]))}</div></div>
   <div class="dbrow"><span class="dbl">Main stat</span><div class="dbc">${chipRow('mains',STATS.map(t=>[t,RST[t]]))}</div></div>
   <div class="dbrow"><span class="dbl">Substats</span><div class="dbc">${chipRow('subs',STATS.map(t=>[t,RST[t]]))}</div></div>
   ${DB.subs.length?`<div class="dbrow"><span class="dbl">At least</span><div class="dbc">${DB.subs.map(t=>`<label class="dmin">${RST[t]} ≥ <input type="number" min="0" step="1" data-min="${t}" value="${DB.subMin[t]||''}" placeholder="any"></label>`).join('')}</div></div>`:''}
   <div class="dbrow"><span class="dbl">Innate</span><div class="dbc">${chipRow('inn',STATS.map(t=>[t,RST[t]]))}</div></div>
   <div class="dbrow"><span class="dbl">More</span><div class="dbc">
     ${sel('grade',[['','Grade now: any'],['Legend','Legend'],['Hero','Hero'],['Rare','Rare'],['Magic','Magic']])}
     ${sel('drop',[['','Dropped as: any'],['Legend','Dropped Legend'],['Hero','Dropped Hero'],['Rare','Dropped Rare'],['Magic','Dropped Magic'],['Normal','Dropped Normal']])}
     ${sel('lv',[['','Level: any'],['15','+15'],['12','+12 to +14'],['low','+1 to +11'],['0','+0']])}
     ${sel('where',[['','Anywhere'],['inv','Rune inventory'],['eq','Equipped']])}
     <label class="dmin"><input type="checkbox" data-c="anc"${DB.anc?' checked':''}> Ancient only</label>
     <input type="search" class="dq" data-q placeholder="Equipped on… (monster name)" value="${esc(DB.q)}">
   </div></div>
   <div class="dbrow dbfoot"><span class="note"><b style="color:var(--fg)">${rows.length.toLocaleString()}</b> runes match</span>
     ${sel('sort',[['eff','Sort: efficiency'],['max','Sort: max efficiency'],['spd','Sort: speed substat'],['sub','Sort: picked substats'],['lv','Sort: level']])}
     <button class="btn" id="dbClear">Clear filters</button></div></div>
   <div class="rtiles">${rows.slice(0,DB.lim).map(tile).join('')}</div>
   ${rows.length>DB.lim?`<p style="text-align:center"><button class="btn" id="dbMore">Show ${Math.min(120,rows.length-DB.lim)} more</button></p>`:''}`}
function dbDetail(){const cur=HIST[HIST.length-1];const r=dbSel&&cur.runes.find(x=>x[0]===dbSel);
  if(!r){$('runeList').innerHTML='<p class="note" style="padding:4px">Click a rune to see it here.</p>';return}
  const e=effOf(r);const w=RD.plan[r[0]];const c=RD.cand[r[0]];
  $('runeList').innerHTML=`<div class="rc rdd"><div class="rd" style="--g:${GR[r[4]%10]||GR[5]}"><div class="rh"><img src="${RI[RSETS[r[1]]]||''}" alt=""><span class="mini">${r[2]}</span><span class="rt">+${r[6]} ${esc(RSETS[r[1]])} Rune</span><span class="sr">${'★'.repeat(r[3]%10)}</span></div>
   <div class="main">${sv(r[7][0],r[7][1])}</div>${r[8]?`<div class="inn">${sv(r[8][0],r[8][1])}</div>`:''}
   ${r[9].map(q=>`<div>${sv(q[0],q[1]+(q[3]||0))}${q[3]?` <span class="gr">(+${q[3]} grind)</span>`:''}${q[2]?' <span class="gem">◆</span>':''}</div>`).join('')}
   <div class="from">${runeQ(r[4])}${(r[5]%10)!==(r[4]%10)?` (dropped ${runeQ(r[5])})`:''}${r[3]>10?' · Ancient':''}<br>Efficiency ${e[0].toFixed(1)}%${e[1]>e[0]+.05?` · max ${e[1].toFixed(1)}%`:''}<br>On: <b>${esc(r[10])}</b>${w?`<br>Plan: goes to <b>${esc(w[0])}</b>`:''}${c?`<br>Candidate for <b>${esc(c[0])}</b>`:''}</div></div></div>`}
function dbBind(){const v=$('runesView');
  v.querySelectorAll('.dchip').forEach(b=>b.onclick=()=>{const k=b.dataset.k,val=+b.dataset.v;const a=DB[k];const i=a.indexOf(val);i<0?a.push(val):a.splice(i,1);if(k==='subs'&&i>=0)delete DB.subMin[val];DB.lim=120;saveDB();renderRunes()});
  v.querySelectorAll('select[data-s]').forEach(x=>x.onchange=()=>{DB[x.dataset.s]=x.value;DB.lim=120;saveDB();renderRunes()});
  v.querySelectorAll('input[data-min]').forEach(x=>x.onchange=()=>{const n=+x.value;if(n>0)DB.subMin[x.dataset.min]=n;else delete DB.subMin[x.dataset.min];saveDB();renderRunes()});
  const ac=v.querySelector('input[data-c=anc]');if(ac)ac.onchange=()=>{DB.anc=ac.checked;saveDB();renderRunes()};
  const dq=v.querySelector('input[data-q]');if(dq){dq.onchange=()=>{DB.q=dq.value;saveDB();renderRunes()}}
  const cl=$('dbClear');if(cl)cl.onclick=()=>{DB={sets:[],slots:[],mains:[],subs:[],subMin:{},inn:[],grade:'',drop:'',lv:'',where:'',anc:false,sort:'eff',q:'',lim:120};saveDB();renderRunes()};
  const mo=$('dbMore');if(mo)mo.onclick=()=>{DB.lim+=120;renderRunes()};
  v.querySelectorAll('.rtile').forEach(b=>b.onclick=()=>{dbSel=+b.dataset.id;v.querySelectorAll('.rtile').forEach(x=>x.classList.toggle('on',x===b));dbDetail()});
  dbDetail()}

function myRoadmaps(){return `<div class="rmhead" style="margin-top:14px"><h2 class="rsec" style="margin:0">My roadmaps</h2><span class="rbtns"><span class="note">${esc(rmSync)}</span><button class="btn primary" id="rmNew">New roadmap</button></span></div>
  ${myRMS().length?`<div class="rmbiggrid">${myRMS().sort((a,b)=>b.updated-a.updated).map(rmCard).join('')}</div>`:'<div class="panel"><p class="note" style="margin:0">No roadmaps yet. Press <b>New roadmap</b> to build one for a monster.</p></div>'}`}

const myRMS=()=>RMS.filter(rm=>(rm.wiz||RD.snaps[0].wiz)===ACTIVE);
