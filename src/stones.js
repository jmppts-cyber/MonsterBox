/* ===== Amplify (grindstones) and Conversion (enchanted gems) stones ===== */
// export craft_type: 1 gem, 2 grind, 3 immemorial gem, 4 immemorial grind, 5 ancient gem, 6 ancient grind; id = set*10000 + stat*100 + grade
const STONE_T={1:['conv',''],2:['amp',''],3:['conv','Immemorial'],4:['amp','Immemorial'],5:['conv','Ancient'],6:['amp','Ancient']};
const STONE_NAME={conv:'Conversion stone',amp:'Amplify stone'};
const AMP_STATS=[1,2,3,4,5,6,8];
function stoneList(){const out=[];((cur_()||{}).craft||[]).forEach(([ty,id,n])=>{const k=STONE_T[ty];if(!k)return;out.push({ty,kind:k[0],src:k[1],set:Math.floor(id/10000),stat:Math.floor(id/100)%100,gr:id%100,n:n||1})});return out}
function stoneRange(kind,stat,gr){const M=kind==='conv'?GEM:GRIND;const e=M&&M[stat]&&M[stat].range&&M[stat].range[gr%10];return e?[e.min,e.max]:null}
const stoneMid=(kind,stat,gr)=>{const r=stoneRange(kind,stat,gr);return r?Math.round((r[0]+r[1])/2):0};
const stoneKey=s=>s.ty+'|'+s.set+'|'+s.stat+'|'+s.gr;
// stones set aside by saved roadmaps (except the one being edited)
function stoneReserved(skipId){const m=new Map();RMS.forEach(rm=>{if(rm.id===skipId)return;rm.members.forEach(mb=>Object.values(mb.stones||{}).forEach(L=>L.forEach(x=>{if(stoneDone(mb,x))return;m.set(x.key,(m.get(x.key)||0)+1)})))});return m}
// a pool the optimizer draws from: Map key -> {stone, left}
let STPOOL=null;
function stonePoolFresh(skipId){const res=stoneReserved(skipId);const P=new Map();stoneList().forEach(s=>{const k=stoneKey(s);const e=P.get(k)||{s,left:0};e.left+=s.n;P.set(k,e)});res.forEach((n,k)=>{const e=P.get(k);if(e)e.left=Math.max(0,e.left-n)});
  P.idx=new Map();P.forEach(e=>{const k=e.s.kind+'|'+e.s.stat;if(!P.idx.has(k))P.idx.set(k,[]);P.idx.get(k).push(e)});return P}
function stoneGive(P,uses){(uses||[]).forEach(x=>{const e=P&&P.get(x.key);if(e)e.left++})}
function stoneFits(s,r){const anc=r[3]>10;if(anc!==(s.src==='Ancient')&&s.src!=='Immemorial')return false;return s.set===99||s.set===r[1]}
function stoneBest(P,kind,stat,r){let best=null;(P.idx.get(kind+'|'+stat)||[]).forEach(e=>{const s=e.s;if(e.left<=0||s.kind!==kind||s.stat!==stat||!stoneFits(s,r))return;if(!best||s.gr%10>best.s.gr%10||(s.gr%10===best.s.gr%10&&s.set!==99&&best.s.set===99))best=e});return best}
// best way to improve one rune for a monster with weights w, using stones left in P. Returns {r: virtual rune, uses:[...]} or null
function stoneEnhance(r,w,P,keep){if(!P)return null;keep=keep||new Set();const subs=r[9].map(x=>x.slice());const uses=[];const main=r[7][0];const inn=r[8]&&r[8][0];
  const val=x=>(w[x[0]]||0)*(x[1]+(x[3]||0))/(ROLLMAX[x[0]]||8);
  const gemmed=subs.findIndex(x=>x[2]);const cand=gemmed>=0?[gemmed]:subs.map((x,i)=>i);let bestG=null;
  cand.forEach(i=>{if(keep.has(subs[i][0])||(w[subs[i][0]]||0)>0)return;const cur=val(subs[i]);Object.keys(w).map(Number).forEach(t=>{if(!(w[t]>0)||t===main||t===inn||subs.some((x,j)=>j!==i&&x[0]===t)||t===subs[i][0])return;const e=stoneBest(P,'conv',t,r);if(!e)return;const v=stoneMid('conv',t,e.s.gr);const gain=w[t]*v/(ROLLMAX[t]||8)-cur;if(gain>.25&&(!bestG||gain>bestG.gain))bestG={i,t,v,e,gain}})});
  if(bestG){const from=subs[bestG.i];uses.push({kind:'conv',key:stoneKey(bestG.e.s),gr:bestG.e.s.gr,set:bestG.e.s.set,src:bestG.e.s.src,from:from[0],fromV:from[1]+(from[3]||0),to:bestG.t,val:bestG.v});subs[bestG.i]=[bestG.t,bestG.v,1,0]}
  subs.forEach((x,i)=>{if(!AMP_STATS.includes(x[0])||!(w[x[0]]>=1))return;const e=stoneBest(P,'amp',x[0],r);if(!e)return;const v=stoneMid('amp',x[0],e.s.gr);if(v>(x[3]||0)){uses.push({kind:'amp',key:stoneKey(e.s),gr:e.s.gr,set:e.s.set,src:e.s.src,stat:x[0],val:v,was:x[3]||0});subs[i]=[x[0],x[1],x[2],v]}});
  if(!uses.length)return null;const v=r.slice();v[9]=subs;return {r:v,uses}}
// take stones from the pool for a final pick; returns the uses actually reserved
function stoneTake(P,uses){if(!P)return uses.slice();const got=[];uses.forEach(x=>{const e=P.get(x.key);if(e&&e.left>0){e.left--;got.push(x)}});return got}
// has this planned stone already been applied in-game (seen in the latest export)?
function stoneDone(mb,x){const id=Object.keys(mb.stones||{}).find(s=>(mb.stones[s]||[]).includes(x));const r=id&&cur_().runes.find(y=>y[0]===mb.runes[id]);if(!r)return false;
  if(x.kind==='conv')return r[9].some(s=>s[0]===x.to&&s[2]);return r[9].some(s=>s[0]===x.stat&&(s[3]||0)>=x.val)}
// the rune as planned: real rune plus any stones not yet applied
function planRune(mb,s,R){const id=mb.runes[s];if(!id)return null;const r=R?R.get(id):cur_().runes.find(y=>y[0]===id);if(!r)return null;const L=(mb.stones||{})[s];if(!L||!L.length)return r;
  const subs=r[9].map(x=>x.slice());L.forEach(x=>{if(stoneDone(mb,x))return;if(x.kind==='conv'){const i=subs.findIndex(y=>y[0]===x.from);if(i>=0)subs[i]=[x.to,x.val,1,0]}else{const i=subs.findIndex(y=>y[0]===x.stat);if(i>=0&&(subs[i][3]||0)<x.val)subs[i][3]=x.val}});const v=r.slice();v[9]=subs;return v}
const planRunes=(mb,R)=>[1,2,3,4,5,6].map(s=>planRune(mb,s,R)).filter(Boolean).concat(mb.arts?[1,2].map(s=>artPseudo(mb.arts[s])).filter(Boolean):[]);
function stoneLine(x){const g=runeQ(x.gr%10)+(x.src?' '+x.src.toLowerCase():'');return x.kind==='conv'?`Convert ${RST[x.from]} ${x.fromV} → ${RST[x.to]} ~${x.val} <span class="note">(${g} conversion stone)</span>`:`Amplify ${RST[x.stat]} to +${x.val} <span class="note">(${g} amplify stone)</span>`}
// ---- database view for stones ----
let STF={stat:0,set:-1,gr:0,src:''};
function stonesDB(kind){const L=stoneList().filter(s=>s.kind===kind);const res=stoneReserved(null);const g=new Map();L.forEach(s=>{const k=stoneKey(s);const e=g.get(k)||Object.assign({},s,{n:0});e.n+=s.n;g.set(k,e)});
  let rows=[...g.values()].filter(s=>(!STF.stat||s.stat===STF.stat)&&(STF.set<0||s.set===STF.set)&&(!STF.gr||s.gr%10===STF.gr)&&(STF.src===''||s.src===(STF.src==='-'?'':STF.src))).sort((a,b)=>b.gr%10-a.gr%10||a.stat-b.stat||a.set-b.set);
  const total=rows.reduce((a,s)=>a+s.n,0);const stats=kind==='amp'?AMP_STATS:[1,2,3,4,5,6,8,9,10,11,12];
  return `<div class="panel"><div class="stfrow">
    <select data-stf="stat"><option value="0">Any stat</option>${stats.map(t=>`<option value="${t}"${STF.stat===t?' selected':''}>${RST[t]}</option>`).join('')}</select>
    <select data-stf="set"><option value="-1">Any set</option><option value="99"${STF.set===99?' selected':''}>Immemorial (any rune set)</option>${Object.entries(RSETS).map(([id,n])=>`<option value="${id}"${STF.set===+id?' selected':''}>${esc(n)}</option>`).join('')}</select>
    <select data-stf="gr"><option value="0">Any grade</option>${[5,4,3,2,1].map(q=>`<option value="${q}"${STF.gr===q?' selected':''}>${runeQ(q)}</option>`).join('')}</select>
    <select data-stf="src"><option value="">Normal + Ancient + Immemorial</option><option value="-"${STF.src==='-'?' selected':''}>Normal runes only</option><option value="Ancient"${STF.src==='Ancient'?' selected':''}>Ancient</option><option value="Immemorial"${STF.src==='Immemorial'?' selected':''}>Immemorial</option></select>
    <span class="note">${total} ${STONE_NAME[kind].toLowerCase()}s</span></div>
    <p class="note">${kind==='amp'?'Amplify stones raise a substat the rune already has (HP, ATK, DEF and SPD only). Each one works on runes of its set; Immemorial ones work on any set; Ancient ones only on Ancient runes.':'Conversion stones swap one substat for another (not the main stat or innate stat, and one converted substat per rune). Each one works on runes of its set; Immemorial ones work on any set; Ancient ones only on Ancient runes.'} The optimizer plans with them and sets them aside in your roadmaps.</p>
    <div class="stgrid">${rows.map(s=>{const rg=stoneRange(kind,s.stat,s.gr);const k=stoneKey(s);const rv=Math.min(s.n,res.get(k)||0);return `<div class="stc"><span class="stq q${s.gr%10}">${runeQ(s.gr%10)}</span>${s.set===99?'<span class="stset">Any set</span>':`<span class="stset"><img src="${RI[RSETS[s.set]]||''}" alt="">${esc(RSETS[s.set]||'?')}</span>`}<b>${RST[s.stat]}</b><span class="note">${rg?(kind==='amp'?'+':'')+rg[0]+'–'+rg[1]:''}${s.src?' · '+s.src:''}</span><span class="stn">×${s.n}${rv?` <span class="note">(${rv} planned)</span>`:''}</span></div>`}).join('')||'<p class="note">None match.</p>'}</div></div>`}
function stonesBind(){const v=$('runesView');v.querySelectorAll('[data-stf]').forEach(x=>x.onchange=()=>{const k=x.dataset.stf;STF[k]=k==='src'?x.value:+x.value;renderRunes()})}

let DBMODE='runes';
function dbModeBar(){return `<div class="dbmode" role="tablist">${[['runes','Runes'],['arts','Artifacts'],['amp','Amplify stones'],['conv','Conversion stones']].map(([k,l])=>`<button role="tab" data-dbm="${k}" aria-selected="${DBMODE===k}">${l}</button>`).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dbm]');if(b){DBMODE=b.dataset.dbm;renderRunes()}});
document.addEventListener('change',e=>{const x=e.target.closest&&e.target.closest('[data-stf]');if(x){const k=x.dataset.stf;STF[k]=k==='src'?x.value:+x.value;renderRunes()}});
// unleveled runes with speed that could close a speed gap
function spdPotential(r){const rollsLeft=Math.max(0,4-Math.floor(Math.min(r[6],12)/3));const sub=r[9].find(x=>x[0]===8);const has=(sub?sub[1]+(sub[3]||0):0)+(r[8]&&r[8][0]===8?r[8][1]:0);
  const canGet=sub||r[9].length<4;return {now:has+(r[7][0]===8?mainAt15(r):0),max:has+(r[7][0]===8?mainAt15(r):0)+(canGet?rollsLeft*6:0),rollsLeft}}
function spdIdeas(mb,need){const used=new Set();RMS.forEach(rm=>rm.members.forEach(m=>Object.values(m.runes).forEach(id=>used.add(id))));const R=cur_().runes;const out=[];
  [1,2,3,4,5,6].forEach(s=>{const pr=planRune(mb,s);if(!pr)return;const cur=pr[9].filter(x=>x[0]===8).reduce((a,x)=>a+x[1]+(x[3]||0),0)+(pr[7][0]===8?mainAt15(pr):0);
    R.filter(r=>r[2]===s&&r[1]===pr[1]&&r[6]<12&&!used.has(r[0])&&r[4]%10>=5&&(s%2===1||!mb.mains[s]||r[7][0]===mb.mains[s])).forEach(r=>{const p=spdPotential(r);if(p.max-cur>=Math.min(need,6))out.push({r,s,gain:p.max-cur,p})})});
  return out.sort((a,b)=>b.gain-a.gain).slice(0,3)}

// what stones may aim for: only the stats this monster has targets for (speed too if it has a speed aim);
// never convert away its main-stat choices, or crit stats on damage dealers
function stoneAims(mb){const map={hp:[2,1],atk:[4,3],def:[6,5],spd:[8],cr:[9],cd:[10],res:[11],acc:[12]};const w={};
  Object.entries(mb.targets||{}).forEach(([k,v])=>{if(v>0)(map[k]||[]).forEach((t,i)=>w[t]=i?.3:1)});if(mb.spdAim||mb._cap===undefined&&mb.targets&&mb.targets.spd)w[8]=1;if(mb._cap)delete w[8];
  const keep=new Set([2,4,6].map(s=>mb.mains&&mb.mains[s]).filter(Boolean));keep.add(8);const m=mOfUid(mb.uid);if((m&&/attack/i.test(m.ty||''))||w[9]||w[10]){keep.add(9);keep.add(10)}
  return {w,keep}}

// stones only go on runes that are already +15, and only to close a gap to the monster's targets
function stoneAssign(mb,pick,P){const out={};if(!P)return out;const R=new Map(cur_().runes.map(r=>[r[0],r]));const u=unitById(mb.uid);if(!u||!unitMaxed(u))return out;const b=baseOf(u);
  const map={hp:[2,1],atk:[4,3],def:[6,5],spd:[8],cr:[9],cd:[10],res:[11],acc:[12]};const tg=mb.targets||{};
  const plan=()=>planRunes({runes:pick,stones:out},R);
  const {keep}=stoneAims(mb);Object.entries(tg).forEach(([k,v])=>{if(v>0)(map[k]||[]).forEach(e=>keep.add(e))});
  for(const s of [1,2,3,4,5,6]){const r=R.get(pick[s]);if(!r||r[6]<15)continue;const t=totals(b,plan(),true);const w={};
    Object.entries(tg).forEach(([k,v])=>{if(v>0&&t[k]<v)(map[k]||[]).forEach((e,i)=>w[e]=i?.3:1)});if(!Object.keys(w).length)break;
    const e=stoneEnhance(r,w,P,keep);if(!e)continue;const got=stoneTake(P,e.uses);if(got.length)out[s]=got}
  return out}

// stone suggestion for one rune that just reached +15 while its monster is still short of a target
function stoneSuggest(mb,s,P){const R=new Map(cur_().runes.map(r=>[r[0],r]));const r=R.get(mb.runes[s]);const u=unitById(mb.uid);if(!r||!u||r[6]<15||!unitMaxed(u))return null;
  const map={hp:[2,1],atk:[4,3],def:[6,5],spd:[8],cr:[9],cd:[10],res:[11],acc:[12]};const tg=Object.assign({},mb.targets||{});if(mb.spdAim&&mb.spdAim>(tg.spd||0))tg.spd=mb.spdAim;
  const t=totals(baseOf(u),planRunes(mb,R),true);const short={};const w={};Object.entries(tg).forEach(([k,v])=>{if(v>0&&t[k]<v){short[k]=[t[k],v];(map[k]||[]).forEach((e,i)=>w[e]=i?.3:1)}});if(!Object.keys(w).length)return null;
  const {keep}=stoneAims(mb);Object.entries(mb.targets||{}).forEach(([k,v])=>{if(v>0)(map[k]||[]).forEach(e=>keep.add(e))});
  const e=stoneEnhance(planRune(Object.assign({},mb,{stones:{}}),s,R)||r,w,P,keep);if(!e)return null;return {uses:e.uses,short}}

const unitMaxed=u=>!!u&&u[3]>=6&&u[4]>=40;

// where a rune is planned to go in the roadmaps (for the rune cards)
function runeGoesTo(id,wornBy){const out=[];RMS.forEach(rm=>rm.members.forEach(mb=>{if(Object.values(mb.runes||{}).includes(id))out.push(mb)}));if(!out.length)return '';
  const mb=out[0];const u=unitById(mb.uid);if(!u)return '';if(mb.uid===wornBy)return ' · <b style="color:var(--good)">Already on its planned monster</b>';
  return ` · <b style="color:var(--water)">Move to <span data-mon="${mb.uid}">${esc(uname(u))}</span></b>${mb.team?' <span class="note">('+esc(mb.team)+')</span>':''}`}

// click any monster name marked data-mon to pop its full card open
function monPop(uid){const m=mOfUid(+uid);if(!m)return;document.querySelectorAll('.monpop').forEach(x=>x.remove());BIGN=m.key;const html=miniCard({leader:'',rows:[]},m.key);BIGN=null;if(!html)return;
  const ov=document.createElement('div');ov.className='teov monpop';ov.innerHTML=`<div class="monpopbox">${html}</div>`;document.body.appendChild(ov);const el=ov.querySelector('.mc');el.classList.remove('mcov');
  const close=()=>{ov.remove();document.removeEventListener('keydown',esc_)};const esc_=e=>{if(e.key==='Escape')close()};document.addEventListener('keydown',esc_);ov.onclick=e=>{if(e.target===ov)close()};const xh=el.querySelector('.xh');if(xh)xh.onclick=close;
  const p=PBY[m.key]||curPlan(m);const pop=el.querySelector('.rpop');let open=null;
  el.querySelectorAll('.ring .slot').forEach(b=>b.onclick=e=>{e.stopPropagation();const i=+b.dataset.s;if(open===i){open=null;pop.hidden=true;b.setAttribute('aria-pressed','false');return}
    open=i;el.querySelectorAll('.ring .slot').forEach(x=>x.setAttribute('aria-pressed',x===b));pop.innerHTML=`<button class="rpx" aria-label="Close">✕</button>${runeCardHTML(p.runes[i])}`;pop.hidden=false;
    pop.querySelector('.rpx').onclick=()=>{open=null;pop.hidden=true;el.querySelectorAll('.ring .slot').forEach(x=>x.setAttribute('aria-pressed','false'))}})}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-mon]');if(t&&!t.closest('#tourOv')){e.preventDefault();e.stopPropagation();monPop(t.dataset.mon)}},true);

// runes that weren't in the previous export
function newRunesHTML(){if(HIST.length<2)return '<p class="note">Load a second export to see new runes.</p>';const cur=HIST[HIST.length-1],base=HIST[HIST.length-2];const old=new Set(base.runes.map(r=>r[0]));
  const L=cur.runes.filter(r=>!old.has(r[0])).sort((a,b)=>b[4]%10-a[4]%10||b[3]%10-a[3]%10||b[6]-a[6]);if(!L.length)return '<p class="note">No new runes since the previous export.</p>';
  return L.map(r=>{const sg=LOG.filter(x=>x.kind==='rune'&&x.newId===r[0]);return `<article class="rmcard nrcard" style="--sc:var(--water)"><header><img src="${RI[RSETS[r[1]]]||''}" alt=""><h3>${esc(RSETS[r[1]])} ${r[2]} <span class="note">${runeQ(r[4])} · ${r[3]%10}★${r[3]>10?' Ancient':''} · ${sv(r[7][0],r[7][1])}</span></h3><span class="note rmpc">New · <b style="color:var(--fg)">+${r[6]}</b></span></header>
    <div class="rmcols rmwho"><div class="note">${r[11]?'Worn by <span data-mon="'+r[11]+'">'+esc(String(r[10]).replace(/\s*\(\d★\)$/,''))+'</span>':esc(r[10]||'Inventory')}</div><div class="note">${runeGoesTo(r[0],r[11]).replace(/^ · /,'')}</div></div>
    <div class="nrsubs note">${r[8]&&r[8][0]?`<div class="inn">${sv(r[8][0],r[8][1])}</div>`:''}${r[9].map(x=>`<div>${sv(x[0],x[1]+(x[3]||0))}</div>`).join('')||'<div>No substats yet</div>'}</div>
    ${sg.length?`<p class="note" style="color:var(--water);margin:6px 0 0">Could beat a planned rune: ${sg.map(x=>esc(x.title)).join('; ')}</p>`:''}</article>`}).join('')}
