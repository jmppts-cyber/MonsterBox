/* ===== Monster data updates: checked builds published to the MonsterBox GitHub repo =====
   latest.json  = {format:"monster-box-data", version:"YYYY-MM-DD[.n]", file:"...json", summary:"...",
                   notice:{title,url,date}?   (the official Com2uS notice the update follows)
                   changes:["Hellhound: base SPD 114 → 115", ...]?   (short list of what it changes)}
   update file  = {format, version, summary, names:{gameId:name}, remove:["Name|Element"], mons:[...], micons:{key:dataURI}, sicons:{key:dataURI}}
   The update is stored in this browser and applied on top of the data that shipped with the app. */
const DU_BASE='https://raw.githubusercontent.com/jmppts-cyber/MonsterBox/main/app/data-updates/';
let DU_LAST=null,DU_ERR='',DU_BUSY=false,DU_AT=0;
const duNew=m=>!!(m&&m.version&&m.file&&String(m.version)>String(D.built));
const duURL=u=>typeof u==='string'&&/^https:\/\//.test(u)?u:'';
function duEntry(m){const n=m.notice&&typeof m.notice==='object'?{title:String(m.notice.title||''),url:duURL(m.notice.url),date:String(m.notice.date||'')}:null;
  return {id:'d'+String(m.version).replace(/\W/g,''),kind:'data',ts:Math.floor(Date.now()/1000),read:false,star:false,
    title:n&&n.title?`${n.title}: monster data update`:`Monster data update available (${m.version})`,
    ver:String(m.version),file:String(m.file),summary:String(m.summary||''),notice:n,changes:Array.isArray(m.changes)?m.changes.slice(0,60).map(String):[]}}
async function duCheck(){DU_BUSY=true;DU_ERR='';if(view==='settings')renderSettings();
  try{const r=await fetch(DU_BASE+'latest.json',{cache:'no-store'});if(!r.ok)throw 0;const m=await r.json();if(!m||m.format!=='monster-box-data')throw 0;
    DU_LAST=m;DU_AT=Math.floor(Date.now()/1000);
    if(duNew(m)&&!LOG.some(x=>x.kind==='data'&&x.ver===String(m.version))){LOG.unshift(duEntry(m));await lgSave()}}
  catch(e){DU_ERR='Could not reach the update server. Check your internet connection and try again.'}
  DU_BUSY=false;if(view==='log')renderLog();if(view==='settings')renderSettings()}
function duBrief(x){const ch=x.changes||[];const n=x.notice;
  return `<p style="margin:0 0 8px">${esc(x.summary||'New and updated monster data.')}</p>
  ${ch.length?`<p style="margin:0 0 4px"><b>What it changes</b></p><ul class="duch">${ch.slice(0,12).map(c=>`<li>${esc(c)}</li>`).join('')}${ch.length>12?`<li class="note">and ${ch.length-12} more</li>`:''}</ul>`:''}
  ${n&&n.url?`<p style="margin:0 0 8px"><a href="${esc(n.url)}" target="_blank" rel="noopener">Read the official notice${n.date?' ('+esc(n.date)+')':''} ↗</a></p>`:''}`}
function duBody(x){const done=String(D.built)>=x.ver;return `${duBrief(x)}
  <p class="note" style="margin:0 0 10px">Built and checked by YGIAGAM studios from Com2uS's official notices and the sites listed on the Credits page. Installs into this browser; your exports, teams and roadmaps aren't touched.</p>
  ${done?'<span class="note">Installed ✓</span>':`<button class="btn primary sm" data-dinst="${esc(x.ver)}">Install now</button>`}`}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-dinst]');if(!b)return;const x=LOG.find(l=>l.kind==='data'&&l.ver===b.dataset.dinst);if(!x)return;
  b.disabled=true;b.textContent='Downloading…';
  try{const r=await fetch(DU_BASE+encodeURIComponent(x.file),{cache:'no-store'});if(!r.ok)throw 0;const P=await r.json();if(!P||P.format!=='monster-box-data'||String(P.version)!==x.ver)throw 0;
    await BIDB.set('dataPatch',P);x.read=true;await lgSave();b.textContent='Installed. Reloading…';setTimeout(()=>location.reload(),600)}
  catch(err){b.disabled=false;b.textContent='Download failed. Try again'}});
