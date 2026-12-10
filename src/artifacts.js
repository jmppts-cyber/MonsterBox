/* ===== Artifacts: data, labels, picking for the Optimizer, card/roadmap display, database ===== */
// snapshot tuple: [rid,type(1 element,2 archetype),attribute(1-5),style(1-4),rank,naturalRank,level,[mainId,mainVal],[[subId,val],...],loc,uid]
const ART_EL={1:'Water',2:'Fire',3:'Wind',4:'Light',5:'Dark'};
const ART_STYLE={1:'Attack',2:'Defense',3:'HP',4:'Support'};
const ART_STYLE_OF={Attack:1,Defense:2,HP:3,Support:4};
const ART_MAIN={100:'HP',101:'ATK',102:'DEF'};const ART_MK={100:'hp',101:'atk',102:'def'};
const ART_Q={1:'Normal',2:'Magic',3:'Rare',4:'Hero',5:'Legend'};
const ART_SUB={200:['ATK up as HP drops, up to ','%'],201:['DEF up as HP drops, up to ','%'],202:['SPD up as HP drops, up to ','%'],203:['SPD under inability +','%'],
 204:['ATK Increasing Effect +','%'],205:['DEF Increasing Effect +','%'],206:['SPD Increasing Effect +','%'],207:['Crit Rate Increasing Effect +','%'],
 208:['Counterattack damage +','%'],209:['Attacking Together damage +','%'],210:['Bomb damage +','%'],211:['Reflected damage +','%'],212:['Crushing Hit damage +','%'],
 213:['Damage received under inability -','%'],214:['Received Crit DMG -','%'],215:['Life Drain +','%'],216:['HP when revived +','%'],217:['Attack Bar when revived +','%'],
 218:['Additional damage by ','% of HP'],219:['Additional damage by ','% of ATK'],220:['Additional damage by ','% of DEF'],221:['Additional damage by ','% of SPD'],
 222:['CRIT DMG up to +','% as enemy HP is good'],223:['CRIT DMG up to +','% as enemy HP is bad'],224:['Single-target skill CRIT DMG +','% on your turn'],
 225:['Counter/Co-op attack damage +','%'],226:['ATK/DEF UP Effect +','%'],
 300:['Damage dealt on Fire +','%'],301:['Damage dealt on Water +','%'],302:['Damage dealt on Wind +','%'],303:['Damage dealt on Light +','%'],304:['Damage dealt on Dark +','%'],
 305:['Damage received from Fire -','%'],306:['Damage received from Water -','%'],307:['Damage received from Wind -','%'],308:['Damage received from Light -','%'],309:['Damage received from Dark -','%'],
 400:['Skill 1 CRIT DMG +','%'],401:['Skill 2 CRIT DMG +','%'],402:['Skill 3 CRIT DMG +','%'],403:['Skill 4 CRIT DMG +','%'],
 404:['Skill 1 Recovery +','%'],405:['Skill 2 Recovery +','%'],406:['Skill 3 Recovery +','%'],407:['Skill 1 Accuracy +','%'],408:['Skill 2 Accuracy +','%'],409:['Skill 3 Accuracy +','%'],
 410:['[Skill 3/4] CRIT DMG +','%'],411:['First Attack CRIT DMG +','%']};
const artSubName=id=>{const x=ART_SUB[id];if(!x)return 'Effect '+id;return (x[0]+'#'+x[1]).replace(/up to \+?#%/,'up to %').replace(/ [+-]#%$/,'').replace(/ [+-]#% /,' ').replace('by #% of','by % of').replace('#','').replace(/\s+/g,' ').trim()};
const artSubTxt=(id,v)=>{const x=ART_SUB[id];const n=Math.round(v*10)/10;return x?x[0]+n+x[1]:'Effect '+id+' '+n};
const artMainTxt=a=>`${ART_MAIN[a[7][0]]||'?'} +${artMain15(a).toLocaleString()}`;
const artKind=a=>a[1]===1?(ART_EL[a[2]]||'Element')+' artifact':(ART_STYLE[a[3]]||'Archetype')+' artifact';
const artMain15=a=>a[6]>=15?a[7][1]:({100:1500,101:100,102:100}[a[7][0]]||a[7][1]);
const arts_=()=>(cur_().arts||[]);
let ARTBY=null,ARTBYS=null;
function artById(id){const s=cur_();if(ARTBYS!==s){ARTBYS=s;ARTBY=new Map((s.arts||[]).map(a=>[a[0],a]))}return ARTBY.get(id)}
function artPseudo(id){const a=id&&artById(id);return a?{art:1,k:ART_MK[a[7][0]],v:artMain15(a)}:null}
const artsOn=uid=>arts_().filter(a=>a[10]===uid);
// how big a value is for each substat, from this account's own artifacts (95th percentile)
let ARTN=null,ARTNS=null;
function artNorm(){const s=cur_();if(ARTNS===s)return ARTN;ARTNS=s;const V={};arts_().forEach(a=>a[8].forEach(([id,v])=>(V[id]=V[id]||[]).push(v)));
  ARTN={};for(const id in V){const L=V[id].sort((x,y)=>x-y);ARTN[id]=L[Math.max(0,Math.ceil(L.length*.95)-1)]||1}return ARTN}
function monArch(uid){const m=mOfUid(uid);const st=m&&ART_STYLE_OF[m.ty];if(st)return st;const a=artsOn(uid).find(x=>x[1]===2);return a?a[3]:0}
// what a monster's skills do, from the bestiary text and multipliers
function artSkillInfo(uid){const m=mOfUid(uid);const sk=(m&&m.sk)||[];const out={scale:'atk',big:-1,heals:[],buffs:new Set(),together:false};const sc={hp:0,atk:0,def:0,spd:0};let best=0;
  sk.forEach((s,k)=>{const d=String(s.d||'');const mm=String(s.m||'');
    if(/attack(s|ing)? together|co-?op attack|attack with (an|the) ally|attacks? the target together/i.test(d))out.together=true;
    d.split(/(?<=\.)\s+/).forEach(sen=>{if(!/all(y|ies)|allies'/i.test(sen)||!/increas/i.test(sen)||/damage increases/i.test(sen))return;
      if(/Attack Power/i.test(sen))out.buffs.add(204);if(/\bDefense\b/i.test(sen))out.buffs.add(205);if(/Attack Speed/i.test(sen))out.buffs.add(206);if(/Critical Rate/i.test(sen))out.buffs.add(207)});
    if(k<3&&/recovers? (the )?HP of|recovers? .{0,40}all(y|ies)'? HP|heals?\b/i.test(d))out.heals.push(k);
    if(!mm||!/attack|damage|inflict|strike|hit/i.test(d))return;
    const hits=+((mm.match(/x\s*(\d+)/)||[])[1]||1);let str=0;const add=(stat,c)=>{const w=stat==='hp'?15:1;sc[stat]+=c*w*hits;str+=c*w*hits};
    mm.replace(/([\d.]+)\s*\*\s*\{(ATK|DEF|MAX HP|SPD)\}/g,(_,c,st)=>{add({ATK:'atk',DEF:'def','MAX HP':'hp',SPD:'spd'}[st],+c);return ''});
    mm.replace(/\{(ATK|DEF|MAX HP)\}\s*\*\s*\(/g,(_,st)=>{add({ATK:'atk',DEF:'def','MAX HP':'hp'}[st],4);return ''});
    if(str>best){best=str;out.big=k}});
  out.scale=Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][1]>0?Object.entries(sc).sort((a,b)=>b[1]-a[1])[0][0]:'atk';return out}
const ART_CONTENT_EL=[[/fire (beast|hall)|hall of fire/i,2],[/(ice|water) (beast|hall)|hall of water/i,1],[/wind (beast|hall)|hall of wind/i,3],[/light (beast|hall)|hall of light/i,4],[/dark (beast|hall)|hall of dark/i,5]];
const ART_DEALT={2:300,1:301,3:302,4:303,5:304},ART_RECV={2:305,1:306,3:307,4:308,5:309};
// the approved picking rules: damage dealers, supports/tanks, team fit
function artWeights(mb,members){const W={};const info=artSkillInfo(mb.uid);const tg=mb.targets||{};const m=mOfUid(mb.uid);
  const dd=(tg.cd>0)||(mb.mains&&mb.mains[4]===10)||(!Object.entries(tg).some(([k,v])=>k!=='spd'&&v>0)&&!!m&&m.ty==='Attack');
  if(dd){W[{hp:218,atk:219,def:220,spd:221}[info.scale]]=1;if(info.big>=0){W[400+info.big]=1;if(info.big>=2)W[410]=1}W[224]=.6;W[411]=.5;W[222]=.7;W[223]=.7}
  else{W[214]=1;W[213]=.8;info.heals.forEach(k=>W[404+k]=.8);info.buffs.forEach(id=>W[id]=.8);if(info.buffs.has(204)&&info.buffs.has(205))W[226]=.8}
  const mates=(members||[]).filter(x=>x!==mb&&x.team&&x.team===mb.team);
  if(dd&&mates.some(x=>artSkillInfo(x.uid).together)){W[209]=.7;W[225]=.7}
  const el=(ART_CONTENT_EL.find(([re])=>re.test(mb.team||''))||[])[1];if(el){if(dd)W[ART_DEALT[el]]=.8;else W[ART_RECV[el]]=.8}
  return {W,dd,scale:info.scale}}
function artScore(a,mb,ctx){const N=artNorm();let s=0;a[8].forEach(([id,v])=>{const w=ctx.W[id];if(w)s+=w*Math.min(1.5,v/(N[id]||1))});
  const k=ART_MK[a[7][0]];const tg=mb.targets||{};const any=['hp','atk','def'].some(x=>tg[x]>0);
  if(tg[k]>0)s+=ctx.t&&ctx.t[k]<tg[k]?1:.35;else if(!any)s+=(ctx.dd?k===ctx.scale:k==='hp')?.3:0;
  s+=Math.min(a[6],15)/15*.3+(a[10]===mb.uid?.05:0);return s}
function artCands(mb,slot,used){const u=unitById(mb.uid);if(!u)return [];const arch=monArch(mb.uid);
  return arts_().filter(a=>a[1]===slot&&!used.has(a[0])&&(slot===1?a[2]===u[13]:arch&&a[3]===arch))}
function artCtx(mb,members){const c=artWeights(mb,members);const u=unitById(mb.uid);if(u){const R=new Map(cur_().runes.map(r=>[r[0],r]));c.t=totals(baseOf(u),planRunes(Object.assign({},mb,{arts:null}),R),true)}return c}
function artPick(mb,used,members){const ctx=artCtx(mb,members);const out={};[1,2].forEach(sl=>{let best=null,bs=-1;artCands(mb,sl,used).forEach(a=>{const s=artScore(a,mb,ctx);if(s>bs){bs=s;best=a}});if(best){out[sl]=best[0];used.add(best[0])}});return out}
function artAlts(mb,slot,members){const used=new Set();members.forEach(x=>{if(x!==mb)Object.values(x.arts||{}).forEach(id=>used.add(id))});const ctx=artCtx(mb,members);
  return artCands(mb,slot,used).map(a=>[artScore(a,mb,ctx),a]).sort((x,y)=>y[0]-x[0]).slice(0,8).map(x=>x[1])}
const artOk=(mb,slot)=>{const a=mb.arts&&artById(mb.arts[slot]);const u=unitById(mb.uid);if(!a||!u)return false;return slot===1?a[2]===u[13]:a[3]===monArch(mb.uid)};
// give artifacts to members that have none (or the wrong ones after a monster swap)
function artFill(members){const used=new Set();members.forEach(mb=>[1,2].forEach(s=>{if(artOk(mb,s))used.add(mb.arts[s])}));
  members.forEach(mb=>{const need=[1,2].filter(s=>!artOk(mb,s));if(!need.length)return;mb.arts=Object.assign({},mb.arts||{});need.forEach(s=>delete mb.arts[s]);
    const ctx=artCtx(mb,members);need.forEach(sl=>{let best=null,bs=-1;artCands(mb,sl,used).forEach(a=>{const sc=artScore(a,mb,ctx);if(sc>bs){bs=sc;best=a}});if(best){mb.arts[sl]=best[0];used.add(best[0])}})})}
function ozArts(){const used=new Set();OZ.members.forEach(mb=>{mb.arts=artPick(mb,used,OZ.members)})}
// ---- display ----
function artTile(a,opts){opts=opts||{};if(!a)return `<div class="arttile empty"><b>${opts.slot===2?'Archetype':'Element'} artifact</b><span class="note">${opts.none||'None'}</span></div>`;
  const w=a[10]&&a[10]!==opts.uid?unitById(a[10]):null;
  return `<div class="arttile q${a[4]}"${opts.btn?` role="button" tabindex="0" ${opts.btn}`:''}><div class="arth"><b>${esc(artKind(a))}</b><span>${ART_Q[a[4]]||''} +${a[6]}</span></div>
   <div class="artm">${artMainTxt(a)}${a[6]<15?' <span class="note">(at +15)</span>':''}</div>${a[8].map(([id,v])=>`<div class="arts">${esc(artSubTxt(id,v))}</div>`).join('')}
   ${opts.from!==false?(w?`<div class="artw">${opts.take?'Take from':'On'} <span data-mon="${w[0]}">${esc(uname(w))}</span></div>`:(a[10]?'':`<div class="artw">In storage</div>`)):''}</div>`}
// game-style artifact cards for the monster card's rune ring
function artCardHTML(a,slot,uid){if(!a)return `<div class="rd artrd"><div class="rh"><span class="rt">${slot===1?'Element':'Archetype'} artifact</span></div><div class="gr">None</div></div>`;
  const w=a[10]&&a[10]!==uid?unitById(a[10]):null;
  return `<div class="rd artrd" style="--g:${GR[a[4]]||GR[5]}"><div class="rh"><span class="rt">+${a[6]} ${esc(artKind(a))}</span></div><div class="main">${artMainTxt(a)}${a[6]<15?' <span class="gr">(at +15)</span>':''}</div>
   ${a[8].map(([id,v])=>`<div>${esc(artSubTxt(id,v))}</div>`).join('')}${w?`<div class="from">Take from: <b>${esc(uname(w))}</b></div>`:(!a[10]?'<div class="from">In storage</div>':'')}</div>`}
// ---- database ----
let ADF={kind:0,which:0,main:0,sub:0,min:0,loc:''};
function artsDB(){const L=arts_();if(!L.length)return `<div class="panel"><p class="note">This export has no artifact data. Load a new export to see your artifacts.</p></div>`;
  const rows=L.filter(a=>(!ADF.kind||a[1]===ADF.kind)&&(!ADF.which||(a[1]===1?a[2]:a[3])===ADF.which)&&(!ADF.main||a[7][0]===ADF.main)&&(!ADF.sub||a[8].some(([id,v])=>id===ADF.sub&&v>=ADF.min))&&(ADF.loc===''||(ADF.loc==='eq'?a[10]:!a[10])))
   .sort((x,y)=>ADF.sub?(y[8].find(s=>s[0]===ADF.sub)||[0,0])[1]-(x[8].find(s=>s[0]===ADF.sub)||[0,0])[1]:(y[4]-x[4]||y[6]-x[6]));
  const whichOpts=ADF.kind===1?ART_EL:ADF.kind===2?ART_STYLE:null;
  return `<div class="panel"><div class="stfrow">
    <select data-adf="kind" aria-label="Artifact kind"><option value="0">Element + archetype</option><option value="1"${ADF.kind===1?' selected':''}>Element artifacts</option><option value="2"${ADF.kind===2?' selected':''}>Archetype artifacts</option></select>
    ${whichOpts?`<select data-adf="which" aria-label="Which"><option value="0">Any ${ADF.kind===1?'element':'archetype'}</option>${Object.entries(whichOpts).map(([k,l])=>`<option value="${k}"${ADF.which===+k?' selected':''}>${l}</option>`).join('')}</select>`:''}
    <select data-adf="main" aria-label="Main stat"><option value="0">Any main stat</option>${Object.entries(ART_MAIN).map(([k,l])=>`<option value="${k}"${ADF.main===+k?' selected':''}>${l}</option>`).join('')}</select>
    <select data-adf="sub" aria-label="Substat"><option value="0">Any substat</option>${Object.keys(ART_SUB).map(k=>`<option value="${k}"${ADF.sub===+k?' selected':''}>${esc(artSubName(+k))}</option>`).join('')}</select>
    ${ADF.sub?`<label class="note">at least <input type="number" data-adf="min" value="${ADF.min||''}" min="0" step="1" style="width:64px" aria-label="Minimum value"></label>`:''}
    <select data-adf="loc" aria-label="Equipped or storage"><option value="">Equipped + storage</option><option value="eq"${ADF.loc==='eq'?' selected':''}>Equipped</option><option value="st"${ADF.loc==='st'?' selected':''}>In storage</option></select>
   </div><p class="note" style="margin:8px 0">${rows.length.toLocaleString()} of ${L.length.toLocaleString()} artifacts${ADF.sub?', highest '+esc(artSubName(ADF.sub))+' first':''}</p>
   <div class="artgrid">${rows.slice(0,300).map(a=>artTile(a,{take:false})).join('')}</div>${rows.length>300?`<p class="note">Showing the first 300. Narrow the filters to see the rest.</p>`:''}</div>`}
document.addEventListener('change',e=>{const x=e.target.closest&&e.target.closest('[data-adf]');if(!x)return;const k=x.dataset.adf;ADF[k]=k==='loc'?x.value:+x.value||0;if(k==='kind')ADF.which=0;if(k==='sub'&&!ADF.sub)ADF.min=0;renderRunes()});
