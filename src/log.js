/* ===== Alerts log: new-rune suggestions + new 4★+ monsters ===== */
let LOG=[];let LGsel=null;const LGopen=new Set();let prevView='box';
const lgKey=()=>'log_'+__BOOT.active;
async function lgSave(){try{await BIDB.set(lgKey(),LOG)}catch(e){}lgDot()}
function lgDot(){const d=$('bellDot');if(d)d.hidden=!LOG.some(x=>!x.read)}
// Score a member's full rune set against its targets (same scoring the optimizer uses)
function mbScorer(mb){const u=unitById(mb.uid);if(!u)return null;const b=baseOf(u);const tg=mb.targets||{};let keys=Object.keys(tg).filter(k=>tg[k]>0);
  if(!keys.length){keys=['spd'];[2,4,6].forEach(s=>{const k=SK2[mb.mains[s]];if(k&&!keys.includes(k))keys.push(k)})}
  const score=st=>{let p=0,miss=0;for(const k of keys){const n=NORM[k](b);if(tg[k]>0){if(st[k]>=tg[k])p+=Math.min(st[k]-tg[k],n*3)/n*.25;else miss+=(tg[k]-st[k])/n}}p+=keys.reduce((a,k)=>a+(st[k]-b[k])/NORM[k](b),0)*.05;return p-miss*10};
  return {b,keys,score}}
async function logInit(){try{LOG=(await BIDB.get(lgKey()))||[]}catch(e){LOG=[]}
  if(HIST.length>=2){const cur=HIST[HIST.length-1],prev=HIST[HIST.length-2];let done=null;try{done=await BIDB.get('logdone_'+__BOOT.active)}catch(e){}
    if(done!==cur.ts){const add=logScan(prev,cur);LOG=add.concat(LOG);try{await BIDB.set('logdone_'+__BOOT.active,cur.ts)}catch(e){}await lgSave()}}
  lgDot();setTimeout(duCheck,1500);const b=$('hdrBell');if(b)b.onclick=()=>{if(view==='log')setView(prevView||'box');else{prevView=view;setView('log')}}}
function logScan(prev,cur){const out=[];const old=new Set(prev.runes.map(r=>r[0]));const PV=new Map(prev.runes.map(r=>[r[0],r]));
  // new drops plus any rune that changed since the last export (powered up, new rolls, stones applied)
  const fresh=cur.runes.filter(r=>{const p=PV.get(r[0]);return !p||p[6]!==r[6]||JSON.stringify(p[9])!==JSON.stringify(r[9])});const R=new Map(cur.runes.map(r=>[r[0],r]));const id=()=>'l'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  // rune suggestions
  // every planned rune is spoken for; only unplanned new/updated runes are offered, each one to the single monster it helps most
  const planned=new Set();RMS.forEach(rm=>rm.members.forEach(mb=>Object.values(mb.runes||{}).forEach(id=>planned.add(id))));
  const pool=fresh.filter(r=>!planned.has(r[0])&&r[4]%10>=5);const C=[];
  if(pool.length)RMS.forEach(rm=>rm.members.forEach(mb=>{const sc=mbScorer(mb);if(!sc)return;const plan=[1,2,3,4,5,6].map(s=>planRune(mb,s,R));const base=sc.score(totals(sc.b,plan.filter(Boolean),true));
    for(let s=1;s<=6;s++){const P=plan[s-1];
      pool.forEach(r=>{if(r[2]!==s)return;if(s%2===0&&mb.mains&&mb.mains[s]&&r[7][0]!==mb.mains[s])return;
        if(P){if(r[1]!==P[1])return}else{const sets=(mb.sets||[]).filter(Boolean);if(sets.length&&!sets.includes(r[1]))return}
        const t=plan.slice();t[s-1]=r;const nt=totals(sc.b,t.filter(Boolean),true);const g=sc.score(nt)-base;if(g<=.15)return;
        // never trade away speed the turn order needs, or a target that's already met
        const ot=totals(sc.b,plan.filter(Boolean),true);const aim=Math.max(mb.spdAim||0,(mb.targets||{}).spd||0);if((aim||mb.team)&&nt.spd<ot.spd&&nt.spd<Math.max(aim,ot.spd))return;
        if(Object.entries(mb.targets||{}).some(([k,v])=>v>0&&ot[k]>=v&&nt[k]<v))return;C.push({rm,mb,s,r,P,g,plan})})}}));
  C.sort((a,b)=>b.g-a.g);const usedR=new Set(),usedS=new Set();
  C.forEach(c=>{const k=c.rm.id+'|'+c.mb.uid+'|'+c.s;if(usedR.has(c.r[0])||usedS.has(k))return;usedR.add(c.r[0]);usedS.add(k);const sc=mbScorer(c.mb);const u=unitById(c.mb.uid);const t=c.plan.slice();t[c.s-1]=c.r;
    const a=totals(sc.b,c.plan.filter(Boolean),true),bb=totals(sc.b,t.filter(Boolean),true);const diff=TSTATS.map(([k,l])=>[l,bb[k]-a[k]]).filter(x=>x[1]);
    out.push({id:id(),kind:'rune',ts:cur.ts,read:false,star:false,status:'open',title:`${uname(u)}: ${old.has(c.r[0])?'an upgraded':'a new'} ${RSETS[c.r[1]]} rune could beat slot ${c.s}`,rm:c.rm.id,rmName:c.rm.name,uid:c.mb.uid,slot:c.s,newId:c.r[0],oldId:c.P?c.P[0]:null,diff})});
  // runes in a roadmap that reached +15 since the last export while their monster is still short: suggest stones
  const PR=new Map(prev.runes.map(r=>[r[0],r]));const SP=stonePoolFresh(null);
  RMS.forEach(rm=>rm.members.forEach(mb0=>{const mb=Object.assign({},mb0,{stones:Object.assign({},mb0.stones||{})});[1,2,3,4,5,6].forEach(s=>{const r=R.get(mb.runes[s]);const p=PR.get(mb.runes[s]);if(!r||r[6]<15||(p&&p[6]>=15))return;if((mb.stones||{})[s]&&mb.stones[s].length)return;
    const sg=stoneSuggest(mb,s,SP);if(!sg)return;stoneTake(SP,sg.uses);mb.stones[s]=sg.uses;const u=unitById(mb.uid);const sh=Object.keys(sg.short).map(k=>(TSTATS.find(x=>x[0]===k)||[k,k])[1]).join(', ');
    out.push({id:id(),kind:'stone',ts:cur.ts,read:false,star:false,status:'open',title:`${RSETS[r[1]]} ${s} on ${uname(u)} hit +15 but ${uname(u)} is still short on ${sh}: stone suggestion`,rm:rm.id,rmName:rm.name,uid:mb.uid,slot:s,runeId:r[0],uses:sg.uses,short:sg.short})})}));
  // new 4★+ monsters
  const oldU=new Set(prev.units.map(u=>u[0]));const RW=new Map((cur.raw||[]).map(x=>[x[0],x]));const isUnk=u=>{const w=RW.get(u[0]);return !!w&&!mbMatch({mid:w[1],cls:w[2],lvl:w[3],hp:w[4],atk:w[5],def:w[6],spd:w[7],cr:w[8],cd:w[9],res:w[10],acc:w[11]})};
  cur.units.filter(u=>!oldU.has(u[0])&&isUnk(u)).forEach(u=>out.push({id:id(),kind:'unk',ts:cur.ts,read:false,star:false,title:`Unknown monster loaded: ${EL5[u[13]]} ${u[3]}★ (game ID ${u[1]})`,uid:u[0]}));
  cur.units.filter(u=>!oldU.has(u[0])&&u[3]>=4&&!isUnk(u)).forEach(u=>out.push({id:id(),kind:'mon',ts:cur.ts,read:false,star:false,title:`New ${u[3]}★ monster: ${uname(u)}`,uid:u[0]}));
  return out}
const lgSugFor=(rmId,uid,slot)=>LOG.filter(x=>(x.kind==='rune'||x.kind==='stone')&&x.status==='open'&&x.rm===rmId&&x.uid===uid&&x.slot===slot);
function lgRuneLine(r){return r?`<span class="lgrune"><img src="${RI[RSETS[r[1]]]||''}" alt=""><b>${esc(RSETS[r[1]])} ${r[2]}</b> +${r[6]} · ${sv(r[7][0],r[7][1])}<span class="note">${r[9].map(x=>sv(x[0],x[1]+(x[3]||0))).join(' · ')}</span></span>`:'<span class="note">No rune planned</span>'}
function lgBody(x){const R=cur_().runes;if(x.kind==='stone'){const st={open:'',swapped:'Applied',ignored:'Ignored'}[x.status]||'';const sh=Object.entries(x.short||{}).map(([k,v])=>`<span class="bad">${(TSTATS.find(y=>y[0]===k)||[k,k])[1]} ${v[0].toLocaleString()} / ${v[1].toLocaleString()}</span>`).join('');
    return `<div class="lgdiff">${sh}</div>${x.uses.map(u=>`<div class="stplan">${stoneLine(u)}</div>`).join('')}<div class="lgact"><span class="note">Roadmap: ${esc(x.rmName||'')}${st?' · '+st:''}</span><button class="btn sm primary" data-lggo="${x.id}">See it on the roadmap</button></div>`}
  if(x.kind==='data')return duBody(x);
  if(x.kind==='unk'){const u=unitById(x.uid);return u?`<div class="lgmon">${monAv(u)}<div><b>${esc(uname(u))}</b><div class="note">Monster Box's data doesn't have this monster yet. Its stats from your export are on its card.</div></div><button class="btn sm" data-mon="${x.uid}">View its card</button></div>`:'<p class="note">This monster isn\'t in your latest export any more.</p>'}
  if(x.kind==='mon'){const u=unitById(x.uid);return u?`<div class="lgmon">${monAv(u)}<div><b data-mon="${x.uid}">${esc(uname(u))}</b><div class="note">${u[3]}★ · Lv ${u[4]}</div></div><button class="btn sm" data-lgmon="${x.uid}">Open in Monsters</button></div>`:'<p class="note">This monster isn\'t in your latest export any more.</p>'}
  const nr=R.find(r=>r[0]===x.newId),or=x.oldId&&R.find(r=>r[0]===x.oldId);const st={open:'',swapped:'Swapped in',ignored:'Ignored'}[x.status]||'';
  return `<div class="lgcmp"><div><span class="note">Planned</span>${lgRuneLine(or)}</div><div><span class="note">New</span>${lgRuneLine(nr)}</div></div>
   <div class="lgdiff">${x.diff.map(([l,v])=>`<span class="${v>0?'ok':'bad'}">${l} ${v>0?'+':''}${v.toLocaleString()}</span>`).join('')}</div>
   <div class="lgact"><span class="note">Roadmap: ${esc(x.rmName||'')}${st?' · '+st:''}</span><button class="btn sm primary" data-lggo="${x.id}">See it on the roadmap</button></div>`}
function renderLog(){const v=$('logView');const L=LOG.slice().sort((a,b)=>b.ts-a.ts);const sel=LGsel;const any=sel&&sel.size>0;
  v.innerHTML=`<div class="panel lgpanel"><div class="lghead"><h2 class="rsec" style="margin:0">Alerts</h2><span class="rbtns">
    <button class="btn sm" id="lgAll">${any?'Uncheck all':'Select all'}</button>
    <button class="btn sm" id="lgRead"${any?'':' disabled'}>Mark as read</button><button class="btn sm" id="lgUnread"${any?'':' disabled'}>Mark as unread</button><button class="btn sm" id="lgDel"${any?'':' disabled'}>Delete</button></span></div>
    <p class="note">New rune suggestions for your roadmaps and new 4★ and higher monsters, checked each time you load a new export, plus monster data updates.</p>
    ${L.length?`<div class="lglist">${L.map(x=>`<article class="lgi${x.read?' read':''}${LGopen.has(x.id)?' open':''}" data-id="${x.id}">
      <div class="lgrow">${sel?`<input type="checkbox" class="lgck" data-ck="${x.id}"${sel.has(x.id)?' checked':''} aria-label="Select">`:''}
       <button class="lgt" data-tg="${x.id}"><b>${esc(x.title)}</b><span class="note">${x.kind==='rune'?'Rune suggestion':x.kind==='stone'?'Stone suggestion':x.kind==='data'?'Monster data update':'New monster'} · ${fmtTs(x.ts)}</span></button>
       <button class="lgstar" data-star="${x.id}" aria-pressed="${!!x.star}" aria-label="Star">${x.star?'★':'☆'}</button>
       <button class="lgarr" data-tg="${x.id}" aria-expanded="${LGopen.has(x.id)}" aria-label="Expand">▾</button></div>
      ${LGopen.has(x.id)?`<div class="lgb">${lgBody(x)}</div>`:''}</article>`).join('')}</div>`:'<p class="note">Nothing yet. Alerts show up here after you load a newer export.</p>'}</div>`;
  const ids=L.map(x=>x.id);
  $('lgAll').onclick=()=>{if(any)LGsel=null;else LGsel=new Set(ids);renderLog()};
  v.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{c.checked?LGsel.add(c.dataset.ck):LGsel.delete(c.dataset.ck);renderLog()});
  const setRead=async f=>{LOG.forEach(x=>{if(LGsel.has(x.id))x.read=f});await lgSave();renderLog()};
  $('lgRead').onclick=()=>setRead(true);$('lgUnread').onclick=()=>setRead(false);
  const del=$('lgDel');del.onclick=async()=>{if(!del.dataset.armed){del.dataset.armed='1';del.textContent=`Click again to delete ${LGsel.size}`;return}LOG=LOG.filter(x=>!LGsel.has(x.id));LGsel=LGsel.size?new Set([...LGsel].filter(i=>LOG.some(x=>x.id===i))):null;if(LGsel&&!LGsel.size)LGsel=null;await lgSave();renderLog()};
  v.querySelectorAll('[data-tg]').forEach(b=>b.onclick=async()=>{const id=b.dataset.tg;if(LGopen.has(id))LGopen.delete(id);else{LGopen.add(id);const x=LOG.find(y=>y.id===id);if(x&&!x.read){x.read=true;await lgSave()}}renderLog()});
  v.querySelectorAll('[data-star]').forEach(b=>b.onclick=async()=>{const x=LOG.find(y=>y.id===b.dataset.star);x.star=!x.star;await lgSave();renderLog()});
  v.querySelectorAll('[data-lgmon]').forEach(b=>b.onclick=()=>{const m=mOfUid(+b.dataset.lgmon);setView('box');if(m){sel=m;render();detail(m)}});
  v.querySelectorAll('[data-lggo]').forEach(b=>b.onclick=()=>{const x=LOG.find(y=>y.id===b.dataset.lggo);const rm0=RMS.find(r=>r.id===x.rm);const mb0=rm0&&rm0.members.find(m=>m.uid===x.uid);if(mb0)RMOPEN.add(rm0.id+'|'+(mb0.team||''));rtab='roadmap';try{localStorage.setItem('box-rtab','roadmap')}catch(e){}setView('runes');
    const el=document.getElementById('sg_'+x.id)||document.querySelector(`[data-rmcard="${x.rm}"]`);if(el){el.scrollIntoView({block:'center'});el.classList.add('flash');setTimeout(()=>el.classList.remove('flash'),2200)}})}
// suggestion box inside a roadmap card
function lgSugHTML(rm,mb,s){return lgSugFor(rm.id,mb.uid,s).map(x=>{if(x.kind==='stone')return `<div class="lgsug" id="sg_${x.id}"><b>Slot ${s} reached +15 but the targets aren't met yet. Suggested stones:</b>${x.uses.map(u=>`<div class="stplan">${stoneLine(u)}</div>`).join('')}<div class="lgact"><button class="btn sm primary" data-sgstone="${x.id}">Apply</button><button class="btn sm" data-sgign="${x.id}">Ignore</button></div></div>`;const nr=cur_().runes.find(r=>r[0]===x.newId);if(!nr)return '';const worn=nr[11]&&nr[11]!==mb.uid?unitById(nr[11]):null;
  return `<div class="lgsug" id="sg_${x.id}"><b>Suggested for slot ${s}: new rune</b>${lgRuneLine(nr)}${worn?`<div class="note" style="color:var(--low)">Currently on ${esc(uname(worn))}</div>`:''}
   <div class="lgdiff">${x.diff.map(([l,v])=>`<span class="${v>0?'ok':'bad'}">${l} ${v>0?'+':''}${v.toLocaleString()}</span>`).join('')}</div>
   <div class="lgact"><button class="btn sm primary" data-sgswap="${x.id}">Swap in</button><button class="btn sm" data-sgign="${x.id}">Ignore</button></div></div>`}).join('')}
function lgBind(){const v=$('runesView');
  v.querySelectorAll('[data-sgstone]').forEach(b=>b.onclick=async()=>{const x=LOG.find(y=>y.id===b.dataset.sgstone);const rm=RMS.find(r=>r.id===x.rm);const mb=rm&&rm.members.find(m=>m.uid===x.uid);
    if(mb&&mb.runes[x.slot]===x.runeId){const P=stonePoolFresh(null);const ok=x.uses.filter(u=>{const e=P.get(u.key);if(e&&e.left>0){e.left--;return true}return false});mb.stones=mb.stones||{};mb.stones[x.slot]=ok;rm.updated=Date.now();await rmSave();rmsg=ok.length<x.uses.length?'Applied what was still available; some of those stones are planned elsewhere now.':'Stone plan added to the roadmap.'}else rmsg='That rune is no longer planned in this slot.';
    x.status='swapped';x.read=true;await lgSave();renderRunes()});
  v.querySelectorAll('[data-sgswap]').forEach(b=>b.onclick=async()=>{const x=LOG.find(y=>y.id===b.dataset.sgswap);const rm=RMS.find(r=>r.id===x.rm);const mb=rm&&rm.members.find(m=>m.uid===x.uid);const nr=cur_().runes.find(r=>r[0]===x.newId);
    if(mb&&nr){mb.runes[x.slot]=nr[0];mb.base=mb.base||{};mb.base[nr[0]]=JSON.parse(JSON.stringify(nr));rm.updated=Date.now();await rmSave()}x.status='swapped';x.read=true;await lgSave();rmsg='Swapped in the new rune.';renderRunes()});
  v.querySelectorAll('[data-sgign]').forEach(b=>b.onclick=async()=>{const x=LOG.find(y=>y.id===b.dataset.sgign);x.status='ignored';x.read=true;await lgSave();renderRunes()})}
