/* ===== Boot: load the remembered export (or ask for one), then build the app's data ===== */
const D=window.MB_DATA||{mons:[],names:{},rmaps:{}};
const MICONS=window.MB_MICONS||{},SICONS=window.MB_SICONS||{},RICONS=window.MB_RICONS||{};
const mbMatch=mbMatcher(D);
const BIDB={db:null,async open(){if(this.db)return this.db;this.db=await new Promise((res,rej)=>{const q=indexedDB.open('monster-box-v2',1);q.onupgradeneeded=()=>{const d=q.result;d.createObjectStore('snaps',{keyPath:'k'});d.createObjectStore('kv')};q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)});return this.db},
  async all(){const d=await this.open();return new Promise(res=>{const q=d.transaction('snaps').objectStore('snaps').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])})},
  async put(s){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('snaps','readwrite');t.objectStore('snaps').put(s);t.oncomplete=res;t.onerror=()=>rej(t.error)})},
  async get(k){const d=await this.open();return new Promise(res=>{const q=d.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>res(undefined)})},
  async set(k,v){const d=await this.open();return new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,k);t.oncomplete=res;t.onerror=()=>rej(t.error)})}};
window.MNAMES=window.MNAMES||{};
const UNKIMG='data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20100%20100%22%3E%3Cdefs%3E%3CradialGradient%20id%3D%22g%22%20cx%3D%2250%25%22%20cy%3D%2245%25%22%20r%3D%2265%25%22%3E%3Cstop%20offset%3D%220%22%20stop-color%3D%22%235EA0FF%22%2F%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%231B4FB0%22%2F%3E%3C%2FradialGradient%3E%3C%2Fdefs%3E%3Crect%20width%3D%22100%22%20height%3D%22100%22%20fill%3D%22url%28%23g%29%22%2F%3E%3Cg%20fill%3D%22%230d1422%22%3E%3Cpath%20d%3D%22M30%2030%20L24%208%20L40%2024Z%22%2F%3E%3Cpath%20d%3D%22M70%2030%20L76%208%20L60%2024Z%22%2F%3E%3Cpath%20d%3D%22M26%2058%20C10%2050%206%2038%208%2030%20C16%2038%2022%2042%2030%2046Z%22%2F%3E%3Cpath%20d%3D%22M74%2058%20C90%2050%2094%2038%2092%2030%20C84%2038%2078%2042%2070%2046Z%22%2F%3E%3Cellipse%20cx%3D%2250%22%20cy%3D%2240%22%20rx%3D%2224%22%20ry%3D%2221%22%2F%3E%3Cellipse%20cx%3D%2250%22%20cy%3D%2274%22%20rx%3D%2222%22%20ry%3D%2222%22%2F%3E%3Cellipse%20cx%3D%2236%22%20cy%3D%2295%22%20rx%3D%228%22%20ry%3D%226%22%2F%3E%3Cellipse%20cx%3D%2264%22%20cy%3D%2295%22%20rx%3D%228%22%20ry%3D%226%22%2F%3E%3Cpath%20d%3D%22M68%2082%20C82%2084%2088%2076%2090%2068%20C84%2072%2078%2074%2070%2072Z%22%2F%3E%3C%2Fg%3E%3Ctext%20x%3D%2250%22%20y%3D%2266%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%20Black%2CArial%2Csans-serif%22%20font-weight%3D%22900%22%20font-size%3D%2252%22%20fill%3D%22%23F3C870%22%20stroke%3D%22%230d1422%22%20stroke-width%3D%223%22%20paint-order%3D%22stroke%22%3E%3F%3C%2Ftext%3E%3C%2Fsvg%3E';
const EL5={1:'Water',2:'Fire',3:'Wind',4:'Light',5:'Dark'};
function unitInfo(u){return mbMatch({mid:u.unit_master_id,cls:u.class,lvl:u.unit_level,hp:u.con*15,atk:u.atk,def:u.def,spd:u.spd,cr:u.critical_rate,cd:u.critical_damage,res:u.resist,acc:u.accuracy})}
function nameOfUnit(u){const r=unitInfo(u);if(!r)return 'Unknown monster ('+EL5[u.attribute]+')';if(r.i==null)return r.name;return r.unaw||D.mons[r.i].n}
async function ingestExport(text,label,check){let E;try{E=JSON.parse(text)}catch(e){return 'That file is not a readable export.'}
  if(!E.unit_list||!E.runes)return 'That file does not look like a Summoners War Exporter file (it has no monsters or runes).';
  const s=rsnapBuild(E,nameOfUnit);s.k=s.wiz+'_'+s.ts;s.label=label||'';
  // keep each unit's master id + stats needed to rebuild matches without the export
  s.raw=E.unit_list.map(u=>[u.unit_id,u.unit_master_id,u.class,u.unit_level,u.con*15,u.atk,u.def,u.spd,u.critical_rate,u.critical_damage,u.resist,u.accuracy,u.attribute]);
  if(check&&!(await check(s)))return 'cancel';
  const all=await BIDB.all();const dup=all.some(x=>x.k===s.k);
  await BIDB.put(s);await BIDB.set('active',s.wiz);
  return dup?'':null}
function welcome(msg){document.getElementById('boot').innerHTML=`<div class="welcome"><h1>Monster Box</h1>
  <p>Load your <b>Summoners War Exporter</b> file to begin. It's the <code>.json</code> file the exporter saves (named after your account, like <code>YourName-12345678.json</code>).</p>
  <div class="drop" id="drop"><p><b>Drop the export file here</b><br>or</p><p><button class="btn primary" id="pick">Choose export file</button> <button class="btn" id="pickDir">Choose exporter folder</button></p></div>
  ${msg?`<p class="bootmsg">${msg.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]))}</p>`:''}
  <p class="note">Everything stays in this browser on this computer. Nothing is uploaded anywhere.</p></div>`;
  const go=async(f)=>{document.getElementById('pick').textContent='Loading…';const r=await ingestExport(await f.text(),f.name);if(r)welcome(r);else location.reload()};
  document.getElementById('pick').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>i.files[0]&&go(i.files[0]);i.click()};
  document.getElementById('pickDir').onclick=async()=>{if(!window.showDirectoryPicker){welcome('This browser cannot open folders. Use "Choose export file" (Chrome and Edge can open folders).');return}
    try{const h=await showDirectoryPicker({id:'swex',mode:'read'});await BIDB.set('dir',h);const f=await newestJson(h);if(!f){welcome('No export (.json) file in that folder.');return}go(f)}catch(e){if(e.name!=='AbortError')welcome('Could not open that folder: '+e.message)}};
  const dz=document.getElementById('drop');['dragenter','dragover'].forEach(t=>dz.addEventListener(t,e=>{e.preventDefault();dz.classList.add('on')}));['dragleave','drop'].forEach(t=>dz.addEventListener(t,e=>{e.preventDefault();dz.classList.remove('on')}));
  dz.addEventListener('drop',e=>{const f=e.dataTransfer.files[0];if(f)go(f)})}
async function newestJson(h){let best=null;for await(const [n,f] of h.entries()){if(f.kind!=='file'||!/\.json$/i.test(n))continue;const file=await f.getFile();if(!best||file.lastModified>best.lastModified)best=file}return best}
window.addEventListener('dragover',e=>e.preventDefault());window.addEventListener('drop',e=>e.preventDefault());

// ---- derive app data from the active account's newest snapshot ----
const FOUR=new Set([3,5,8,10,11,13]);
const SETB={1:['hp',15,1],2:['def',15,1],3:['spd',25,1],4:['cr',12],5:['cd',40],6:['acc',20],7:['res',20],8:['atk',35,1]};
const SKK={1:'hp',2:'hp',3:'atk',4:'atk',5:'def',6:'def',8:'spd',9:'cr',10:'cd',11:'res',12:'acc'};
function curStats(b,runes){const t=Object.assign({},b);const cnt={};runes.forEach(r=>{cnt[r[1]]=(cnt[r[1]]||0)+1;const add=(ty,v)=>{const k=SKK[ty];if(!k)return;if([2,4,6].includes(ty))t[k]+=b[k]*v/100;else t[k]+=v};add(r[7][0],r[7][1]);if(r[8])add(r[8][0],r[8][1]);r[9].forEach(s=>add(s[0],s[1]+(s[3]||0)))});
  const full=[];for(const [id,c] of Object.entries(cnt)){const n=Math.floor(c/(FOUR.has(+id)?4:2));for(let i=0;i<n;i++)full.push(+id);const bo=SETB[id];if(bo&&n)t[bo[0]]+=bo[2]?b[bo[0]]*bo[1]/100*n:bo[1]*n}
  for(const k in t)t[k]=Math.round(t[k]);t.sets=full;return t}
function buildApp(snap,teamsStore){
  const byUnit=new Map(snap.units.map(u=>[u[0],u]));const runesById=new Map(snap.runes.map(r=>[r[0],r]));const raw=new Map((snap.raw||[]).map(x=>[x[0],x]));
  const species=new Map();
  for(const u of snap.units){const rw=raw.get(u[0]);const info=rw?mbMatch({mid:rw[1],cls:rw[2],lvl:rw[3],hp:rw[4],atk:rw[5],def:rw[6],spd:rw[7],cr:rw[8],cd:rw[9],res:rw[10],acc:rw[11]}):null;
    const el=EL5[u[13]];const rec=info&&info.i!=null?D.mons[info.i]:null;const n=rec?rec.n:(info&&info.name)||'Unknown monster';const key=n+'|'+el+(rec?'':'|'+u[1]);
    const nick=!info&&MNAMES[u[1]]?MNAMES[u[1]]:'';if(nick){u[2]=nick;snap.runes.forEach(r=>{if(r[11]===u[0])r[10]=nick+(u[3]<6?' ('+u[3]+'★)':'')})}
    let s=species.get(key);if(!s){s={key,rec,n:nick||n,e:el,units:[],unk:!info};species.set(key,s)}s.units.push(u)}
  const tsMs=snap.ts*1000;const M=[];
  for(const s of species.values()){const best=s.units.slice().sort((a,b)=>(b[3]*1000+b[4]*10+b[14].length)-(a[3]*1000+a[4]*10+a[14].length))[0];const rec=s.rec||{};
    const runes=best[14].map(id=>runesById.get(id)).filter(Boolean);const b={hp:best[5],atk:best[6],def:best[7],spd:best[8],cr:best[9],cd:best[10],res:best[11],acc:best[12]};const t=curStats(b,runes);(snap.arts||[]).forEach(a=>{if(a[10]!==best[0])return;const k={100:'hp',101:'atk',102:'def'}[a[7][0]];if(k)t[k]+=a[7][1]});
    const setName=t.sets.length?[...new Set(t.sets)].map(id=>(D.rmaps.sets||{})[id]).join(' / '):(runes.length?'Broken sets':'');
    const created=s.units.map(u=>Date.parse(String(u[17]).replace(' ','T'))).filter(x=>!isNaN(x));
    M.push({key:s.key,own:b,bx:s.rec?null:b,unk:!!s.unk,mid:(raw.get(best[0])||[])[1]||0,n:s.n,e:s.e,f:rec.f||'',site:rec.f||'',ns:rec.ns||0,ty:rec.ty||'',url:rec.url||'',img:rec.ic!=null&&MICONS[rec.ic]?MICONS[rec.ic]:UNKIMG,st:best[3],lv:best[4],cnt:s.units.length,uid:best[0],uids:s.units.map(u=>u[0]),
      new:created.length?(tsMs-Math.max(...created))<30*864e5:false,t:[],ratings:rec.r||null,goodFor:rec.gf||'',runeRec:'',skillups:rec.su!=null?Math.max(0,rec.su-best[15]):null,leader:rec.lead||'none',builds:rec.b||[],rta:rec.rta||null,siegeTrend:!!rec.sg,
      sk:rec.sk||[],base40:rec.base||null,cur:runes.length?{set:setName,spd:t.spd,hp:t.hp,def:t.def,atk:t.atk,cr:t.cr,cd:t.cd,res:t.res,acc:t.acc,minRune:Math.min(...runes.map(r=>r[6])),runes:runes.length,arts:best[16],stars:best[3],lvl:best[4]}:null})}
  const keyOfUnit=new Map();M.forEach(m=>m.uids.forEach(id=>keyOfUnit.set(id,m.key)));
  // teams
  const TD=[];const groups=new Map();
  (teamsStore||[]).forEach(t=>{const rows=t.rows.map(r=>({label:r.label||'',mons:r.units.map(id=>keyOfUnit.get(id)).filter(Boolean)})).filter(r=>r.mons.length);if(!rows.length)return;
    const tm={id:t.id,name:t.name,note:t.note||'',leader:keyOfUnit.get(t.leader)||'',rows,group:t.group,content:t.content||''};if(!groups.has(t.group))groups.set(t.group,[]);groups.get(t.group).push(tm);
    rows.forEach(r=>r.mons.forEach(k=>{const m=M.find(x=>x.key===k);if(m&&!m.t.includes(t.name))m.t.push(t.name)}))});
  const ORDER=['Farming','Raid','Siege','Guild War','Arena','Other'];
  [...groups.keys()].sort((a,b)=>(ORDER.indexOf(a)+99)%99-(ORDER.indexOf(b)+99)%99).forEach(g=>TD.push({group:g,teams:groups.get(g)}));
  return {M,TD,keyOfUnit,byUnit}}
const CAIROS=[['giants',"Giant's",7,19],['dragons',"Dragon's",8,20],['necro','Necro',14,21],['spirit','Spiritual Realm',18,22],['steel','Steel Fortress',15,24],['punisher',"Punisher's Crypt",16,23]];
// [key,label,group,max monsters]
const CONTENTS=[];CAIROS.forEach(([k,l,b10,ab])=>{CONTENTS.push([k+'_b10',l+' B10','Farming',5]);if(ab){CONTENTS.push([k+'_abn',l+' Abyss Normal','Farming',5]);CONTENTS.push([k+'_abh',l+' Abyss Hard','Farming',5])}});
CONTENTS.push(['rift','Rift Beasts','Farming',6],['raid','Chaos Beast raid','Raid',6],['toa','Tower of Ascension','Other',5],['dh','Dimensional Hole','Other',4],['siege','Siege defense','Siege',3],['gw','Guild War / World Guild Battle','Guild War',3],['arena','Arena','Arena',4],['arena_atk','Arena attack','Arena',4],['other','Other','Other',0]);
const contentOf=k=>CONTENTS.find(c=>c[0]===k);
// the team currently set in-game for each dungeon (deck_recent_list: type 3 = Cairos, sub = B10 number or abyss*100+1 normal / +2 hard; type 8 = Rift Beasts)
function recentContent(d){if(d.type===3){for(const [k,,b10,ab] of CAIROS){if(d.sub===b10)return k+'_b10';if(ab&&d.sub===ab*100+1)return k+'_abn';if(ab&&d.sub===ab*100+2)return k+'_abh'}}if(d.type===8)return 'rift';if(d.type===9&&d.sub>=1&&d.sub<=3)return 'raid';return null}
const OLDKEYS={giants:'giants_b10',dragons:'dragons_b10',necro:'necro_b10',spirit:'spirit_b10',steel:'steel_b10',punisher:'punisher_b10'};
function syncTeams(T,snap){let ch=false;const n0=T.length;for(let i=T.length-1;i>=0;i--)if(/^saved/.test(T[i].id)||T[i].id==='raid')T.splice(i,1);if(T.length!==n0)ch=true;
  T.forEach(t=>{if(t.content===undefined){ch=true;t.content=t.id==='raid'?'raid':/^siege/.test(t.id)?'siege':t.id==='arena'?'arena':''}if(OLDKEYS[t.content]){t.content=OLDKEYS[t.content];ch=true}});
  const R=(snap.decks&&snap.decks.recent)||[];let rn=0;
  R.slice().sort((a,b)=>a.type-b.type||a.sub-b.sub).forEach(d=>{const k=recentContent(d);if(!k)return;const c=contentOf(k);const id='cur'+d.type+'_'+d.sub;const name=k==='rift'?'Rift Beasts '+(++rn):k==='raid'?'Raid team '+d.sub:c[1];
    let t=T.find(x=>x.id===id);const units=d.units.slice(0,c[3]||99);const sl=d.slots||[];
    const rows=k==='raid'&&sl.length===8?[{label:'Front',units:sl.slice(0,4).filter(Boolean)},{label:'Back',units:sl.slice(4,8).filter(Boolean)}]:[{label:'',units}];
    if(!t){T.push({id,name,group:c[2],content:k,note:k==='raid'?'Rift raid team from the game':'Set in-game for this dungeon',leader:d.leader||units[0],rows,fromGame:true});ch=true}
    else if(t.fromGame&&JSON.stringify(t.rows)!==JSON.stringify(rows)){t.rows=rows;t.leader=d.leader||units[0];ch=true}});
  return ch}
function teamsFromExport(snap){const T=[];const d=snap.decks||{};
  (d.siege||[]).forEach((x,i)=>T.push({id:'siege'+i,name:'Siege defense '+(i+1),group:'Siege',content:'siege',note:'',leader:x.units[0],rows:[{label:'',units:x.units}]}));
  if(d.arena&&d.arena.units.length)T.push({id:'arena',name:'Arena defense',group:'Arena',content:'arena',note:'',leader:d.arena.units[0],rows:[{label:'',units:d.arena.units}]});
  return T}
async function boot(){let snaps=[],active;try{snaps=await BIDB.all();active=await BIDB.get('active')}catch(e){welcome('This browser is blocking storage for this page, so it can’t remember your export. Try Chrome or Edge.');return}
  const mine=snaps.filter(s=>s.wiz===active).sort((a,b)=>a.ts-b.ts);if(!mine.length){welcome('');return}
  try{window.MNAMES=(await BIDB.get('mnames'))||{}}catch(e){window.MNAMES={}}
  const snap=mine[mine.length-1];let teams=await BIDB.get('teams_'+active);if(!teams){teams=teamsFromExport(snap);syncTeams(teams,snap);await BIDB.set('teams_'+active,teams)}else if(syncTeams(teams,snap))await BIDB.set('teams_'+active,teams);
  const roadmaps=(await BIDB.get('roadmaps_'+active))||[];
  const built=buildApp(snap,teams);
  window.__BOOT=Object.assign(built,{snap,hist:mine,allSnaps:snaps,active,teams,roadmaps});
  document.getElementById('boot').remove();document.getElementById('app').hidden=false;
  const s=document.createElement('script');s.textContent=document.getElementById('appsrc').textContent;document.body.appendChild(s)}
boot();
/* ===== Monster data updates: apply the stored update before the app is built (see dataupd.js) ===== */
const DU_OK=v=>typeof v==='string'&&/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);
function duApply(P){if(!P||P.format!=='monster-box-data'||!P.version||String(P.version)<=String(D.built))return false;
  for(const [k,v] of Object.entries(P.names||{}))if(typeof v==='string')D.names[k]=v;
  const key=m=>m.n+'|'+m.e;const rm=new Set(P.remove||[]);
  for(let i=D.mons.length-1;i>=0;i--)if(rm.has(key(D.mons[i])))D.mons.splice(i,1);
  const at=new Map(D.mons.map((m,i)=>[key(m),i]));
  for(const m of P.mons||[]){if(!m||typeof m.n!=='string'||typeof m.e!=='string')continue;const i=at.get(key(m));if(i!=null)D.mons[i]=m;else{at.set(key(m),D.mons.length);D.mons.push(m)}}
  for(const [k,v] of Object.entries(P.micons||{}))if(DU_OK(v))MICONS[k]=v;
  for(const [k,v] of Object.entries(P.sicons||{}))if(DU_OK(v))SICONS[k]=v;
  D.built=String(P.version);return true}
async function duLoad(){try{const P=await BIDB.get('dataPatch');if(P&&duApply(P))mbMatch=mbMatcher(D)}catch(e){}}
