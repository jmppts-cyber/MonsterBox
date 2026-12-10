/* ===== Speed tuning: meta turn order + dungeon speed rules, balanced across every team ===== */
const SPGAP=3;
const SP_LAST=new Set(['Verdehile']); // meta: acts after the team so his crit pushes give everyone an extra turn
const SP_GUIDE=[[/spiritual realm abyss/i,['Sieq','Shaina','Raoq','Astar','Verdehile']]];
const SP_PRESETS=[[/punisher/i,{min:175,src:'SWGT: outspeed the Punisher boss (175)'}],[/spiritual realm abyss/i,{min:145,spread:20,src:'mobi.gg: Spiritual Abyss team within a 20 SPD band (145–165)'}],[/siege/i,{lead:200,src:'Siege: lead monster at 200+'}]];
const SP_TIERS=['Speed / attack bar buffer','Debuffer','Healer / cleanser','Damage dealer','Acts last'];
function spPreset(team){for(const [re,p] of SP_PRESETS)if(re.test(team))return Object.assign({},p);return {}}
const SPROLE=new Map();
function spRole(uid){if(SPROLE.has(uid))return SPROLE.get(uid);const m=mOfUid(uid);let r=4;
  if(m){const txt=(m.sk||[]).map(s=>s.d||'').join(' ').toLowerCase();const sup=/support|hp|defense/i.test(m.ty||'');
    if(SP_LAST.has(m.n))r=5;
    else if(/(attack bar|attack gauge)s? of all allies|attack speed of all allies|(attack power|critical rate|defense)[^.]{0,40}of all allies/.test(txt))r=1;
    else if(sup&&/recover\w*[^.]{0,30}hp|removes?[^.]{0,40}harmful|heals?[^.]{0,20}hp/.test(txt))r=3;
    // debuffer only if the debuff is reliable (no % chance) or the monster is a support
    else if(txt.split('.').some(t=>/decreas\w*[^.]{0,30}(defense|attack speed|attack bar)|weaken\w*[^.]{0,30}defense|removes?[^.]{0,30}beneficial|blocks? beneficial|slow/.test(t)&&(sup||!/chance/.test(t))))r=2}
  SPROLE.set(uid,r);return r}
// ordered groups for a team: each group must act before the next one
function spGroups(team,uids,spdOf){const g=SP_GUIDE.find(([re])=>re.test(team));
  if(g){const idx=u=>{const m=mOfUid(u);const i=m?g[1].indexOf(m.n):-1;return i<0?99:i};const L=uids.slice().sort((a,b)=>idx(a)-idx(b)||spRole(a)-spRole(b));return L.map(u=>[u])}
  // Siege/Arena defenses and the raid have no fixed meta turn order: speed rules only
  if(/siege|arena|chaos beast|raid/i.test(team))return [uids.slice().sort((a,b)=>(spdOf[b]||0)-(spdOf[a]||0))];
  const tiers=[1,2,3,4,5];
  const G=tiers.map(t=>uids.filter(u=>spRole(u)===t).sort((a,b)=>(spdOf[b]||0)-(spdOf[a]||0))).filter(x=>x.length);return G}
function spTeams(members){const T=new Map();members.forEach(mb=>[mb.team||''].concat(mb.also||[]).forEach(t=>{if(!t||/extras/i.test(t))return;if(!T.has(t))T.set(t,[]);if(!T.get(t).includes(mb.uid))T.get(t).push(mb.uid)}));return T}
function spRules(team,rules){return Object.assign(spPreset(team),(rules||{})[team]||{})}
function spdOfMembers(members){const R=new Map(cur_().runes.map(r=>[r[0],r]));const o={};members.forEach(mb=>{const u=unitById(mb.uid);if(!u)return;o[mb.uid]=totals(baseOf(u),planRunes(mb,R),true).spd});return o}
// check one team: returns {issues:[], ladder:[{uid,spd,bad}]}
function spCheck(team,uids,spdOf,rules){const ru=spRules(team,rules);const G=spGroups(team,uids,spdOf);const issues=[];const bad=new Set();const name=u=>uname(unitById(u));
  for(let i=0;i<G.length-1;i++){const a=G[i],b=G[i+1];const lo=Math.min(...a.map(u=>spdOf[u])),hi=Math.max(...b.map(u=>spdOf[u]));if(lo<hi+SPGAP){a.concat(b).forEach(u=>bad.add(u));issues.push(`${a.map(name).join('/')} should act before ${b.map(name).join('/')} (needs ${SPGAP}+ SPD more)`)}}
  uids.forEach(u=>{const s=spdOf[u];if(ru.min&&spRole(u)!==5&&s<ru.min){bad.add(u);issues.push(`${name(u)} ${s} is under ${ru.min}`)}if(ru.max&&s>ru.max){bad.add(u);issues.push(`${name(u)} ${s} is over ${ru.max}`)}});
  if(ru.spread&&uids.length>1){const v=uids.map(u=>spdOf[u]);const sp=Math.max(...v)-Math.min(...v);if(sp>ru.spread){uids.forEach(u=>{if(spdOf[u]<Math.max(...v)-ru.spread)bad.add(u)});issues.push(`speeds spread ${sp} apart; should be within ${ru.spread}`)}}
  if(ru.lead&&G.length){const f=G[0].slice().sort((a,b)=>spdOf[b]-spdOf[a])[0];if(spdOf[f]<ru.lead){bad.add(f);issues.push(`${name(f)} leads at ${spdOf[f]}, needs ${ru.lead}`)}}
  return {issues,groups:G,ladder:G.flat().map(u=>({uid:u,spd:spdOf[u],bad:bad.has(u),tier:spRole(u)}))}}
function spLadderHTML(team,uids,spdOf,rules){const c=spCheck(team,uids,spdOf,rules);const ru=spRules(team,rules);
  return `<div class="spl"><div class="splh"><b>Turn order</b>${ru.min||ru.max||ru.lead||ru.spread?`<span class="note">${[ru.min?'min '+ru.min:'',ru.max?'max '+ru.max:'',ru.spread?'within '+ru.spread:'',ru.lead?'lead '+ru.lead+'+':''].filter(Boolean).join(' · ')}</span>`:''}<span class="${c.issues.length?'bad':'ok'}">${c.issues.length?c.issues.length+' issue'+(c.issues.length>1?'s':''):'✓ in order'}</span></div>
   <div class="splr">${c.ladder.map((x,i)=>{const u=unitById(x.uid);const nx=c.ladder[i+1];return `<span class="spm${x.bad?' bad':''}" data-mon="${x.uid}" title="${esc(SP_TIERS[x.tier-1])}">${monAv(u)}<span><b>${x.spd}</b><span class="note">${esc(uname(u))}</span></span></span>${nx?`<span class="spg">›</span>`:''}`}).join('')}</div>
   ${c.issues.length?`<ul class="spi">${c.issues.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}</div>`}
// work out the speed each monster should end at, balanced across all its teams (earlier teams win true conflicts)
function spNeeds(members,rules,order,stuck){const spd=spdOfMembers(members);const T=spTeams(members);const names=[...T.keys()].sort((a,b)=>{const ia=order.indexOf(a),ib=order.indexOf(b);return (ia<0?99:ia)-(ib<0?99:ib)});
  const floor={},cap={},capT={},floorT={};let warn=[];
  names.forEach((t,ti)=>{const ru=spRules(t,rules);const U=T.get(t);const G=spGroups(t,U,spd);
    U.forEach(u=>{if(ru.min&&spRole(u)!==5&&(floor[u]||0)<ru.min){floor[u]=ru.min;floorT[u]=ti}if(ru.max&&(cap[u]===undefined||ru.max<cap[u])){cap[u]=ru.max;capT[u]=ti}});
    if(ru.lead&&G.length){const f=G[0].slice().sort((a,b)=>spd[b]-spd[a])[0];if((floor[f]||0)<ru.lead){floor[f]=ru.lead;floorT[f]=ti}}});
  // monsters that couldn't get any faster last round: treat their current speed as a ceiling so the solver slows the other side instead
  (stuck||new Map()).forEach((v,u)=>{if(cap[u]===undefined||v<cap[u]){cap[u]=v;capT[u]=99}});
  Object.keys(floor).forEach(u=>{if(cap[u]!==undefined&&floor[u]>cap[u]&&capT[u]===99){delete cap[u];return}if(cap[u]!==undefined&&floor[u]>cap[u]){const nm=uname(unitById(+u));if(true){warn.push(`${nm}: ${names[capT[u]]} wants max ${cap[u]} but ${names[floorT[u]]} needs ${floor[u]}; kept ${names[floorT[u]]}'s rule`);delete cap[u]}else{warn.push(`${nm}: ${names[floorT[u]]} needs ${floor[u]} but ${names[capT[u]]} wants max ${cap[u]}; kept ${names[capT[u]]}'s rule`);delete floor[u]}}});
  // order edges (a must beat b), tagged with team priority; group membership is fixed from current speeds
  let E=[];names.forEach((t,ti)=>{const G=spGroups(t,T.get(t),spd);for(let i=0;i<G.length-1;i++)G[i].forEach(a=>G[i+1].forEach(b=>E.push([a,b,ti])))});
  const SPR=names.map(t=>[spRules(t,rules).spread||0,T.get(t)]).filter(x=>x[0]>0);
  const spreadU=new Set(SPR.flatMap(x=>x[1]));
  let s;for(let tries=0;tries<names.length+1;tries++){s={};members.forEach(mb=>{const u=mb.uid;let v=spreadU.has(u)?(floor[u]||0):Math.max(spd[u]||0,floor[u]||0);if(cap[u]!==undefined&&v>cap[u])v=cap[u];s[u]=v});
    let last=new Set(),conv=false;
    for(let it=0;it<60;it++){let ch=false;last=new Set();E.forEach((e,ei)=>{const [a,b]=e;if(s[a]<s[b]+SPGAP){const up=s[b]+SPGAP;if(cap[a]===undefined||up<=cap[a]){s[a]=up;ch=true;last.add(ei)}else{const dn=s[a]-SPGAP;if(dn>=(floor[b]||0)&&dn<s[b]){s[b]=dn;ch=true;last.add(ei)}}}});
      SPR.forEach(([w,U])=>{const mx=Math.max(...U.map(u=>s[u]));U.forEach(u=>{if(s[u]<mx-w){s[u]=mx-w;ch=true}})});
      if(!ch){conv=true;break}if(Object.values(s).some(v=>v>320))break}
    if(conv)break;
    // circular orders between teams: drop the lowest-priority team's order rules and try again
    const L=[...last].map(i=>E[i]);if(!L.length)break;const drop=Math.max(...L.map(e=>e[2]));const gone=new Set([...last].filter(i=>E[i][2]===drop));
    [...gone].forEach(i=>{const [a,b]=E[i];warn.push(`${names[drop]}: ${uname(unitById(a))} before ${uname(unitById(b))} clashes with a higher-priority team, so it wasn't enforced`)});E=E.filter((e,i)=>!gone.has(i))}
  warn=[...new Set(warn)];
  // band ceiling for spread teams: everyone within w of the slowest required speed
  SPR.forEach(([w,U])=>{const lo=Math.min(...U.map(u=>s[u]));U.forEach(u=>{if(cap[u]===undefined||lo+w<cap[u])cap[u]=Math.max(lo+w,s[u])})});
  return {want:s,now:spd,cap,floor,warn,spreadU}}
// re-pick runes for monsters whose speed doesn't fit; keeps everyone else's runes. Returns a report.
function spTune(members,rules,order){const log=[];let warn=[];const stuck=new Map();
  for(let round=0;round<5;round++){const N=spNeeds(members,rules,order,stuck);warn=N.warn;let changed=0;
    members.forEach(mb=>{const w=N.want[mb.uid],n=N.now[mb.uid];if(w===undefined||n===undefined)return;const cu=N.cap[mb.uid];const hiNeed=w>n;const lowTo=cu!==undefined&&n>cu?cu:(w<n&&!N.spreadU.has(mb.uid)?w:null);if(!hiNeed&&lowTo===null)return;
      const used=new Set();members.forEach(o=>{if(o!==mb)Object.values(o.runes).forEach(id=>id&&used.add(id))});
      const t=Object.assign({},mb,{targets:Object.assign({},mb.targets),_cap:undefined});if(hiNeed)t.targets.spd=Math.max(mb.targets.spd||0,w);if(lowTo!==null&&!hiNeed){t._cap=lowTo;t.targets.spd=Math.max(N.floor[mb.uid]||0,lowTo-6)}
      Object.values(mb.stones||{}).forEach(L=>stoneGive(STPOOL,L));const pick=optimizeOne(t,used);const R=new Map(cur_().runes.map(r=>[r[0],r]));const u=unitById(mb.uid);const pst=stoneAssign(t,pick,STPOOL);const ns=totals(baseOf(u),planRunes({runes:pick,stones:pst},R),true).spd;
      if(hiNeed&&ns<w)stuck.set(mb.uid,Math.max(ns,n));const better=hiNeed?ns>n:(ns<n&&ns>=Math.max(N.floor[mb.uid]||0,lowTo-8));mb.spdAim=hiNeed?w:lowTo;const diff=[1,2,3,4,5,6].some(s=>pick[s]!==mb.runes[s]||JSON.stringify(pst[s]||[])!==JSON.stringify((mb.stones||{})[s]||[]));if(better&&diff){log.push(`${uname(u)}: ${n} → ${ns} SPD (aim ${mb.spdAim})`);mb.runes=Object.assign({},pick);mb.stones=pst;changed++}else{Object.values(pst).forEach(L=>stoneGive(STPOOL,L));Object.values(mb.stones||{}).forEach(L=>stoneTake(STPOOL,L))}});
    if(!changed)break}
  return {log,warn}}
// ---- swap suggestions when a monster can't fit two teams' speed needs ----
const SP_RKEY=[[/giant/i,'Giants'],[/dragon/i,'Dragons'],[/necro/i,'Necro'],[/spiritual/i,'Spiritual'],[/steel/i,'SteelFortress'],[/punisher/i,'PunisherCrypt'],[/tower|toa/i,'ToA'],[/rift beast/i,'Rift'],[/dimensional/i,'DimHole'],[/siege|guild/i,'GuildWars'],[/arena/i,'Arena']];
const spRKey=t=>(SP_RKEY.find(([re])=>re.test(t))||[])[1]||null;
const spRate=(m,k)=>m&&k&&m.ratings&&m.ratings[k]!=null?+m.ratings[k]:null;
function spSwaps(members,rules){const spd=spdOfMembers(members);const T=spTeams(members);const sugg=[];const inTeams=new Map();T.forEach((U,t)=>U.forEach(u=>{if(!inTeams.has(u))inTeams.set(u,[]);inTeams.get(u).push(t)}));
  const badIn=new Map();T.forEach((U,t)=>{if(U.length<2)return;spCheck(t,U,spd,rules).ladder.forEach(x=>{if(x.bad){if(!badIn.has(x.uid))badIn.set(x.uid,new Set());badIn.get(x.uid).add(t)}})});
  badIn.forEach((bt,uid)=>{const teams=inTeams.get(uid)||[];if(teams.length<2)return;const X=mOfUid(uid);if(!X)return;const role=spRole(uid);let best=null;
    const cands=[];teams.forEach(t=>{const U=T.get(t);const key=spRKey(t);const xr=spRate(X,key);
      M.forEach(m=>{if(!m.uid||m.uid===uid||U.includes(m.uid)||m.st<6||m.n===X.n)return;const same=spRole(m.uid)===role;const r=spRate(m,key);const better=r!=null&&xr!=null&&r>xr;if(!same&&!better)return;
        const free=!inTeams.has(m.uid);const score=(r!=null?r:5)+(same?1.5:0)+(free?1:0)+(m.lv>=40?.5:0);cands.push({team:t,out:uid,inn:m.uid,score,same,r,xr,free})})});
    cands.sort((a,b)=>b.score-a.score);const alts=[];cands.forEach(c=>{if(alts.length<3&&!alts.some(a=>a.inn===c.inn))alts.push(c)});
    if(alts.length)sugg.push(Object.assign({},alts[0],{alts}))});
  return sugg}
function spSwapHTML(s,where){const X=unitById(s.out);if(!X)return '';const alts=(s.alts||[s]).filter(o=>unitById(o.inn));if(!alts.length)return '';
  const opt=o=>{const Y=unitById(o.inn);const why=[o.same?'same job':'',o.r!=null?`rated ${o.r}/10 for this content${o.xr!=null?' (vs '+o.xr+')':''}`:'',o.free?'not used in your other teams':''].filter(Boolean).join(', ');
    return `<div class="spopt">${monAv(Y)}<div><b>In ${esc(o.team)}, use <span data-mon="${o.inn}">${esc(uname(Y))}</span></b>${why?`<div class="note">${esc(why)}</div>`:''}</div><button class="btn sm primary" data-spswap="${where}|${esc(o.team)}|${o.out}|${o.inn}">Apply</button></div>`};
  return `<div class="spswap spgroup"><div class="sphead">${monAv(X)}<div><b><span data-mon="${s.out}">${esc(uname(X))}</span> can't fit this team's speed order and another team's at once.</b><div class="note">${alts.length>1?'Pick one of these replacements:':'Suggested replacement:'}</div></div></div>${alts.map(opt).join('')}</div>`}
// make the swap in a members list (roadmap or optimizer), build runes for the newcomer, then re-tune speeds
function spApplySwap(members,team,out,inn,rules,order,P){const X=members.find(m=>m.uid===out);if(!X)return;
  if(X.team===team){const rest=(X.also||[]);if(rest.length){X.team=rest[0];X.also=rest.slice(1)}else X.team=''}else X.also=(X.also||[]).filter(t=>t!==team);
  let Y=members.find(m=>m.uid===inn);
  if(Y){if(Y.team!==team&&!(Y.also||[]).includes(team))Y.also=(Y.also||[]).concat(team)}
  else{const m=mOfUid(inn);const b=(m&&m.builds&&m.builds[0])||{};const sets=String(b.sets||'').split('/').map(x=>setIdOf(x.replace(/^[\d.]+x\s*/,'').trim())).filter(Boolean).slice(0,2);const mn=String(b.mains||'').replace(/[()]/g,'').split('/').map(x=>x.trim().replace(/^CD%$/i,'Crit Dmg').replace(/^CR%$/i,'Crit Rate'));
    Y={uid:inn,team,also:[],targets:X.targets&&X.targets.spd?{spd:X.targets.spd}:{},sets:[sets[0]||0,sets[1]||0],mains:{2:mainId(mn[0]),4:mainId(mn[1]),6:mainId(mn[2])},runes:{},stones:{},base:{},note:'Swapped in for '+uname(unitById(out))};
    const used=new Set();members.forEach(o=>Object.values(o.runes||{}).forEach(id=>id&&used.add(id)));const pick=optimizeOne(Y,used);Y.runes=Object.assign({},pick);Y.stones=stoneAssign(Y,Y.runes,P);
    const R=new Map(cur_().runes.map(r=>[r[0],r]));Object.values(Y.runes).forEach(id=>{const r=R.get(id);if(r)Y.base[id]=JSON.parse(JSON.stringify(r))});members.push(Y);artFill(members)}
  // the box's own copy of that team follows the swap
  const AU=(OZ&&OZ.members===members&&OZ.auto)||((RMS.find(r=>r.members===members)||{}).auto)||{};const at=Object.values(AU).find(a=>a.name===team);
  if(at){const ko=keyOfUid(out),ki=keyOfUid(inn);at.rows.forEach(r=>r.mons=r.mons.map(k=>k===ko?ki:k))}
  const bt=at?null:__BOOT.teams.find(t=>t.name===team);if(bt){bt.rows.forEach(r=>r.units=r.units.map(u=>u===out?inn:u));if(bt.leader===out)bt.leader=inn;bt.fromGame=false;saveTeams()}
  spTune(members,rules,order)}
