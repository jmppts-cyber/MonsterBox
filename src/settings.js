/* ===== Settings: exports, updates, the Claude prompt, credits ===== */
function setExportsHTML(){const cur=HIST[HIST.length-1],base=HIST.length>1?HIST[HIST.length-2]:null;const ac=accounts();
  return `<section class="panel setsec"><h3>Exports</h3>
   <div class="rlrowtop"><div>${ac.length>1?`<select id="acct" class="dq" style="min-width:0;flex:none;margin-right:8px">${ac.map(a=>`<option value="${a.wiz}"${a.wiz===ACTIVE?' selected':''}>${esc(a.wname||('Account '+a.wiz))}</option>`).join('')}</select>`:`<b>${esc(cur.wname||'')}</b>${cur.wname?' · ':''}`}<b>Baseline:</b> ${base?fmtTs(base.ts):'none yet'} &nbsp;·&nbsp; <b>Current:</b> ${fmtTs(cur.ts)} <span class="note">(${HIST.length} record${HIST.length>1?'s':''})</span></div>
   <div class="rbtns"><button class="btn primary" id="rlLatest">Load latest export</button><button class="btn" id="rlFolder">Choose folder</button><button class="btn" id="rlFile">Load a file</button></div></div>
   ${rmsg?`<p class="note" style="margin:8px 0 0;color:var(--fg)">${esc(rmsg)}</p>`:''}
   <p class="note" style="margin:6px 0 0">Each new export becomes the current record and the one before it becomes the baseline. Everything is remembered in this browser.</p></section>`}
function setUpdatesHTML(){const x=LOG.find(l=>l.kind==='data'&&String(l.ver)>String(D.built));
  const st=DU_BUSY?'Checking…':DU_ERR?esc(DU_ERR):x?`<b>An update is waiting.</b>`:DU_AT?`You're up to date. Last checked ${fmtTs(DU_AT)}.`:'Not checked yet.';
  return `<section class="panel setsec"><h3>Monster data updates</h3>
   <p style="margin:0 0 6px">Monster data in this box: <b>${esc(String(D.built||''))}</b></p>
   <p class="note" style="margin:0 0 10px">When Com2uS posts a balance notice or new monsters come out, a checked update is published. Monster Box checks for one each time it opens.</p>
   <p style="margin:0 0 10px" aria-live="polite">${st}</p>
   ${x?`<div class="setdu"><p style="margin:0 0 6px"><b>${esc(x.title)}</b></p>${duBrief(x)}</div>`:''}
   <div class="rbtns" style="justify-content:flex-start"><button class="btn" id="setChk"${DU_BUSY?' disabled':''}>Check for updates</button>${x?`<button class="btn primary" data-dinst="${esc(x.ver)}">Install update</button>`:''}</div></section>`}
function renderSettings(){const v=$('setView');if(!v)return;
  v.innerHTML=`<h2 class="rsec" style="margin:0 0 10px">Settings</h2>${setExportsHTML()}${setUpdatesHTML()}
   <section class="panel setsec"><h3>Plan a roadmap with Claude</h3><p class="note" style="margin:0 0 10px">Copy the prompt into a chat with Claude, attach your export, and talk it through. Claude gives you a roadmap file to bring back with Roadmap → Import roadmap.</p>
    <div class="rbtns" style="justify-content:flex-start"><button class="btn" id="setPrompt">Get the Claude prompt</button></div></section>
   <section class="panel setsec"><h3>Credits</h3><p class="note" style="margin:0 0 10px">The sites and people Monster Box's data comes from.</p>
    <div class="rbtns" style="justify-content:flex-start"><button class="btn" id="setCred">Open Credits</button></div></section>`;
  const ac=$('acct');if(ac)ac.onchange=async()=>{try{await BIDB.set('active',+ac.value)}catch(e){}location.reload()};
  $('rlLatest').onclick=()=>{rmsg='';loadLatest()};$('rlFolder').onclick=()=>{rmsg='';pickFolder()};$('rlFile').onclick=()=>{rmsg='';loadFile()};
  $('setChk').onclick=()=>duCheck();$('setPrompt').onclick=showPrompt;$('setCred').onclick=()=>setView('credits')}
{const _rr=renderRunes;renderRunes=function(){const r=_rr.apply(this,arguments);if(view==='settings')renderSettings();return r}}
