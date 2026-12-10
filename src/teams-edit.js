/* ===== Team builder: rename, edit, create, delete ===== */
const TGROUPS=['Farming','Raid','Siege','Guild War','Arena','Other'];
async function saveTeams(){try{await BIDB.set('teams_'+__BOOT.active,__BOOT.teams)}catch(e){}
  M.forEach(m=>m.t=[]);const built=teamsToTD(__BOOT.teams);TD.length=0;built.forEach(g=>TD.push(g));ALLT=TD.flatMap(g=>g.teams.map(t=>Object.assign({group:g.group},t)))}
function teamsToTD(teams){const groups=new Map();const K=__BOOT.keyOfUnit;
  teams.forEach(t=>{const rows=t.rows.map(r=>({label:r.label||'',mons:r.units.map(id=>K.get(id)).filter(Boolean)}));if(!rows.some(r=>r.mons.length)&&!t._new)return;
    const tm={id:t.id,name:t.name,note:t.note||'',leader:K.get(t.leader)||'',rows,group:t.group,content:t.content||''};if(!groups.has(t.group))groups.set(t.group,[]);groups.get(t.group).push(tm);
    rows.forEach(r=>r.mons.forEach(k=>{const m=M.find(x=>x.key===k);if(m&&!m.t.includes(t.name))m.t.push(t.name)}))});
  return [...groups.keys()].sort((a,b)=>(TGROUPS.indexOf(a)+99)%99-(TGROUPS.indexOf(b)+99)%99).map(g=>({group:g,teams:groups.get(g)}))}
let TE=null;
let TEopts={};
function teamEditor(id,opts){TEopts=opts||{};const src=id?__BOOT.teams.find(t=>t.id===id):null;
  TE=TEopts.draft?JSON.parse(JSON.stringify(TEopts.draft)):src?JSON.parse(JSON.stringify(src)):{id:'t'+Date.now().toString(36),name:'New team',group:'Farming',content:'',note:'',leader:0,rows:[{label:'',units:[]}],_new:true};TE.q='';TE.addTo=0;drawTE()}
function drawTE(){let ov=$('teOverlay');if(!ov){ov=document.createElement('div');ov.id='teOverlay';ov.className='teov';document.body.appendChild(ov)}
  const fb=TE.rows.length>1;const q=TE.q.toLowerCase();const inTeam=new Set(TE.rows.flatMap(r=>r.units));const C=contentOf(TE.content);const max=C&&C[3]||0;const cnt=inTeam.size;const full=max&&cnt>=max;const over=max&&cnt>max;
  const unitCard=(uid,ri)=>{const m=mOfUid(uid);const u=unitById(uid);return `<div class="teu">${m&&m.img?`<img src="${m.img}" alt="">`:`<span class="noimg">${esc(((m&&m.n)||'?').slice(0,2))}</span>`}<span><b>${esc(m?m.n:'?')}</b><span class="note">${m?m.e:''}${u?' · '+u[3]+'★ Lv '+u[4]:''}</span></span>
    <label class="tel"><input type="radio" name="tlead" value="${uid}"${TE.leader===uid?' checked':''}> Leader</label>${fb?`<button class="btn sm" data-mv="${uid}">${ri?'Move to front':'Move to back'}</button>`:''}<button class="btn sm" data-rm="${uid}" aria-label="Remove">✕</button></div>`};
  const pick=M.filter(m=>m.uid&&!inTeam.has(m.uid)&&(!q||m.n.toLowerCase().includes(q))).sort((a,b)=>b.st-a.st||b.lv-a.lv).slice(0,60);
  ov.innerHTML=`<div class="tebox" role="dialog" aria-label="Edit team"><div class="tehead"><h3>${TEopts.title||(TE._new?'New team':'Edit team')}</h3><button class="btn sm" id="teX">Close</button></div>
   <div class="wzt"><label><span>Name</span><input id="teName" value="${esc(TE.name)}"></label><label><span>Group</span><select id="teGroup">${TGROUPS.map(g=>`<option${g===TE.group?' selected':''}>${g}</option>`).join('')}</select></label>
    <label><span>Used for</span><select id="teCont"><option value="">Not set</option>${CONTENTS.map(c=>`<option value="${c[0]}"${TE.content===c[0]?' selected':''}>${c[1]}</option>`).join('')}</select></label>
    <label><span>Layout</span><select id="teLay"><option value="1"${fb?'':' selected'}>One row</option><option value="2"${fb?' selected':''}>Front and back rows</option></select></label></div>
   ${TE.rows.map((r,ri)=>`<h4>${fb?(ri?'Back row':'Front row'):'Monsters'} <span class="note">(${fb?r.units.length:(max?cnt+' of '+max:cnt)})</span></h4><div class="teus">${r.units.map(uid=>unitCard(uid,ri)).join('')||'<p class="note">Empty.</p>'}</div>`).join('')}
   ${fb&&max?`<p class="note">${cnt} of ${max} monsters</p>`:''}${over?`<p class="tewarn">${esc(C[1])} teams hold ${max} monsters. Remove ${cnt-max} to save.</p>`:''}
   <h4>Add a monster ${full?`<span class="note">· Team is full (${cnt}/${max})</span>`:''}${fb?`to the <select id="teTo"><option value="0"${TE.addTo?'':' selected'}>front</option><option value="1"${TE.addTo?' selected':''}>back</option></select> row`:''}</h4>
   <input type="search" class="dq" id="teQ" placeholder="Search your monsters" value="${esc(TE.q)}" style="width:100%">
   <div class="tepick${full?' full':''}">${pick.map(m=>`<button class="wzmon" data-add="${m.uid}"${full?' disabled':''}>${m.img?`<img src="${m.img}" alt="">`:`<span class="noimg">${esc(m.n.slice(0,2))}</span>`}<span><b>${esc(m.n)}</b><span class="note">${m.e} · ${m.st}★ Lv ${m.lv}</span></span></button>`).join('')}</div>
   ${TE.confirm?`<div class="teconf"><b>This team has ${cnt} of ${max} monsters. Continue anyway?</b><span><button class="btn" id="teKeep">Keep editing</button><button class="btn primary" id="teGo">Continue</button></span></div>`:`<div class="wznav">${TE._new||TEopts.onSave?'':'<button class="btn" id="teDel">Delete team</button>'}<button class="btn" id="teCancel">Cancel</button>${cnt?'':'<span class="note">Add at least one monster to save the team.</span>'}<button class="btn primary" id="teSave"${over||!cnt?' disabled':''}>Save team</button></div>`}</div>`;
  const close=()=>{ov.remove();TE=null;if(TEopts.onCancel)TEopts.onCancel()};$('teX').onclick=close;if($('teCancel'))$('teCancel').onclick=close;if($('teKeep'))$('teKeep').onclick=()=>{TE.confirm=false;drawTE()};
  $('teName').oninput=e=>TE.name=e.target.value;$('teCont').onchange=e=>{TE.content=e.target.value;const c=CONTENTS.find(x=>x[0]===TE.content);if(c){TE.group=c[2]}drawTE()};$('teGroup').onchange=e=>TE.group=e.target.value;
  $('teLay').onchange=e=>{if(e.target.value==='2'&&TE.rows.length===1){TE.rows=[{label:'Front',units:TE.rows[0].units},{label:'Back',units:[]}]}else if(e.target.value==='1'&&TE.rows.length>1){TE.rows=[{label:'',units:TE.rows.flatMap(r=>r.units)}]}TE.addTo=0;drawTE()};
  const to=$('teTo');if(to)to.onchange=e=>TE.addTo=+e.target.value;
  ov.querySelectorAll('input[name=tlead]').forEach(x=>x.onchange=()=>TE.leader=+x.value);
  ov.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{const id=+b.dataset.rm;TE.rows.forEach(r=>r.units=r.units.filter(x=>x!==id));if(TE.leader===id)TE.leader=0;drawTE()});
  ov.querySelectorAll('[data-mv]').forEach(b=>b.onclick=()=>{const id=+b.dataset.mv;const from=TE.rows.findIndex(r=>r.units.includes(id));TE.rows[from].units=TE.rows[from].units.filter(x=>x!==id);TE.rows[1-from].units.push(id);drawTE()});
  ov.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{if(full)return;const id=+b.dataset.add;TE.rows[Math.min(TE.addTo,TE.rows.length-1)].units.push(id);if(!TE.leader)TE.leader=id;drawTE()});
  const qq=$('teQ');qq.oninput=()=>{TE.q=qq.value;const p=qq.selectionStart;drawTE();const n=$('teQ');n.focus();n.setSelectionRange(p,p)};
  const doSave=async()=>{const src0=__BOOT.teams.find(x=>x.id===TE.id);const t={id:TE.id,name:(TE.name||'Team').trim().slice(0,60),group:TE.group,content:TE.content||'',note:TE.note||'',leader:TE.leader,rows:TE.rows.map(r=>({label:TE.rows.length>1?r.label||'':'',units:r.units}))};
    if(TEopts.noStore){const cb=TEopts.onSave;TEopts={};ov.remove();TE=null;if(cb)cb(t);return}if(src0&&src0.fromGame&&JSON.stringify(src0.rows)===JSON.stringify(t.rows))t.fromGame=true;
    const i=__BOOT.teams.findIndex(x=>x.id===t.id);if(i>=0)__BOOT.teams[i]=t;else __BOOT.teams.push(t);await saveTeams();const cb=TEopts.onSave;TEopts={};ov.remove();TE=null;if(cb){cb(t.id);return}tsel=Math.max(0,ALLT.findIndex(x=>x.id===t.id));try{localStorage.setItem('box-team',tsel)}catch(e){}renderTeams()};
  const sv0=$('teSave');if(sv0)sv0.onclick=()=>{if(over||!cnt)return;if(max&&cnt<max){TE.confirm=true;drawTE();return}doSave()};const go=$('teGo');if(go)go.onclick=doSave;
  const del=$('teDel');if(del)del.onclick=async()=>{if(!del.dataset.armed){del.dataset.armed='1';del.textContent='Click again to delete';return}__BOOT.teams=__BOOT.teams.filter(x=>x.id!==TE.id);await saveTeams();close();tsel=0;renderTeams()}}
async function renameTeam(id,name){const t=__BOOT.teams.find(x=>x.id===id);if(!t||!name.trim())return;t.name=name.trim().slice(0,60);await saveTeams();renderTeams()}
