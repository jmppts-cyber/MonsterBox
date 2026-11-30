/* ===== Roadmap import (files made with Claude) + the Claude prompt ===== */
function boxMsg(title,html,wide){const ov=document.createElement('div');ov.className='teov';ov.innerHTML=`<div class="tebox" role="dialog" aria-label="${esc(title)}" style="width:min(${wide?760:520}px,100%)"><div class="tehead"><h3>${esc(title)}</h3><button class="btn sm" data-x="1">Close</button></div>${html}</div>`;document.body.appendChild(ov);const close=()=>ov.remove();ov.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);ov.onclick=e=>{if(e.target===ov)close()};return ov}
function showPrompt(){const ov=boxMsg('Plan a roadmap with Claude',`<ol class="pmsteps"><li>Copy the prompt below and paste it into a new chat with Claude.</li><li>Attach your export file (the <code>.json</code> in your Summoners War Exporter Files folder).</li><li>Talk it through. When you're done, Claude gives you a roadmap file.</li><li>Come back here, go to Runes → Roadmap, and press <b>Import roadmap</b>.</li></ol>
  <textarea class="pmtext" readonly>${esc(RMPROMPT)}</textarea><div class="wznav"><span class="note" id="pmOk"></span><button class="btn primary" id="pmCopy">Copy prompt</button></div>`,true);
  const ta=ov.querySelector('.pmtext');ov.querySelector('#pmCopy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(RMPROMPT);ok=true}catch(e){try{ta.focus();ta.select();ok=document.execCommand('copy')}catch(e2){}}ov.querySelector('#pmOk').textContent=ok?'Copied. Paste it into Claude.':'Select the text above and copy it (Ctrl+C).'}}
const SETBYNAME=Object.fromEntries(Object.entries(RSETS).map(([id,n])=>[n.toLowerCase(),+id]));
const MAINBYNAME=(()=>{const o={};Object.entries(RST).forEach(([id,n])=>o[n.toLowerCase().replace(/\s/g,'')]=+id);Object.entries(ETN).forEach(([id,n])=>o[n.toLowerCase().replace(/\s/g,'')]=+id);Object.assign(o,{cr:9,crate:9,cd:10,cdmg:10,hpflat:1,atkflat:3,defflat:5,speed:8});return o})();
const mainId=v=>{if(v==null||v==='')return 0;if(typeof v==='number')return RST[v]?v:0;return MAINBYNAME[String(v).toLowerCase().replace(/\s/g,'')]||0};
const setIdOf=v=>{if(!v)return 0;if(typeof v==='number')return RSETS[v]?v:0;return SETBYNAME[String(v).toLowerCase().trim()]||0};
async function rmImport(file){let J;try{J=JSON.parse(await file.text())}catch(e){boxMsg('Not a roadmap file','<p>That file isn\'t readable as a roadmap file.</p>');return}
  if(J&&J.unit_list&&J.runes){boxMsg('That\'s a game export','<p>That file is your game export, not a roadmap. Load it with <b>Load new export</b> at the top right.</p>');return}
  if(!J||J.format!=='monster-box-roadmap'||!Array.isArray(J.roadmaps)){boxMsg('Not a roadmap file','<p>That file isn\'t a Monster Box roadmap file. Roadmap files come from the Claude prompt (Runes → Roadmap → <b>Get the Claude prompt</b>).</p>');return}
  const cur=cur_();if(+J.wizard_id!==+cur.wiz){boxMsg('Wrong account',`<p>This roadmap was made for <b>${esc(J.wizard_name||'another account')}</b>, but the box has <b>${esc(cur.wname||'a different account')}</b> loaded. A roadmap only works with the account it was planned for, so it wasn't imported.</p><p class="note">If you have both accounts, switch to the right one and import it again.</p>`);return}
  const R=new Map(cur.runes.map(r=>[r[0],r]));const used=new Set();const PEND=[];const warn=[];let n=0,filled=0;const added=[];
  J.roadmaps.forEach((rj,ri)=>{const members=[];(rj.members||[]).forEach(m=>{const u=unitById(+m.unit_id);const label=m.monster||('monster '+m.unit_id);if(!u){warn.push(`${label}: not in your export, skipped.`);return}
      const mb={uid:u[0],team:m.team||'',targets:{},sets:[setIdOf((m.sets||[])[0]),setIdOf((m.sets||[])[1])],mains:{2:mainId(m.mains&&m.mains[2]),4:mainId(m.mains&&m.mains[4]),6:mainId(m.mains&&m.mains[6])},runes:{},base:{},note:m.note||'',also:Array.isArray(m.also)?m.also.map(String):[]};
      TSTATS.forEach(([k])=>{const v=+(m.targets||{})[k];if(v>0)mb.targets[k]=Math.round(v)});
      for(let s=1;s<=6;s++){const id=m.runes&&m.runes[s];if(id==null||id==='')continue;const r=R.get(+id);
        if(!r){warn.push(`${uname(u)} slot ${s}: that rune isn't in your export (sold?).`);continue}
        if(r[2]!==s){warn.push(`${uname(u)} slot ${s}: the planned rune is a slot ${r[2]} rune, so it was left out.`);continue}
        if(used.has(r[0])){warn.push(`${uname(u)} slot ${s}: that rune was already planned for another monster, so it was left out.`);continue}
        mb.runes[s]=r[0];used.add(r[0])}
      members.push(mb)});
    if(!members.length)return;PEND.push(members);const now=Date.now()+ri;const rm={id:'rm'+now.toString(36),name:String(rj.name||'Imported roadmap').slice(0,60),kind:rj.kind==='teams'?'teams':'monsters',sel:[],members,order:Array.isArray(rj.teams)?rj.teams.map(String):undefined,created:now,updated:now,imported:true};RMS.push(rm);added.push(rm.name);n++});
  // second pass: fill empty slots without taking runes planned anywhere in the file
  PEND.flat().forEach(mb=>{const miss=[1,2,3,4,5,6].filter(s=>!mb.runes[s]);if(miss.length){const pick=optimizeOne(mb,new Set(used));miss.forEach(s=>{if(pick[s]&&!used.has(pick[s])){mb.runes[s]=pick[s];used.add(pick[s]);filled++}})}
    Object.values(mb.runes).forEach(id=>{const r=R.get(id);if(r)mb.base[id]=JSON.parse(JSON.stringify(r))})});
  if(!n){boxMsg('Nothing imported','<p>None of the monsters in that file are in your export.</p>'+(warn.length?`<ul class="pmwarn">${warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''));return}
  await rmSave();rtab='roadmap';renderRunes();
  boxMsg('Roadmap imported',`<p>Added ${n} roadmap${n>1?'s':''}: <b>${added.map(esc).join('</b>, <b>')}</b>.</p>${filled?`<p class="note">The box picked runes for ${filled} empty slot${filled>1?'s':''} from your inventory.</p>`:''}${warn.length?`<p><b>Things to check:</b></p><ul class="pmwarn">${warn.map(w=>`<li>${esc(w)}</li>`).join('')}</ul>`:''}`)}
function rmImpBind(){const v=$('runesView');const ib=$('rmImp');if(ib)ib.onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json';i.onchange=()=>{if(i.files[0])rmImport(i.files[0])};i.click()};const pb=$('rmPrompt');if(pb)pb.onclick=showPrompt}
