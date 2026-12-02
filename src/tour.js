/* ===== Guided tour: first open + the ? button ===== */
const TOUR=[
  {t:'Welcome to Monster Box',d:'A quick tour of where everything is. Click the highlighted thing at each step to move on, or press Skip any time.'},
  {sel:'.views button[data-view=box]',t:'Monsters',d:'Every monster in your box. Filter and sort at the top, click a monster for its ratings, skills and runes. Click Monsters to go there.'},
  {sel:'.views button[data-view=teams]',t:'Teams',d:'Your teams, loaded from the game: dungeon teams, raid, Siege and Arena. Pick a dungeon to see its team, and edit them, and click a monster to see its runes. Click Teams.'},
  {sel:'.views button[data-view=runes]',t:'Runes',d:'Overview of your runes, plus a Database you can search by set, slot, main stat and substats. Click Runes.'},
  {sel:'.views button[data-view=opt]',t:'Optimizer',d:'Pick monsters or teams, set the stats you want, and it picks runes from your inventory. The result is saved as a roadmap. Click Optimizer.'},
  {sel:'.views button[data-view=road]',t:'Roadmap',d:'Your saved plans, one section per team. Each export after this shows whether the runes you power up are on track. You can also import a plan made with Claude here. Click Roadmap.'},
  {sel:'#hdrBell',t:'Alerts',d:'A red dot here means something new: a fresh rune that beats one in your roadmap, or a new 4★+ monster. Click the bell.'},
  {sel:'#hdrSet',t:'Settings',d:'The gear holds your exports, monster data updates (with a Check for updates button), the Claude roadmap prompt and Credits. Click the gear.'},
  {sel:'#hdrLoad',t:'Load new export',d:'After you play, export again with Summoners War Exporter and load the file here. Your last export becomes the baseline so progress can be tracked.',next:true},
  {sel:'#hdrHelp',t:'That\'s it',d:'Click this ? any time to see the tour again.',next:true,last:true}];
let TI=-1,TRAF=0,TLIS=null,TVIEW=null;
async function tourMaybe(){let done=false;try{done=await BIDB.get('tourDone')}catch(e){}if(!done)setTimeout(()=>tourStart(),600)}
function tourStart(){TVIEW=view;TI=0;tourDraw()}
async function tourEnd(){cancelAnimationFrame(TRAF);const o=$('tourOv');if(o)o.remove();if(TLIS){TLIS.el.removeEventListener('click',TLIS.fn,true);TLIS=null}TI=-1;try{await BIDB.set('tourDone',true)}catch(e){}document.removeEventListener('keydown',tourKey)}
function tourKey(e){if(e.key==='Escape')tourEnd()}
function tourNext(){if(TLIS){TLIS.el.removeEventListener('click',TLIS.fn,true);TLIS=null}if(TI>=TOUR.length-1){tourEnd();return}TI++;setTimeout(tourDraw,250)}
function tourDraw(){let o=$('tourOv');if(!o){o=document.createElement('div');o.id='tourOv';o.innerHTML='<div class="tblk t1"></div><div class="tblk t2"></div><div class="tblk t3"></div><div class="tblk t4"></div><div class="tring"></div><div class="tpop" role="dialog" aria-live="polite"></div>';document.body.appendChild(o);document.addEventListener('keydown',tourKey)}
  const S=TOUR[TI];const el=S.sel?document.querySelector(S.sel):null;if(S.sel&&!el){tourNext();return}
  if(el)el.scrollIntoView({block:'nearest'});
  const pop=o.querySelector('.tpop');pop.innerHTML=`<div class="tpnum">${TI+1} of ${TOUR.length}</div><h3>${esc(S.t)}</h3><p>${esc(S.d)}</p><div class="tpbtns"><button class="btn sm" id="tSkip">${S.last?'Close':'Skip tour'}</button>${!el||S.next?`<button class="btn sm primary" id="tNext">${S.last?'Done':TI===0?'Start':'Next'}</button>`:''}</div>`;
  pop.querySelector('#tSkip').onclick=tourEnd;const nb=pop.querySelector('#tNext');if(nb){nb.onclick=tourNext;nb.focus()}
  if(el&&!S.next){const fn=()=>{tourNext()};el.addEventListener('click',fn,true);TLIS={el,fn}}
  cancelAnimationFrame(TRAF);const place=()=>{if(TI<0)return;const W=innerWidth,H=innerHeight;const b=o.querySelectorAll(".tblk");const ring=o.querySelector('.tring');
    if(!el){b[0].style.cssText=`left:0;top:0;width:${W}px;height:${H}px`;for(let i=1;i<4;i++)b[i].style.cssText='display:none';ring.style.display='none';pop.style.cssText=`left:${Math.max(16,(W-Math.min(380,W-32))/2)}px;top:${Math.max(16,H*0.3)}px`}
    else{const r=el.getBoundingClientRect();const p=6;const x0=Math.max(0,r.left-p),y0=Math.max(0,r.top-p),x1=Math.min(W,r.right+p),y1=Math.min(H,r.bottom+p);
      b[0].style.cssText=`left:0;top:0;width:${W}px;height:${y0}px`;b[1].style.cssText=`left:0;top:${y1}px;width:${W}px;height:${H-y1}px`;b[2].style.cssText=`left:0;top:${y0}px;width:${x0}px;height:${y1-y0}px`;b[3].style.cssText=`left:${x1}px;top:${y0}px;width:${W-x1}px;height:${y1-y0}px`;
      ring.style.cssText=`display:block;left:${x0}px;top:${y0}px;width:${x1-x0}px;height:${y1-y0}px`;
      const pw=Math.min(340,W-32);const ph=pop.offsetHeight||160;let left=Math.min(Math.max(16,r.left),W-pw-16);let top=y1+12;if(top+ph>H-12)top=Math.max(12,y0-ph-12);pop.style.cssText=`left:${left}px;top:${top}px;width:${pw}px`}
    TRAF=requestAnimationFrame(place)};place()}
