/* ===== Base stats for monsters the data sites don't cover ===== */
function baseHTML(m){if(m.url||!m.bx)return '';const b=m.bx;
  return `${m.unk?`<h4>Name this monster</h4><div class="mbname"><input class="dq" id="mbN${m.mid}" maxlength="40" placeholder="e.g. Freuen" value="${esc(MNAMES[m.mid]||'')}"><button class="btn sm" data-mbname="${m.mid}">Save</button></div><p class="note">Your name is used until Monster Box's data includes this monster, then its real card takes over.</p>`:''}<h4>Base stats (no runes)</h4><div class="note" style="margin-bottom:6px">${m.st?'★'.repeat(m.st)+' ':''}Lv ${m.lv}${m.mid?' · game ID '+m.mid:''}${m.st<6||m.lv<40?' · these go up with stars and level':''}</div>
   <div class="kv"><div>HP<b>${b.hp.toLocaleString()}</b></div><div>ATK<b>${b.atk}</b></div><div>DEF<b>${b.def}</b></div><div>SPD<b>${b.spd}</b></div><div>CR<b>${b.cr}%</b></div><div>CD<b>${b.cd}%</b></div><div>RES<b>${b.res}%</b></div><div>ACC<b>${b.acc}%</b></div></div>`}

document.addEventListener('click',async e=>{const b=e.target.closest('[data-mbname]');if(!b)return;const mid=+b.dataset.mbname;const i=document.getElementById('mbN'+mid);const v=(i&&i.value||'').trim().slice(0,40);
  if(v)MNAMES[mid]=v;else delete MNAMES[mid];try{await BIDB.set('mnames',MNAMES)}catch(err){}b.textContent='Saved';setTimeout(()=>location.reload(),300)});
