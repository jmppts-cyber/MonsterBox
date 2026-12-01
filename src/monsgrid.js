/* ===== Monsters page: grid in the main area, card zooms open over it ===== */
function mgCard(){return sel?$('grid').querySelector(`.card[data-i="${list.indexOf(sel)}"]`):null}
function mgRect(c){const p=$('panel'),w=$('mgw');return `inset(0px ${w.clientWidth-(c.offsetLeft+c.offsetWidth)}px ${Math.max(0,p.offsetHeight-c.offsetHeight)}px ${c.offsetLeft}px round 10px)`}
function mgFit(){const p=$('panel'),w=$('mgw'),c=mgCard();if(!c||p.hidden)return;const h=p.querySelector('.ph');if(h)h.onclick=e=>{if(!e.target.closest('button'))mgClose()};p.style.top=c.offsetTop+'px';w.style.minHeight=(c.offsetTop+p.offsetHeight+12)+'px'}
function mgOpen(c,anim){const p=$('panel');p.hidden=false;p.style.transition='none';p.style.clipPath='none';mgFit();
  $('grid').querySelectorAll('.card').forEach(x=>x.setAttribute('aria-current',x===c));
  if(anim&&!mcReduce()){p.style.clipPath=mgRect(c);p.offsetHeight;p.style.transition='clip-path .3s ease';p.style.clipPath='inset(0px 0px 0px 0px round 10px)'}
  mgTop(p)}
/* only scroll if the card's top is out of view, and then only enough to show its top (never chase the bottom) */
function mgTop(p){let sc=p.parentElement;while(sc&&sc!==document.body){const o=getComputedStyle(sc).overflowY;if((o==='auto'||o==='scroll')&&sc.scrollHeight>sc.clientHeight)break;sc=sc.parentElement}
  const win=!sc||sc===document.body;const box=win?{top:0,bottom:innerHeight}:sc.getBoundingClientRect();const bc=$('boxControls');const cb=bc&&getComputedStyle(bc).position==='sticky'?bc.getBoundingClientRect().bottom:box.top;
  const pt=p.getBoundingClientRect().top;const want=Math.max(box.top,cb)+8;if(pt>=want-1&&pt<box.bottom-80)return;const d=pt-want;if(win)scrollBy({top:d,behavior:'smooth'});else sc.scrollBy({top:d,behavior:'smooth'})}
function mgHide(){const p=$('panel');sel=null;p.hidden=true;p.style.clipPath='none';$('mgw').style.minHeight='';$('grid').querySelectorAll('.card').forEach(x=>x.setAttribute('aria-current','false'))}
function mgClose(){const p=$('panel'),c=mgCard();if(p.hidden){mgHide();return}if(!c||mcReduce()){mgHide();return}
  p.style.transition='clip-path .26s ease';p.style.clipPath=mgRect(c);p.style.pointerEvents='none';setTimeout(()=>{p.style.pointerEvents='';mgHide()},270)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&view==='box'&&!$('panel').hidden&&!document.querySelector('.monpop,#tourOv,.tebox'))mgClose()});
/* Collab monsters (from SWARFARM's shared-skill twins); their non-collab twins count as not collab */
const COLLAB=new Set(['RYU','KEN','M. BISON','DHALSIM','CHUN-LI','GingerBrave','Pure Vanilla Cookie','Hollyberry Cookie','Espresso Cookie','Madeleine Cookie','Altaïr','Ezio','Bayek','Kassandra','Eivor','Geralt','Ciri','Yennefer','Triss','Ryomen Sukuna','Satoru Gojo','Yuji Itadori','Megumi Fushiguro','Nobara Kugisaki','Gyomei Himejima','Tanjiro Kamado','Nezuko Kamado','Inosuke Hashibira','Zenitsu Agatsuma','Heihachi Mishima','Jin Kazama','Hwoarang','Paul Phoenix','Nina Williams','Frodo','Gandalf','Aragorn','Legolas','Gollum','Himmel','Frieren','Fern','Stark','Übel'].map(n=>n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,'')));
function isCollab(m){return COLLAB.has(String(m.n).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9]/g,''))}
/* Non-collab twins share skills with a collab monster, so they can skill it up */
const TWIN_OF={'Striker':'RYU','Shadow Claw':'KEN','Slayer':'M. BISON','Poison Master':'DHALSIM','Blade Dancer':'CHUN-LI','Lollipop Warrior':'GingerBrave','Pudding Princess':'Pure Vanilla Cookie','Macaron Guard':'Hollyberry Cookie','Black Tea Bunny':'Espresso Cookie','Choco Knight':'Madeleine Cookie','Dual Blade':'Altaïr','Steel Commander':'Ezio','Desert Warrior':'Bayek','Gladiatrix':'Kassandra','Mercenary Queen':'Eivor','Magic Order Guardian':'Geralt','Magic Order Swordsinger':'Ciri','Magic Order Enchantress':'Yennefer','Magic Order Elementalist':'Triss','Exorcist Association Arbiter':'Ryomen Sukuna','Exorcist Association Resolver':'Satoru Gojo','Exorcist Association Fighter':'Yuji Itadori','Exorcist Association Conjurer':'Megumi Fushiguro','Exorcist Association Hunter':'Nobara Kugisaki','Black Tortoise Champion':'Gyomei Himejima','Azure Dragon Swordsman':'Tanjiro Kamado','Vermilion Bird Dancer':'Nezuko Kamado','White Tiger Blade Master':'Inosuke Hashibira','Qilin Slasher':'Zenitsu Agatsuma','Daimon':'Heihachi Mishima','Kai':'Jin Kazama','Taebaek':'Hwoarang','Duke':'Paul Phoenix','Shasha':'Nina Williams','Silver Tail':'Frodo','Old Wood':'Gandalf','Night Fang':'Aragorn','Elder Horn':'Legolas','Lob Ear':'Gollum','Kiel':'Himmel','Freuen':'Frieren','Ruhe':'Fern','Robust':'Stark','Irren':'Übel'};
const LINK_SVG='<svg class="lnk" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';
function twinOf(m){return TWIN_OF[m.f]||null}
function twinIcon(m){const t=twinOf(m);return t?`<span class="twin" title="Skill-up monster for ${esc(t)}">${LINK_SVG}</span>`:''}
function twinLine(m){const t=twinOf(m);return t?`<div class="note twinl">${LINK_SVG} Skill-up monster for <b>${esc(t)}</b> (collab)</div>`:''}
/* Rune score = the game's rune Rating, added up over the runes the monster wears.
   Per line (innate + each substat incl. grind): (20 / max 6★ roll) x value; flat HP/ATK/DEF count 35% (checked against in-game Ratings; SW Forge uses a third); main stat not counted;
   each rune's total is rounded once. (Formula as reproduced by SW Forge, sw-forge.pages.dev) */
const IGM={1:20/375*.35,2:2.5,3:20/20*.35,4:2.5,5:20/20*.35,6:2.5,8:20/6,9:20/6,10:20/7,11:2.5,12:2.5};
function igScore(r){let t=0;const inn=r[8];if(inn&&inn[0]>0&&inn[1]>0)t+=(IGM[inn[0]]||0)*inn[1];for(const q of r[9]||[])t+=(IGM[q[0]]||0)*((+q[1]||0)+(+q[3]||0));return Math.round(t)}
function runeScore(m){if(m._rs!=null)return m._rs;if(!m.uid)return 0;let s=0;
  try{for(const r of cur_().runes)if(r[11]===m.uid)s+=igScore(r)}catch(e){return 0}
  return m._rs=s}
