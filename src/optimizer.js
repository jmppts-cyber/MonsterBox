/* ===== Re-rune optimizer (walkthrough) + roadmaps ===== */
const FOURSET=new Set([3,5,8,10,11,13]);
const SETBONUS={1:['hp',15,'pct'],2:['def',15,'pct'],3:['spd',25,'pct'],4:['cr',12],5:['cd',40],6:['acc',20],7:['res',20],8:['atk',35,'pct']};
const SK2={1:'hp',2:'hp',3:'atk',4:'atk',5:'def',6:'def',8:'spd',9:'cr',10:'cd',11:'res',12:'acc'};
const TSTATS=[['hp','HP'],['atk','Attack'],['def','Defense'],['spd','Speed'],['cr','Crit Rate %'],['cd','Crit Dmg %'],['res','Resistance %'],['acc','Accuracy %']];
const MAINOPT={2:[8,2,4,6,1,3,5],4:[2,4,6,9,10,1,3,5],6:[2,4,6,11,12,1,3,5]};
const MAIN15={6:{1:2448,2:63,3:160,4:63,5:160,6:63,8:42,9:58,10:80,11:64,12:64},5:{1:2088,2:51,3:135,4:51,5:135,6:51,8:39,9:47,10:65,11:51,12:51}};
const ETN={1:'HP flat',2:'HP%',3:'ATK flat',4:'ATK%',5:'DEF flat',6:'DEF%',8:'SPD',9:'CRate',10:'CDmg',11:'RES',12:'ACC'};
const NORM={hp:b=>b.hp*.08,atk:b=>b.atk*.08,def:b=>b.def*.08,spd:()=>6,cr:()=>6,cd:()=>7,res:()=>8,acc:()=>8};
const cur_=()=>HIST[HIST.length-1];
const unitById=id=>(cur_().units||[]).find(u=>u[0]===id);
function baseOf(u){return {hp:u[5],atk:u[6],def:u[7],spd:u[8],cr:u[9],cd:u[10],res:u[11],acc:u[12]}}
function mainAt15(r){const st=r[3]%10;if(r[6]>=15||st<5)return r[7][1];return (MAIN15[st]||MAIN15[5])[r[7][0]]||r[7][1]}
function totals(b,runes,proj){const t=Object.assign({},b);const cnt={};
  runes.forEach(r=>{if(!r)return;if(r.art){if(r.k)t[r.k]+=r.v;return}cnt[r[1]]=(cnt[r[1]]||0)+1;const add=(ty,v)=>{const k=SK2[ty];if(!k)return;if([2,4,6].includes(ty))t[k]+=b[k]*v/100;else t[k]+=v};
    add(r[7][0],proj?mainAt15(r):r[7][1]);if(r[8])add(r[8][0],r[8][1]);r[9].forEach(s=>add(s[0],s[1]+(s[3]||0)))});
  for(const [id,c] of Object.entries(cnt)){const n=Math.floor(c/(FOURSET.has(+id)?4:2));const bo=SETBONUS[id];if(!bo||!n)continue;t[bo[0]]+=bo[2]?b[bo[0]]*bo[1]/100*n:bo[1]*n}
  for(const k in t)t[k]=Math.round(t[k]);t.cnt=cnt;return t}
const keyOfUid=uid=>__BOOT.keyOfUnit.get(uid);
const mOfUid=uid=>M.find(m=>m.key===keyOfUid(uid));
function monAv(u,cls){const m=u&&mOfUid(u[0]);return m&&m.img?`<img class="${cls||''}" src="${m.img}" alt="">`:`<span class="${cls||''} noimg" style="--c:var(--${((m&&m.e)||'light').toLowerCase()})">${esc(((m&&m.n)||(u&&u[2])||'?').slice(0,2))}</span>`}
const uname=u=>{const m=u&&mOfUid(u[0]);return m?m.n:(u?u[2]:'?')};

// ---- storage ----
let RMS=(__BOOT.roadmaps||[]).slice();
async function rmSave(){try{await BIDB.set('roadmaps_'+__BOOT.active,RMS)}catch(e){rmsg='Could not save in this browser: '+e.message}refreshPlan()}
// Plan view of each monster's newest roadmap (feeds the Runes tab and the Teams view)
function runeDetail(r){if(!r)return null;return {id:r[0],slot:r[2],set:RSETS[r[1]],st:r[3]%10,anc:r[3]>10,lv:r[6],grade:r[4]%10,main:[ETN[r[7][0]],mainAt15(r)],innate:r[8]?[ETN[r[8][0]],r[8][1]]:null,subs:r[9].map(s=>[ETN[s[0]],s[1]+(s[3]||0),s[2]?1:0,s[3]||0]),from:r[10]}}
function refreshPlan(){for(const k in PBY)delete PBY[k];const R=new Map(cur_().runes.map(r=>[r[0],r]));
  RMS.slice().sort((a,b)=>a.updated-b.updated).forEach(rm=>rm.members.forEach(mb=>{const u=unitById(mb.uid);const key=keyOfUid(mb.uid);if(!u||!key)return;
    const runes=[1,2,3,4,5,6].map(s=>R.get(mb.runes[s])||null);const b=baseOf(u);const t=totals(b,planRunes(mb,R),true);const miss={};Object.entries(mb.targets||{}).forEach(([k,v])=>{if(v>0&&t[k]<v)miss[k]=[t[k],v]});
    const sets=Object.entries(t.cnt).map(([id,c])=>RSETS[id]+' '+c).join(' · ');
    PBY[key]={n:uname(u),el:u[13],team:rm.name,build:(mb.sets||[]).filter(Boolean).map(id=>RSETS[id]).join(' / ')||sets||'Any sets',targets:Object.fromEntries(Object.entries(mb.targets||{}).filter(([k,v])=>v>0)),miss,setOk:true,base:b,stats:t,runes:runes.map(runeDetail),arts:[1,2].map(s=>mb.arts&&mb.arts[s]?artById(mb.arts[s])||null:null),uid:mb.uid}}))}

// ---- search ----
function candidatesFor(mb,used){const u=unitById(mb.uid);const b=baseOf(u);const tg=mb.targets||{};let keys=Object.keys(tg).filter(k=>tg[k]>0);if(mb._cap&&!keys.includes('spd'))keys.push('spd');
  if(!keys.length){keys=['spd'];[2,4,6].forEach(s=>{const k=SK2[mb.mains[s]];if(k&&!keys.includes(k))keys.push(k)})}
  let score=st=>{let p=0,miss=0;for(const k of keys){const n=NORM[k](b);if(tg[k]>0){if(st[k]>=tg[k])p+=Math.min(st[k]-tg[k],n*3)/n*.25;else miss+=(tg[k]-st[k])/n}}p+=keys.reduce((a,k)=>a+(st[k]-b[k])/NORM[k](b),0)*.05;if(mb._cap&&st.spd>mb._cap)miss+=(st.spd-mb._cap)/1.5;return p-miss*10};
  // damage dealers (crit damage build): maximise expected damage, scaling stat x (1 + crit rate (max 100%) x crit damage); crit rate past 100% is wasted
  if(typeof mbIsDD==='function'&&mbIsDD(mb)){const sk=artSkillInfo(mb.uid).scale||'atk';const base=b[sk]||1;keys=[...new Set([sk,'cr','cd'].concat(Object.keys(tg).filter(k=>tg[k]>0)).concat(mb._cap?['spd']:[]))];
    score=st=>{let miss=0;for(const k of Object.keys(tg)){if(tg[k]>0&&st[k]<tg[k])miss+=(tg[k]-st[k])/NORM[k](b)}if(mb._cap&&st.spd>mb._cap)miss+=(st.spd-mb._cap)/1.5;const dmg=st[sk]*(1+Math.min(st.cr,100)/100*st.cd/100);return dmg/(base*3)-miss*10}}
  let R=cur_().runes.filter(r=>!used.has(r[0])&&(r[2]%2===1||!mb.mains[r[2]]||r[7][0]===mb.mains[r[2]]));const ENH=new Map();
  const lists={};for(let s=1;s<=6;s++)lists[s]=R.filter(r=>r[2]===s).map(r=>[score(totals(b,[r],true)),r]).sort((x,y)=>y[0]-x[0]).map(x=>x[1]);
  return {b,keys,score,lists,ENH}}
function optimizeOne(mb,used){const {b,keys,score,lists,ENH}=candidatesFor(mb,used);const [A,B2]=mb.sets||[0,0];
  const need=[];if(A)for(let i=0;i<(FOURSET.has(A)?4:2);i++)need.push(A);if(B2)for(let i=0;i<(FOURSET.has(B2)?4:2);i++)need.push(B2);while(need.length<6)need.push(0);need.length=6;
  const top=(s,set,k)=>{const L=set?lists[s].filter(r=>r[1]===set):lists[s];const pick=new Map();L.slice(0,k).forEach(r=>pick.set(r[0],r));keys.forEach(key=>{L.slice(0,60).sort((x,y)=>totals(b,[y],true)[key]-totals(b,[x],true)[key]).slice(0,1).forEach(r=>pick.set(r[0],r))});return [...pick.values()]};
  const pats=new Set();(function perm(a,i){if(i===a.length){pats.add(a.join(','));return}for(let j=i;j<a.length;j++){[a[i],a[j]]=[a[j],a[i]];perm(a,i+1);[a[i],a[j]]=[a[j],a[i]]}})(need.map(String),0);
  let best=null,bs=-1e9;const t0=Date.now();
  for(const p of pats){const c=p.split(',').map((x,i)=>top(i+1,+x||0,4));if(c.some(x=>!x.length))continue;const cur=[];
    (function go(i){if(Date.now()-t0>4000)return;if(i===6){const sc=score(totals(b,cur,true));if(sc>bs){bs=sc;best=cur.slice()}return}for(const r of c[i]){cur.push(r);go(i+1);cur.pop()}})(0)}
  if(!best){// sets impossible: fall back to any sets
    if(A||B2)return optimizeOne(Object.assign({},mb,{sets:[0,0],_relaxed:true}),used);return {}}
  const pick={};best.forEach(r=>pick[r[2]]=r[0]);const stones={};best.forEach(r=>{if(ENH.has(r[0]))stones[r[2]]=ENH.get(r[0])});Object.defineProperty(pick,'stones',{value:stones,enumerable:false});return pick}

// ---- wizard ----
let OZ=null;const ozNew=()=>({auto:{},step:1,kind:null,sel:[],q:'',members:[],i:0,swap:null,name:'',editId:null,choose:null,fromList:false});
function mbTeamsOf(mb){return [mb.team||''].concat(mb.also||[]).filter(Boolean)}
function ozMembers(){if(OZ.kind==='monsters')return OZ.sel.map(k=>{const m=M.find(x=>x.key===k);return {uid:m.uid,team:''}});
  const out=[],seen=new Set();OZ.sel.forEach(tid=>{const t=ozTeam(tid);if(!t)return;t.rows.forEach(r=>r.mons.forEach(k=>{const m=M.find(x=>x.key===k);if(!m)return;if(seen.has(k)){const o=out.find(x=>x.uid===m.uid);if(o&&o.team!==t.name&&!o.also.includes(t.name))o.also.push(t.name);return}seen.add(k);out.push({uid:m.uid,team:t.name,also:[]})}))});return out}
const blankMb=(uid,team,also)=>({uid,team,also:also||[],targets:{},sets:[0,0],mains:{2:0,4:0,6:0},runes:{}});
function stepBar(){const S=['What','Pick','Goals','Results'];return `<div class="wzsteps">${S.map((s,i)=>`<span class="${OZ.step===i+1?'on':OZ.step>i+1?'done':''}">${i+1}. ${s}</span>`).join('')}</div>`}
function setSel(i,v){return `<select data-set="${i}"><option value="0">${i?'2nd set: any':'Set: any'}</option>${Object.entries(RSETS).map(([id,n])=>`<option value="${id}"${v==id?' selected':''}>${esc(n)}${FOURSET.has(+id)?' (4)':' (2)'}</option>`).join('')}</select>`}
function usedByOthers(i){const s=new Map();OZ.members.forEach((mb,j)=>{if(j!==i)Object.values(mb.runes).forEach(id=>id&&s.set(id,j))});return s}
function bldHTML(){if(!OZ)OZ=ozNew();
  if(OZ.step===1)return stepBar()+`<div class="panel"><h3 class="wzh">What do you want to optimize?</h3><div class="wzmodes">
    <button class="wzmode" data-kind="monsters"><b>Monsters</b><span>Pick one monster, or several to optimize together. Runes go to them in the order you pick them.</span></button>
    <button class="wzmode" data-kind="teams"><b>Teams</b><span>Choose which teams to build (Giant's, Dragon's, raid, Siege…) in priority order. Monster Box fills each with your best-rated monsters and lets you change who's on it. Every monster in the first team is done before the next team's.</span></button></div></div>`;
  if(OZ.step===2&&OZ.kind==='teams'){
    const picked=OZ.sel.map((id,i)=>{const t=ozTeam(id);if(!t)return '';const ms=t.rows.flatMap(r=>r.mons).map(k=>M.find(x=>x.key===k)).filter(Boolean);const key=ozRKey(t.content);
      return `<div class="ozpick"><b class="ord">${i+1}</b><div><b>${esc(t.name)}</b><span class="note">${ms.length} monsters${t.tpl&&t.tpl.game?` · from ${esc(t.tpl.n)}`:t.tpl?` · based on the proven team <a href="${esc(t.tpl.src)}" target="_blank" rel="noopener">${esc(t.tpl.n)}</a>${t.tpl.subs&&t.tpl.subs.length?' · '+t.tpl.subs.map(x=>esc(x.by)+' in for '+esc(x.for.replace('|',' (')+(x.for.includes('|')?')':''))).join(', '):''}`:key?' · best rated for '+esc(key==='GuildWars'?'Guild content':t.name.replace(/ (B10|Abyss Normal|Abyss Hard)$/,'')):''}</span><span class="tmini">${ms.map(m=>m.img?`<img src="${m.img}" alt="" title="${esc(m.n)}">`:'').join('')}</span></div><button class="btn sm" data-tedit="${esc(id)}">Change monsters</button><button class="btn sm" data-tdrop="${esc(id)}" aria-label="Remove">✕</button></div>`}).join('');
    return stepBar()+`<div class="panel"><h3 class="wzh">Teams to build, in priority order</h3>${picked||'<p class="note">None yet.</p>'}
     <h3 class="wzh">${OZ.sel.length?'Which team do you want to build next?':'Which team do you want to build first?'}</h3>
     <p class="note" style="margin:0 0 8px">Monster Box picks the best-rated monsters you own for it. Your saved teams aren't used.</p>
     <div class="dbc">${CONTENTS.map(c=>`<button class="dchip" data-cont="${c[0]}" aria-pressed="${OZ.sel.some(id=>(ozTeam(id)||{}).content===c[0])}">${esc(c[1])}</button>`).join('')}</div>
     <div class="wznav"><button class="btn" data-go="1">Back</button><span class="note">${OZ.sel.length} team${OZ.sel.length===1?'':'s'}</span><button class="btn primary" id="ozNext"${OZ.sel.length?'':' disabled'}>Next: set goals</button></div></div>`}
  if(OZ.step===2){const q=OZ.q.toLowerCase();
    const list=OZ.kind==='monsters'?M.filter(m=>m.uid&&(!q||m.n.toLowerCase().includes(q))).sort((a,b)=>b.st-a.st||b.lv-a.lv||a.n.localeCompare(b.n)).slice(0,150).map(m=>{const i=OZ.sel.indexOf(m.key);return `<button class="wzmon${i>=0?' on':''}" data-k="${esc(m.key)}">${i>=0?`<b class="ord">${i+1}</b>`:''}${m.img?`<img src="${m.img}" alt="">`:`<span class="noimg" style="--c:var(--${m.e.toLowerCase()})">${esc(m.n.slice(0,2))}</span>`}<span><b>${esc(m.n)}</b><span class="note">${m.e} · ${m.st}★ Lv ${m.lv}</span></span></button>`}).join('')
      :ALLT.map(t=>{const i=OZ.sel.indexOf(t.id);const ms=t.rows.flatMap(r=>r.mons).map(k=>M.find(x=>x.key===k)).filter(Boolean);return `<button class="wzmon wzteam${i>=0?' on':''}" data-k="${esc(t.id)}">${i>=0?`<b class="ord">${i+1}</b>`:''}<span><b>${esc(t.name)}</b><span class="note">${esc(t.group)} · ${ms.length} monsters</span><span class="tmini">${ms.map(m=>m.img?`<img src="${m.img}" alt="" title="${esc(m.n)}">`:'').join('')}</span></span></button>`}).join('');
    return stepBar()+`<div class="panel"><h3 class="wzh">${OZ.kind==='monsters'?'Pick the monsters, in priority order':'Pick the teams, in priority order'}</h3><p class="note">Click to add; the number is the order. Click again to remove.</p>
     ${OZ.kind==='monsters'?`<input type="search" class="dq" id="wzq" placeholder="Search your monsters" value="${esc(OZ.q)}" style="width:100%;margin-bottom:8px">`:''}
     <div class="wzmons">${list||'<p class="note">Nothing to pick.</p>'}</div>
     <div class="wznav"><button class="btn" data-go="1">Back</button><span class="note">${OZ.sel.length} picked</span><button class="btn primary" id="ozNext"${OZ.sel.length?'':' disabled'}>Next: set goals</button></div></div>`}
  if(OZ.step===3){const mb=OZ.members[OZ.i];const u=unitById(mb.uid);const m=mOfUid(mb.uid);const b=baseOf(u);
    const recs=(m&&m.builds)||[];
    return stepBar()+`<div class="panel"><div class="wzwho">${monAv(u)}<div><b>${esc(uname(u))}</b><div class="note">Monster ${OZ.i+1} of ${OZ.members.length}${mb.team?' · '+esc(mb.team):''} · ${u[3]}★ Lv ${u[4]} · base SPD ${u[8]}, HP ${u[5].toLocaleString()}</div></div></div>
     ${recs.length?`<div class="wzrec"><span class="note">Recommended builds:</span> ${recs.map((r,j)=>`<button class="btn sm" data-rec="${j}">${esc(r.usage)}: ${esc(r.sets)} ${esc(r.mains)}</button>`).join(' ')}</div>`:''}
     ${mbTeamsOf(mb).map(t=>{const ru=spRules(t,OZ.spd);const U=spTeams(OZ.members).get(t)||[];const G=spGroups(t,U,spdOfMembers(OZ.members));return `<div class="sprule"><b>Speed rules for ${esc(t)}</b> <span class="note">(whole team)</span><div class="wzt"><label><span>Min SPD</span><input type="number" min="0" data-spr="${esc(t)}|min" value="${ru.min||''}"></label><label><span>Max SPD</span><input type="number" min="0" data-spr="${esc(t)}|max" value="${ru.max||''}"></label><label><span>Max spread</span><input type="number" min="0" data-spr="${esc(t)}|spread" value="${ru.spread||''}"></label>${/siege/i.test(t)?`<label><span>Lead SPD</span><input type="number" min="0" data-spr="${esc(t)}|lead" value="${ru.lead||''}"></label>`:''}</div><p class="note">Meta turn order: ${G.map(g=>g.map(u=>esc(uname(unitById(u)))).join(' / ')).join(' › ')}${ru.src?' · Preset from '+esc(ru.src):''}. Speeds are tuned automatically when the runes are built.</p></div>`}).join('')}
     <h3 class="wzh">Target stats</h3><p class="note">The stats this monster should end with. Leave a box empty for no target.</p>
     <div class="wzt">${TSTATS.map(([k,l])=>`<label><span>${l}</span><input type="number" min="0" data-tg="${k}" value="${mb.targets[k]||''}" placeholder="base ${b[k].toLocaleString()}"></label>`).join('')}</div>
     <h3 class="wzh">Rune sets</h3><div class="dbc">${setSel(0,mb.sets[0])} ${setSel(1,mb.sets[1])}</div>
     <h3 class="wzh">Main stats for slots 2, 4 and 6</h3><div class="wzt">${[2,4,6].map(s=>`<label><span>Slot ${s}</span><select data-main="${s}"><option value="0">Any</option>${MAINOPT[s].map(t=>`<option value="${t}"${mb.mains[s]==t?' selected':''}>${RST[t]}</option>`).join('')}</select></label>`).join('')}</div>
     <div class="wznav"><button class="btn" id="ozPrev">Back</button><span class="note">Monster ${OZ.i+1} of ${OZ.members.length}</span><button class="btn primary" id="ozFwd">${OZ.i<OZ.members.length-1?'Next monster':'Build the runes'}</button></div></div>`}
  // step 4: results
  const res=OZ.members.map((mb,i)=>ozResult(mb,i)).join('');const SPD=spdOfMembers(OZ.members);const TT=[...spTeams(OZ.members).entries()].filter(([,U])=>U.length>1);const rep_=OZ.spReport;
  const spBox=TT.length?`<div class="spbox"><h3 class="wzh">Speed tuning</h3>${rep_&&rep_.log.length?`<p class="note">Re-picked runes so turn order works across every team: ${rep_.log.map(esc).join(' · ')}</p>`:'<p class="note">No speed changes were needed.</p>'}${rep_&&rep_.warn.length?`<ul class="spi">${rep_.warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}${(()=>{const S=spSwaps(OZ.members,OZ.spd);return S.length?`<h4>Suggested swaps</h4>${S.map(s=>spSwapHTML(s,'oz')).join('')}`:''})()}${TT.map(([t,U])=>`<div class="spteam"><h4>${esc(t)}</h4>${spLadderHTML(t,U,SPD,OZ.spd)}</div>`).join('')}<button class="btn sm" id="ozRetune">Re-run speed tuning</button></div>`:'';
  return stepBar()+`<div class="panel"><div class="wznav wztop"><button class="btn" id="ozBack3T">Back to goals</button><input class="dq" id="wzNameT" value="${esc(OZ.name)}" placeholder="Roadmap name" style="max-width:280px" aria-label="Roadmap name"><button class="btn primary" id="wzSaveT">${OZ.editId?'Update roadmap':'Save roadmap'}</button></div><h3 class="wzh">Results</h3><p class="note">Runes worn by a monster outside this plan have a <span style="color:var(--low);font-weight:700">red outline</span> and that monster's icon. Main stats are counted at +15.</p>${spBox}${res}
    <div class="wznav"><button class="btn" id="ozBack3">Back to goals</button><input class="dq" id="wzName" value="${esc(OZ.name)}" placeholder="Roadmap name" style="max-width:280px"><button class="btn primary" id="wzSave">${OZ.editId?'Update roadmap':'Save roadmap'}</button></div></div>`}
function ozResult(mb,i){const u=unitById(mb.uid);const b=baseOf(u);const runes=[1,2,3,4,5,6].map(s=>mb.runes[s]?cur_().runes.find(r=>r[0]===mb.runes[s]):null);const t=totals(b,planRunes(mb),true);
  const tg=TSTATS.filter(([k])=>mb.targets[k]>0).map(([k,l])=>`<span class="${t[k]>=mb.targets[k]?'ok':'bad'}">${l} ${t[k].toLocaleString()} / ${mb.targets[k].toLocaleString()}</span>`).join('');
  const planUids=new Set(OZ.members.map(x=>x.uid));
  const slot=s=>{const r=runes[s-1];const w=r&&r[11]&&!planUids.has(r[11])?unitById(r[11]):null;const open=OZ.swap&&OZ.swap[0]===i&&OZ.swap[1]===s;
    return `<div class="wzslot${w?' worn':''}"><div class="wzsh"><b>Slot ${s}</b>${w?`<span class="wearer" title="Equipped on ${esc(uname(w))}">${monAv(w,'wav')}<span>${esc(uname(w))}</span></span>`:''}<button class="btn sm" data-swap="${i}:${s}">${open?'Close':'Swap'}</button></div>
     ${r?tile(r).replace('class="rtile','class="rtile static'):'<p class="note">No rune found.</p>'}${((mb.stones||{})[s]||[]).map(x=>`<div class="stplan">${stoneLine(x)}</div>`).join('')}
     ${open?`<div class="wzalt">${ozAlts(mb,i,s).map(x=>{const ww=x[11]&&!planUids.has(x[11])?unitById(x[11]):null;return `<div class="wzaltr${ww?' worn':''}">${tile(x).replace('<button class="rtile','<button data-pick="'+i+':'+s+'" class="rtile')}${ww?`<span class="wearer mini">${monAv(ww,'wav')}</span>`:''}</div>`}).join('')}</div>`:''}</div>`};
  return `<div class="ozres"><div class="wzwho">${monAv(u)}<div><b>${esc(uname(u))}</b><div class="note">${mb.team?esc(mb.team)+' · ':''}Sets: ${Object.entries(t.cnt).map(([id,c])=>RSETS[id]+' '+c).join(' · ')||'none'}${mb._relaxed?' · <span style="color:var(--low)">your sets weren’t possible with the runes left, so sets were ignored</span>':''}</div></div></div>
    <div class="kv">${TSTATS.map(([k,l])=>`<div>${l.replace(' %','')}<b>${t[k].toLocaleString()}${['cr','cd','res','acc'].includes(k)?'%':''}</b></div>`).join('')}</div>${tg?`<div class="wztg">${tg}</div>`:''}
    <div class="wzslots">${[1,2,3,4,5,6].map(slot).join('')}</div>
    <div class="wzarts">${[1,2].map(sl=>{const a=mb.arts&&mb.arts[sl]?artById(mb.arts[sl]):null;const open=OZ.aswap&&OZ.aswap[0]===i&&OZ.aswap[1]===sl;const w=a&&a[10]&&a[10]!==mb.uid&&!planUids.has(a[10])?unitById(a[10]):null;
      return `<div class="wzslot${w?' worn':''}"><div class="wzsh"><b>${sl===1?'Element':'Archetype'} artifact</b>${w?`<span class="wearer" title="Equipped on ${esc(uname(w))}">${monAv(w,'wav')}<span>${esc(uname(w))}</span></span>`:''}<button class="btn sm" data-aswap="${i}:${sl}">${open?'Close':'Swap'}</button></div>
       ${artTile(a,{uid:mb.uid,slot:sl,from:false,none:'No artifact found.'})}
       ${open?`<div class="wzalt artalt">${artAlts(mb,sl,OZ.members).map(x=>artTile(x,{uid:mb.uid,take:true,btn:`data-apick="${i}:${sl}:${x[0]}"`})).join('')||'<p class="note">No other artifacts fit this monster.</p>'}</div>`:''}</div>`}).join('')}</div></div>`}
function ozAlts(mb,i,s){const used=usedByOthers(i);const {lists}=candidatesFor(mb,used);return lists[s].slice(0,15)}
function ozRun(){const used=new Set();STPOOL=stonePoolFresh(OZ.editId);OZ.members.forEach(mb=>{delete mb._relaxed;const pick=optimizeOne(mb,used);mb.runes=Object.assign({},pick);mb.stones=stoneAssign(mb,mb.runes,STPOOL);Object.values(mb.runes).forEach(id=>used.add(id))});ozArts();ozTune(true)}
function ozPool(){const P=stonePoolFresh(OZ.editId);OZ.members.forEach(mb=>Object.values(mb.stones||{}).forEach(L=>stoneTake(P,L)));return P}
function ozOrder(){return (OZ.order&&OZ.order.length?OZ.order:[]).concat([...spTeams(OZ.members).keys()])}
function ozTune(keep){OZ.dirty=true;artFill(OZ.members);if(!keep)STPOOL=ozPool();OZ.spReport=spTeams(OZ.members).size?spTune(OZ.members,OZ.spd||{},ozOrder()):null;STPOOL=null}
function bldBind(){const v=$('runesView');
  v.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{OZ.step=+b.dataset.go;renderRunes()});
  v.querySelectorAll('[data-kind]').forEach(b=>b.onclick=()=>{OZ.kind=b.dataset.kind;OZ.sel=[];OZ.step=2;renderRunes()});
  const q=$('wzq');if(q)q.oninput=()=>{OZ.q=q.value;const p=q.selectionStart;renderRunes();const n=$('wzq');n.focus();n.setSelectionRange(p,p)};
  v.querySelectorAll('.wzmon[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;const i=OZ.sel.indexOf(k);i<0?OZ.sel.push(k):OZ.sel.splice(i,1);renderRunes()});
  const addTeam=id=>{if(!OZ.sel.includes(id))OZ.sel.push(id);OZ.choose=null;OZ.fromList=false;renderRunes()};
  const editAndAdd=(id,draft)=>{const c=CONTENTS.find(x=>x[0]===OZ.choose);teamEditor(id,{draft,title:'Check the team'+(c?' for '+c[1]:''),onSave:tid=>{const t=__BOOT.teams.find(x=>x.id===tid);if(t&&c&&!t.content){t.content=c[0];saveTeams()}addTeam(tid)}})};
  v.querySelectorAll('[data-cont]').forEach(b=>b.onclick=()=>{const c=contentOf(b.dataset.cont);if(!c)return;const t=ozAutoTeam(c);if(!t.rows[0].mons.length){ozEditAuto(t,true);return}OZ.auto[t.id]=t;OZ.sel.push(t.id);renderRunes()});
  v.querySelectorAll('[data-tuse]').forEach(b=>b.onclick=()=>editAndAdd(b.dataset.tuse));
  v.querySelectorAll('[data-tfrom]').forEach(b=>b.onclick=()=>{OZ.fromList=!OZ.fromList;renderRunes()});
  v.querySelectorAll('[data-tcancel]').forEach(b=>b.onclick=()=>{OZ.choose=null;OZ.fromList=false;renderRunes()});
  v.querySelectorAll('[data-tnew]').forEach(b=>b.onclick=()=>{const c=CONTENTS.find(x=>x[0]===OZ.choose);editAndAdd(null,{id:'t'+Date.now().toString(36),name:c[1],group:c[2],content:c[0],note:'',leader:0,rows:c[0]==='raid'?[{label:'Front',units:[]},{label:'Back',units:[]}]:[{label:'',units:[]}],_new:true})});
  v.querySelectorAll('[data-tcopy]').forEach(b=>b.onclick=()=>{const src=__BOOT.teams.find(t=>t.id===b.dataset.tcopy);const c=CONTENTS.find(x=>x[0]===OZ.choose);editAndAdd(null,Object.assign(JSON.parse(JSON.stringify(src)),{id:'t'+Date.now().toString(36),name:c[1],group:c[2],content:c[0],_new:true}))});
  v.querySelectorAll('[data-tedit]').forEach(b=>b.onclick=()=>{const t=ozTeam(b.dataset.tedit);if(t)ozEditAuto(t,false)});
  v.querySelectorAll('[data-tdrop]').forEach(b=>b.onclick=()=>{OZ.sel=OZ.sel.filter(x=>x!==b.dataset.tdrop);if(OZ.auto)delete OZ.auto[b.dataset.tdrop];renderRunes()});
  const nx=$('ozNext');if(nx)nx.onclick=()=>{const want=ozMembers();const old=new Map(OZ.members.map(x=>[x.uid,x]));OZ.members=want.map(w=>old.get(w.uid)?Object.assign(old.get(w.uid),{team:w.team,also:w.also||[]}):(()=>{const nb=blankMb(w.uid,w.team,w.also);if(OZ.kind==='teams'){ozAutoRec(nb);const at=OZ.sel.map(id=>ozTeam(id)).find(t=>t&&t.name===w.team);if(at&&at.tpl)tplTargets(nb,at.tpl.req)}return nb})());OZ.order=OZ.kind==='teams'?OZ.sel.map(id=>(ozTeam(id)||{}).name).filter(Boolean):[];OZ.i=0;OZ.step=3;
    if(!OZ.name)OZ.name=OZ.kind==='teams'?OZ.sel.map(id=>(ozTeam(id)||{}).name).join(' + '):(OZ.members.length===1?uname(unitById(OZ.members[0].uid)):OZ.members.length+' monsters');renderRunes()};
  const mb=OZ.step===3&&OZ.members[OZ.i];
  v.querySelectorAll('input[data-spr]').forEach(x=>x.onchange=()=>{const [t,k]=x.dataset.spr.split('|');OZ.spd=OZ.spd||{};OZ.spd[t]=Object.assign(spRules(t,OZ.spd),OZ.spd[t]||{});const n=+x.value;if(n>0)OZ.spd[t][k]=n;else OZ.spd[t][k]=0;delete OZ.spd[t].src});
  if(mb){v.querySelectorAll('input[data-tg]').forEach(x=>x.onchange=()=>{const n=+x.value;if(n>0)mb.targets[x.dataset.tg]=n;else delete mb.targets[x.dataset.tg]});
    v.querySelectorAll('select[data-set]').forEach(x=>x.onchange=()=>{mb.sets[+x.dataset.set]=+x.value});
    v.querySelectorAll('select[data-main]').forEach(x=>x.onchange=()=>{mb.mains[x.dataset.main]=+x.value});
    v.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>{const m=mOfUid(mb.uid);ozApplyRec(mb,m.builds[+b.dataset.rec]);renderRunes()});
    if(0)v.querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>{const m=mOfUid(mb.uid);const r=m.builds[+b.dataset.rec];const sets=(r.sets||'').split('/').map(x=>x.replace(/[\d.]+x\s*/,'').trim()).map(n=>+Object.keys(RSETS).find(id=>RSETS[id].toLowerCase()===n.toLowerCase())||0).filter(Boolean);
      mb.sets=[sets[0]||0,sets[1]||0];const SM={'SPD':8,'HP%':2,'ATK%':4,'DEF%':6,'CRITDMG':10,'CD%':10,'CR%':9,'CRITRATE':9,'RES%':11,'ACC%':12};const mm=(r.mains||'').replace(/[()]/g,'').split('/').map(x=>SM[x.trim().toUpperCase()]||0);mb.mains={2:mm[0]||0,4:mm[1]||0,6:mm[2]||0};renderRunes()});
    $('ozPrev').onclick=()=>{if(OZ.i>0)OZ.i--;else OZ.step=2;renderRunes()};
    $('ozFwd').onclick=()=>{if(OZ.i<OZ.members.length-1){OZ.i++;renderRunes();return}const btn=$('ozFwd');btn.textContent='Working…';btn.disabled=true;setTimeout(()=>{ozRun();OZ.step=4;OZ.swap=null;OZ.dirty=true;renderRunes()},30)}}
  v.querySelectorAll('[data-spswap^="oz|"]').forEach(b=>b.onclick=()=>{const [,t,out,inn]=b.dataset.spswap.split('|');b.textContent='Working…';b.disabled=true;setTimeout(()=>{STPOOL=ozPool();spApplySwap(OZ.members,t,+out,+inn,OZ.spd||{},ozOrder(),STPOOL);STPOOL=null;OZ.dirty=true;OZ.spReport={log:['Swapped in '+uname(unitById(+inn))+' for '+uname(unitById(+out))+' in '+t],warn:[]};renderRunes()},30)});
  const rt=$('ozRetune');if(rt)rt.onclick=()=>{rt.textContent='Working…';rt.disabled=true;setTimeout(()=>{ozTune();renderRunes()},30)};
  v.querySelectorAll('[data-aswap]').forEach(b=>b.onclick=()=>{const [i,s]=b.dataset.aswap.split(':').map(Number);OZ.aswap=OZ.aswap&&OZ.aswap[0]===i&&OZ.aswap[1]===s?null:[i,s];renderRunes()});
  v.querySelectorAll('[data-apick]').forEach(b=>{const go=()=>{const [i,s,id]=b.dataset.apick.split(':').map(Number);const mb=OZ.members[i];OZ.members.forEach(x=>{if(x!==mb&&x.arts&&x.arts[s]===id)delete x.arts[s]});mb.arts=Object.assign({},mb.arts||{},{[s]:id});OZ.aswap=null;OZ.dirty=true;renderRunes()};b.onclick=go;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  const b3=$('ozBack3');if(b3)b3.onclick=()=>{OZ.step=3;OZ.i=0;renderRunes()};
  const nT=$('wzNameT'),nB=$('wzName');if(nT&&nB){nT.oninput=()=>{nB.value=nT.value;OZ.name=nT.value};nB.oninput=()=>{nT.value=nB.value;OZ.name=nB.value}}
  const b3T=$('ozBack3T');if(b3T)b3T.onclick=()=>$('ozBack3').click();const svT=$('wzSaveT');if(svT)svT.onclick=()=>$('wzSave').click();
  v.querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>{const [i,s]=b.dataset.swap.split(':').map(Number);OZ.swap=OZ.swap&&OZ.swap[0]===i&&OZ.swap[1]===s?null:[i,s];renderRunes()});
  v.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const [i,s]=b.dataset.pick.split(':').map(Number);OZ.members[i].runes[s]=+b.dataset.id;OZ.dirty=true;if(OZ.members[i].stones)delete OZ.members[i].stones[s];OZ.swap=null;renderRunes()});
  const sv_=$('wzSave');if(sv_)sv_.onclick=async()=>{const now=Date.now();const id=OZ.editId||('rm'+now.toString(36));const R=new Map(cur_().runes.map(r=>[r[0],r]));
    const members=OZ.members.map(mb=>{const base={};Object.values(mb.runes).forEach(rid=>{const r=R.get(rid);if(mb.base0&&mb.base0[rid])base[rid]=mb.base0[rid];else if(r)base[rid]=r});return {uid:mb.uid,team:mb.team,also:(mb.also||[]).slice(),note:mb.note||'',targets:Object.assign({},mb.targets),sets:mb.sets.slice(),mains:Object.assign({},mb.mains),runes:Object.assign({},mb.runes),arts:Object.assign({},mb.arts||{}),stones:JSON.parse(JSON.stringify(mb.stones||{})),base}});
    const prev=RMS.find(x=>x.id===id);const rm={id,name:($('wzName').value||OZ.name||'Roadmap').slice(0,80),kind:OZ.kind,sel:OZ.sel.slice(),members,order:(prev&&prev.order)||(OZ.order&&OZ.order.length?OZ.order:undefined),auto:OZ.auto?Object.fromEntries(OZ.sel.filter(id=>OZ.auto[id]).map(id=>[id,OZ.auto[id]])):undefined,spd:OZ.spd||{},created:(RMS.find(x=>x.id===id)||{}).created||now,updated:now,ts:cur_().ts};
    RMS=RMS.filter(x=>x.id!==id).concat([rm]);await rmSave();rtab='roadmap';try{localStorage.setItem('box-rtab',rtab)}catch(e){}OZ=ozNew();rmsg=`Saved "${rm.name}".`;renderRunes()};
  $('runeList').innerHTML=`<p class="note" style="padding:4px">${['','Choose monsters or teams.','Pick in priority order.','Set goals for each monster.','Swap any slot, then save.'][OZ.step]}<br><br>Roadmaps are saved in this browser.</p>`}

// ---- saved roadmap cards ----
function mbWeights(mb){const w={};const map={hp:[2,1],atk:[4,3],def:[6,5],spd:[8],cr:[9],cd:[10],res:[11],acc:[12]};Object.keys(mb.targets||{}).forEach(k=>(map[k]||[]).forEach((t,i)=>w[t]=i?.3:1));
  [2,4,6].forEach(s=>{const t=mb.mains&&mb.mains[s];if(t){const k=SK2[t];(map[k]||[]).forEach((x,i)=>{if(w[x]==null)w[x]=i?.3:1})}});if(w[8]==null)w[8]=.6;return w}
function mbBlock(rm,mb){const u=unitById(mb.uid);const R=cur_().runes;const w=mbWeights(mb);
  const slots=[1,2,3,4,5,6].map(s=>{const id=mb.runes[s];return {s,r:id&&R.find(x=>x[0]===id),b0:id&&mb.base&&mb.base[id]}});
  const now=u?totals(baseOf(u),planRunes(mb),true):null;
  const rows=slots.map(({s,r,b0})=>{if(!r)return `<div class="rmr"><b>Slot ${s}</b><span class="note" style="color:var(--low)">${b0?'Rune no longer in your export (sold?)':'No rune'}</span></div>`;
    const it={r,b:b0||r,w,todo:Math.max(0,4-Math.floor(Math.min(r[6],12)/3)),status:'info'};
    const diffs=r[9].map(x=>{const o=(b0?b0[9]:[]).find(y=>y[0]===x[0]);return [x[0],(x[1]+(x[3]||0))-(o?o[1]+(o[3]||0):0)]});
    const gained=diffs.filter(d=>d[1]>0).map(d=>`<em>${RST[d[0]]} +${d[1]}</em>`).join(' ');
    const rolls=b0?Math.max(0,Math.min(4,Math.floor(Math.min(r[6],12)/3))-Math.min(4,Math.floor(Math.min(b0[6],12)/3))):0;
    let q=0;diffs.forEach(d=>{if(d[1]>0)q+=(w[d[0]]||0)*d[1]/ROLLMAX[d[0]]});
    const st=!rolls?(r[6]>=12?'done':'wait'):(q/rolls>=.75?'good':q/rolls>=.4?'mixed':'bad');it.status=st;
    const lab={done:['Maxed','var(--muted)'],wait:['Waiting','var(--muted)'],good:['On track','var(--good)'],mixed:['Mixed','var(--mid)'],bad:['Off track','var(--low)']}[st];
    const worn=r[11]&&r[11]!==mb.uid?unitById(r[11]):null;
    return `<div class="rmr"><img src="${RI[RSETS[r[1]]]||''}" alt=""><div class="rmri"><b>Slot ${s} · ${esc(RSETS[r[1]])} +${b0?b0[6]:r[6]} → +${r[6]}</b> <span class="note">${sv(r[7][0],r[7][1])}</span>
      <div class="note">${r[9].map(x=>sv(x[0],x[1]+(x[3]||0))).join(' · ')}</div>${gained?`<div class="gain">${gained}</div>`:''}
      ${worn?`<div class="note" style="color:var(--low)">Still on <span data-mon="${worn[0]}">${esc(uname(worn))}</span></div>`:(!r[11]?'<div class="note" style="color:var(--low)">Still in storage</div>':'')}${((mb.stones||{})[s]||[]).map(x=>`<div class="stplan${stoneDone(mb,x)?' done':''}">${stoneDone(mb,x)?'✓ ':''}${stoneLine(x)}</div>`).join('')}
      ${r[6]>=12&&(st==='bad'||st==='mixed')?`<ul class="adv">${advice(it).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:''}</div><span class="rstat" style="--sc:${lab[1]}">${lab[0]}</span></div>`}).map((h,i)=>h+lgSugHTML(rm,mb,i+1)).join('');
  const tg=TSTATS.filter(([k])=>mb.targets[k]>0).map(([k,l])=>`<span class="${now&&now[k]>=mb.targets[k]?'ok':'bad'}">${l} ${now?now[k].toLocaleString():'?'} / ${mb.targets[k].toLocaleString()}</span>`).join('');
  return `<div class="mbb"><div class="wzwho">${u?monAv(u):''}<div><b${u?` data-mon="${mb.uid}"`:''}>${esc(u?uname(u):'Monster no longer in export')}</b><div class="note">${mb.team?esc(mb.team)+' · ':''}${(mb.sets||[]).filter(Boolean).map(id=>RSETS[id]).join(' / ')||'Any sets'} · mains ${[2,4,6].map(s=>mb.mains&&mb.mains[s]?RST[mb.mains[s]]:'any').join(' / ')}</div></div></div>
    ${u&&!unitMaxed(u)?`<div class="step1"><b>Step 1: ${u[3]<6?'6★ and level to 40':'Level to 40'}</b> <span class="note">Now ${u[3]}★ Lv ${u[4]}. Do this first: the targets below are measured against its current stats, so most gaps shrink once it's maxed. Stone suggestions wait until then.</span></div>`:''}${tg?`<div class="wztg">${tg}</div>`:''}${(()=>{const aim=Math.max(mb.targets.spd||0,mb.spdAim||0);if(!now||!aim||now.spd>=aim)return '';const I=spdIdeas(mb,aim-now.spd);return I.length?`<div class="spidea"><b>Speed ${now.spd} / ${aim}: runes to power up that could close the gap</b>${I.map(x=>`<div class="note">Slot ${x.s} · ${esc(RSETS[x.r[1]])} +${x.r[6]} · ${sv(x.r[7][0],x.r[7][1])} · ${x.r[9].map(y=>sv(y[0],y[1]+(y[3]||0))).join(', ')||'no substats yet'} → up to +${x.gain} SPD if ${x.p.rollsLeft>1?'its '+x.p.rollsLeft+' rolls land':'its roll lands'} on speed</div>`).join('')}</div>`:''})()}<div class="rmrs">${rows}${mbArtRows(mb)}</div></div>`}
function mbArtRows(mb){if(!mb.arts||!Object.keys(mb.arts).length)return '';return [1,2].map(sl=>{const id=mb.arts[sl];if(!id)return '';const a=artById(id);
  if(!a)return `<div class="rmr"><b>${sl===1?'Element':'Archetype'} artifact</b><span class="note" style="color:var(--low)">No longer in your export (sold?)</span></div>`;
  const w=a[10]&&a[10]!==mb.uid?unitById(a[10]):null;
  return `<div class="rmr"><span class="artic" aria-hidden="true">${sl===1?'◆':'◇'}</span><div class="rmri"><b>${esc(artKind(a))} · ${ART_Q[a[4]]||''} +${a[6]}</b> <span class="note">${artMainTxt(a)}</span>
    <div class="note">${a[8].map(([i,v])=>esc(artSubTxt(i,v))).join(' · ')}</div>${w?`<div class="note" style="color:var(--low)">Still on <span data-mon="${w[0]}">${esc(uname(w))}</span></div>`:(!a[10]?'<div class="note" style="color:var(--low)">Still in storage</div>':'')}</div>
    <span class="rstat" style="--sc:${w||!a[10]?'var(--low)':'var(--good)'}">${w||!a[10]?'To equip':'Equipped'}</span></div>`}).join('')}
function rmCard(rm){return `<article class="rmcard rmbig" data-rmcard="${rm.id}" style="--sc:var(--water)"><header><div><h3>${esc(rm.name)}</h3><div class="note">${rm.kind==='teams'?'Teams':'Monsters'} · ${rm.members.length} monster${rm.members.length===1?'':'s'} · saved ${new Date(rm.updated).toLocaleDateString()}</div></div>
    <span class="rbtns"><button class="btn sm" data-tune="${rm.id}">Speed-tune</button><button class="btn sm" data-edit="${rm.id}">Edit</button><button class="btn sm" data-del="${rm.id}">Delete</button></span></header>
    ${rmSections(rm)}</article>`}
const RMOPEN=new Set();
function rmGroups(rm){const order=(rm.order||[]).slice();const G=new Map();order.forEach(t=>G.set(t,[]));
  rm.members.forEach(mb=>[mb.team||''].concat(mb.also||[]).forEach(t=>{if(!G.has(t))G.set(t,[]);G.get(t).push(mb)}));return [...G.entries()].filter(([,L])=>L.length)}
function rmShort(mb){const u=unitById(mb.uid);if(!u)return 0;const R=cur_().runes;const t=totals(baseOf(u),planRunes(mb),true);return Object.entries(mb.targets||{}).some(([k,v])=>v>0&&t[k]<v)?1:0}
function rmSections(rm){const G=rmGroups(rm);if(G.length<2&&!(G[0]&&G[0][0]))return rm.members.map(mb=>mbBlock(rm,mb)).join('');
  return G.map(([team,L])=>{const key=rm.id+'|'+team;const open=RMOPEN.has(key);const short=L.reduce((a,mb)=>a+rmShort(mb),0);const sug=L.reduce((a,mb)=>a+[1,2,3,4,5,6].reduce((b,s)=>b+lgSugFor(rm.id,mb.uid,s).length,0),0);const unmax=L.filter(mb=>!unitMaxed(unitById(mb.uid))).length;const SPD=spdOfMembers(L);const spOn=L.length>1&&team&&!/extras/i.test(team);const spc=spOn?spCheck(team,L.map(x=>x.uid),SPD,rm.spd).issues.length:0;const toEq=L.reduce((a,mb)=>a+rmToEquip(mb),0);const once=toEq?' once equipped':'';
    return `<section class="rmsec${open?' open':''}"><button class="rmsech" data-rmsec="${esc(key)}" aria-expanded="${open}"><span class="rmsect"><b>${esc(team||'Other')}</b><span class="note">${L.length} monster${L.length>1?'s':''}${unmax?` · <span style="color:var(--mid)">${unmax} to 6★/max first</span>`:''}${toEq?` · <span style="color:var(--low)">${toEq} to equip</span>`:''}${short?` · <span style="color:var(--low)">${short} short of targets</span>`:' · targets met'+once}${sug?` · <span style="color:var(--water)">${sug} suggestion${sug>1?'s':''}</span>`:''}${spOn?(spc?` · <span style="color:var(--low)">${spc} speed issue${spc>1?'s':''}</span>`:' · turn order ✓'+once):''}</span></span>
      <span class="tmini">${L.map(mb=>{const u=unitById(mb.uid);return u?monAv(u):''}).join('')}</span><span class="lgarr" aria-hidden="true">▾</span></button>
      ${open?`<div class="rmsecb">${spOn?spLadderHTML(team,L.map(x=>x.uid),SPD,rm.spd):''}${spc?spSwaps(rm.members,rm.spd).filter(s=>s.team===team||L.some(x=>x.uid===s.out)).map(s=>spSwapHTML(s,'rm:'+rm.id)).join(''):''}${L.map(mb=>mbBlock(rm,mb)).join('')}</div>`:''}</section>`}).join('')}
function rmBind(){const v=$('runesView');lgBind();rmImpBind();v.querySelectorAll('[data-spswap^="rm:"]').forEach(b=>b.onclick=()=>{const [w,t,out,inn]=b.dataset.spswap.split('|');const rm=RMS.find(r=>r.id===w.slice(3));if(!rm)return;b.textContent='Working…';b.disabled=true;setTimeout(async()=>{STPOOL=stonePoolFresh(rm.id);rm.members.forEach(mb=>Object.values(mb.stones||{}).forEach(L=>stoneTake(STPOOL,L)));spApplySwap(rm.members,t,+out,+inn,rm.spd||{},(rm.order||[]).concat([...spTeams(rm.members).keys()]),STPOOL);STPOOL=null;rm.updated=Date.now();await rmSave();rmsg='Swapped '+uname(unitById(+inn))+' into '+t+' and re-tuned speeds.';renderRunes()},30)});v.querySelectorAll('[data-rmsec]').forEach(b=>b.onclick=()=>{const k=b.dataset.rmsec;RMOPEN.has(k)?RMOPEN.delete(k):RMOPEN.add(k);renderRunes()});
  v.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const rm=RMS.find(x=>x.id===b.dataset.del);if(!rm)return;if(!b.dataset.armed){b.dataset.armed='1';b.textContent='Click again to delete';setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Delete'}},4000);return}RMS=RMS.filter(x=>x.id!==rm.id);await rmSave();rmsg=`Deleted "${rm.name}".`;renderRunes()});
  v.querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>{if(!ozLeaveOk(()=>b.click()))return;const rm=RMS.find(x=>x.id===b.dataset.edit);if(!rm)return;OZ=Object.assign(ozNew(),{step:4,kind:rm.kind,sel:(rm.sel||[]).slice(),members:rm.members.map(mb=>({uid:mb.uid,team:mb.team,also:(mb.also||[]).slice(),note:mb.note||'',base0:mb.base||{},targets:Object.assign({},mb.targets),sets:mb.sets.slice(),mains:Object.assign({},mb.mains),runes:Object.assign({},mb.runes),arts:Object.assign({},mb.arts||{}),stones:JSON.parse(JSON.stringify(mb.stones||{}))})),auto:JSON.parse(JSON.stringify(rm.auto||{})),name:rm.name,editId:rm.id,spd:JSON.parse(JSON.stringify(rm.spd||{})),order:(rm.order||[]).slice()});rtab='builder';renderRunes()});
  v.querySelectorAll('[data-tune]').forEach(b=>b.onclick=()=>{if(!ozLeaveOk(()=>b.click()))return;const eb=v.querySelector(`[data-edit="${b.dataset.tune}"]`);if(!eb)return;b.textContent='Tuning…';b.disabled=true;setTimeout(()=>{eb.click();ozTune();renderRunes()},30)})}
const myRMS=()=>RMS;
function myRoadmaps(){return `<div class="rmhead" style="margin-top:14px"><h2 class="rsec" style="margin:0">My roadmaps</h2></div>
  ${RMS.length?`<div class="rmbiggrid">${RMS.slice().sort((a,b)=>b.updated-a.updated).map(rmCard).join('')}</div>`:'<div class="panel"><p class="note" style="margin:0">No roadmaps yet. Press <b>New roadmap</b> to run the optimizer for monsters or teams, or plan one with Claude: press <b>Get the Claude prompt</b> in Settings, then load the file Claude gives you with <b>Import roadmap</b>.</p></div>'}`}

// unsaved optimizer / speed-tune results: warn before they're thrown away
function ozUnsaved(){return !!(OZ&&OZ.dirty&&OZ.step===4)}
function ozLeaveOk(go){if(!ozUnsaved())return true;document.querySelectorAll('.ozwarn').forEach(e=>e.remove());
  const o=document.createElement('div');o.className='teov ozwarn';o.innerHTML=`<div class="panel" role="alertdialog" aria-labelledby="ozwT" style="max-width:420px;margin:15vh auto 0"><h3 id="ozwT" style="margin:0 0 8px">Unsaved results</h3><p style="margin:0 0 14px">Your speed tune / optimizer results aren't saved yet. Go to Optimizer and press Update roadmap to keep them.</p><div class="rbtns"><button class="btn" id="ozwKeep">Keep them</button><button class="btn primary" id="ozwDrop">Discard</button></div></div>`;
  document.body.appendChild(o);const close=()=>o.remove();$('ozwKeep').onclick=close;$('ozwKeep').focus();$('ozwDrop').onclick=()=>{close();OZ.dirty=false;if(go)go()};o.onclick=e=>{if(e.target===o)close()};return false}
window.addEventListener('beforeunload',e=>{if(ozUnsaved()){e.preventDefault();e.returnValue=''}});

// a team that clears a harder level of a dungeon can be used for an easier one (B10 < Abyss Normal < Abyss Hard)
function ozHarder(c){const m=/^(.*)_(b10|abn|abh)$/.exec(c||'');if(!m)return [];const T=['b10','abn','abh'];return T.slice(T.indexOf(m[2])+1).map(x=>m[1]+'_'+x).filter(k=>CONTENTS.some(x=>x[0]===k))}

// ---- auto-built teams (new roadmaps don't use saved teams) ----
const ozRKey=content=>{const c=contentOf(content);if(!c)return null;const L=[[/raid|chaos/i,'Rift']].concat(SP_RKEY);return (L.find(([re])=>re.test(c[1]))||[])[1]||null};
function ozTeam(id){return (OZ&&OZ.auto&&OZ.auto[id])||ALLT.find(x=>x.id===id)||null}
const ozAvgR=m=>{const v=Object.values(m.ratings||{}).filter(x=>x!=null);return v.length?v.reduce((a,b)=>a+ +b,0)/v.length:0};
function ozAutoTeam(c){const key=ozRKey(c[0]);const n=c[3]||5;const id='auto_'+c[0]+'_'+Date.now().toString(36);
  const gt=ozGameTeam(c[0]);if(gt){const g=tplGroup(c[0]);const ks=gt.rows.flatMap(r=>r.units).map(u=>keyOfUid(u)).filter(Boolean);if(ks.length)return {id,name:c[1],content:c[0],group:c[2],leader:gt.leader?keyOfUid(gt.leader)||'':'',rows:[{label:'',mons:ks}],auto:true,tpl:{n:'your in-game '+gt.name+' team',src:'',game:true,subs:[],req:g&&TPL[g]?TPL[g].req:{}}}}
  const tb=tplBuild(c[0],n);if(tb&&tb.team.length)return {id,name:c[1],content:c[0],group:c[2],leader:tb.lead,rows:[{label:'',mons:tb.team.map(m=>m.key)}],auto:true,tpl:{n:tb.tpl.n,src:tb.tpl.src,safe:tb.tpl.safe,subs:tb.subs,req:tb.req}};
  const L=key?M.filter(m=>m.uid&&m.ratings&&m.ratings[key]!=null&&+m.ratings[key]>0).sort((a,b)=>b.ratings[key]-a.ratings[key]||ozAvgR(b)-ozAvgR(a)||(b.ns||0)-(a.ns||0)||a.n.localeCompare(b.n)).slice(0,n):[];
  return {id,name:c[1],content:c[0],group:c[2],leader:'',rows:[{label:'',mons:L.map(m=>m.key)}],auto:true}}
function ozEditAuto(t,isNew){if(!OZ.auto)OZ.auto={};const uids=t.rows.flatMap(r=>r.mons).map(k=>(M.find(m=>m.key===k)||{}).uid).filter(Boolean);
  teamEditor(null,{noStore:true,title:isNew?'Pick monsters for '+t.name:'Change monsters',draft:{id:t.id,name:t.name,group:t.group||'Farming',content:t.content,note:'',leader:0,rows:[{label:'',units:uids}],_new:true},
    onSave:nt=>{const keys=nt.rows.flatMap(r=>r.units).map(u=>keyOfUid(u)).filter(Boolean);OZ.auto[t.id]=Object.assign({},t,{name:nt.name||t.name,rows:[{label:'',mons:keys}],auto:true,tpl:t.tpl?Object.assign({},t.tpl,{subs:[],n:t.tpl.n+' (changed)'}):undefined});if(!OZ.sel.includes(t.id))OZ.sel.push(t.id);renderRunes()}})}
// a monster on two teams is fine only while both teams can still be speed tuned; otherwise swap in the next best
function ozResolveDupes(){for(let n=0;n<12;n++){const S=spSwaps(OZ.members,OZ.spd||{});if(!S.length)return;const s=S[0];const alt=(s.alts||[s]).find(a=>a.free)||(s.alts||[s])[0];if(!alt)return;
  STPOOL=ozPool();spApplySwap(OZ.members,alt.team,alt.out,alt.inn,OZ.spd||{},ozOrder(),STPOOL);STPOOL=null}}

// planned runes and artifacts that aren't on this monster yet (in storage or on another monster)
function rmToEquip(mb){const R=new Map(cur_().runes.map(r=>[r[0],r]));let n=0;
  Object.values(mb.runes||{}).forEach(id=>{const r=R.get(id);if(r&&r[11]!==mb.uid)n++});
  Object.values(mb.arts||{}).forEach(id=>{const a=artById(id);if(a&&a[10]!==mb.uid)n++});return n}

// recommended build for the content a monster's team is for: rune sets and slot 2/4/6 main stats
function ozApplyRec(mb,r){if(!r)return;const sets=(r.sets||'').split('/').map(x=>x.replace(/[\d.]+x\s*/,'').trim()).map(n=>+Object.keys(RSETS).find(id=>RSETS[id].toLowerCase()===n.toLowerCase())||0).filter(Boolean);
  mb.sets=[sets[0]||0,sets[1]||0];const SM={'SPD':8,'HP%':2,'ATK%':4,'DEF%':6,'CRITDMG':10,'CD%':10,'CR%':9,'CRITRATE':9,'RES%':11,'ACC%':12};const mm=(r.mains||'').replace(/[()]/g,'').split('/').map(x=>SM[x.trim().toUpperCase()]||0);mb.mains={2:mm[0]||0,4:mm[1]||0,6:mm[2]||0}}
function ozUsageFor(content){const c=String(content||'');if(/^(giants|dragons|necro|spirit|punisher|steel)_|^rift$|^raid$|^dh$/.test(c))return 'Farming';if(c==='toa')return 'Trial of Ascension';if(/^arena/.test(c))return 'Arena';if(c==='siege'||c==='gw')return 'Guild Content';return null}
function ozAutoRec(mb){const t=OZ.sel.map(id=>ozTeam(id)).find(t=>t&&t.name===mb.team);const use=t&&ozUsageFor(t.content);if(!use)return;const m=mOfUid(mb.uid);const r=m&&(m.builds||[]).find(b=>b.usage===use);if(r)ozApplyRec(mb,r);
  // damage dealers: their scaling stat on slots 2 and 6, no SPD on slot 2 unless a speed target asks for it
  if(mbIsDD(mb)){const sc={hp:2,atk:4,def:6,spd:4}[artSkillInfo(mb.uid).scale]||4;if(mb.mains[2]===8&&!(mb.targets&&mb.targets.spd))mb.mains[2]=sc;if(!mb.mains[6]||mb.mains[6]===8)mb.mains[6]=sc}}

// a team set in the game for this content (from the export), or for a harder level of the same dungeon
function ozGameTeam(content){const isGame=t=>/^(cur|siege|arena)/.test(t.id)&&t.rows.some(r=>r.units.length);
  for(const c of [content].concat(ozHarder(content))){const t=__BOOT.teams.find(x=>isGame(x)&&x.content===c);if(t)return t}return null}
