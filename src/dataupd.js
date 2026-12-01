/* ===== Monster data updates: checked builds published to the MonsterBox GitHub repo =====
   latest.json  = {format:"monster-box-data", version:"YYYY-MM-DD[.n]", file:"...json", summary:"..."}
   update file  = {format, version, summary, names:{gameId:name}, remove:["Name|Element"], mons:[...], micons:{key:dataURI}, sicons:{key:dataURI}}
   The update is stored in this browser and applied on top of the data that shipped with the app. */
const DU_BASE='https://raw.githubusercontent.com/jmppts-cyber/MonsterBox/main/app/data-updates/';
async function duCheck(){try{const r=await fetch(DU_BASE+'latest.json',{cache:'no-store'});if(!r.ok)return;const m=await r.json();
  if(!m||m.format!=='monster-box-data'||!m.version||!m.file||String(m.version)<=String(D.built))return;
  if(LOG.some(x=>x.kind==='data'&&x.ver===m.version))return;
  LOG.unshift({id:'d'+String(m.version).replace(/\W/g,''),kind:'data',ts:Date.now(),read:false,star:false,title:`Monster data update available (${m.version})`,ver:String(m.version),file:String(m.file),summary:String(m.summary||'')});
  await lgSave();if(view==='log')renderLog()}catch(e){}}
function duBody(x){const done=String(D.built)>=x.ver;return `<p style="margin:0 0 8px">${esc(x.summary||'New and updated monster data.')}</p>
  <p class="note" style="margin:0 0 10px">Built and checked by YGIAGAM studios from the same sites listed on the Credits page. Installs into this browser; your exports, teams and roadmaps aren't touched.</p>
  ${done?'<span class="note">Installed ✓</span>':`<button class="btn primary sm" data-dinst="${esc(x.ver)}">Install update</button>`}`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-dinst]');if(!b)return;const x=LOG.find(l=>l.kind==='data'&&l.ver===b.dataset.dinst);if(!x)return;
  b.disabled=true;b.textContent='Downloading…';
  try{const r=await fetch(DU_BASE+encodeURIComponent(x.file),{cache:'no-store'});if(!r.ok)throw 0;const P=await r.json();if(!P||P.format!=='monster-box-data'||String(P.version)!==x.ver)throw 0;
    await BIDB.set('dataPatch',P);x.read=true;await lgSave();b.textContent='Installed. Reloading…';setTimeout(()=>location.reload(),600)}
  catch(err){b.disabled=false;b.textContent='Download failed. Try again'}});
