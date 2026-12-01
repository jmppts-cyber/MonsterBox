/* ===== Teams page: compact team picker ===== */
const TG_CAI=[['giants',"Giant's"],['dragons',"Dragon's"],['necro','Necro'],['spirit','Spiritual Realm'],['punisher',"Punisher's Crypt"],['steel','Steel Fortress']];
const TG_NUM={siege:[10,'Siege','Siege defense '],rift:[5,'Rift Beasts','Rift Beasts '],raid:[3,'Raid','Raid team ']};
let TEMPTY=null;
function tgSlots(){const S={},others=[],num={siege:[],rift:[],raid:[]};
  ALLT.forEach((t,i)=>{const c=t.content||'';if(/_(b10|abn|abh)$/.test(c)||['arena','arena_atk','toa','dh','gw'].includes(c))(S[c]=S[c]||[]).push(i);else if(num[c])num[c].push(i);else others.push(i)});
  const ord=i=>{const m=ALLT[i].id.match(/^(?:siege|cur\d+_)(\d+)$/);return m?+m[1]:1e9};
  Object.entries(num).forEach(([c,a])=>{a.sort((x,y)=>ord(x)-ord(y)||x-y);a.forEach((i,j)=>S[c+'#'+(j+1)]=[i]);num[c]=a.length});
  return {S,others,num}}
function tgLabel(k){const [c,n]=k.split('#');if(n)return TG_NUM[c][2]+n;if(c==='arena')return 'Arena defense';if(c==='arena_atk')return 'Arena attack';if(c==='gw')return 'Guild War';const x=contentOf(c);return x?x[1]:k}
function tgGridHTML(){const {S,others,num}=tgSlots();const sel=tsel>=0?tsel:-1;
  const B=(k,txt)=>{const on=TEMPTY&&tsel<0?TEMPTY===k:(S[k]||[]).includes(sel);return `<button class="tb tg" data-slot="${esc(k)}" aria-pressed="${on}" title="${esc(tgLabel(k))}">${txt}</button>`};
  const R=(n,btns)=>`<div class="tgr"><span class="tgn">${n}</span><div class="tgb">${btns}</div></div>`;
  const left=TG_CAI.map(([k,l])=>R(l,B(k+'_b10','B10')+(k==='steel'?'':B(k+'_abn','Normal')+B(k+'_abh','Hard')))).join('');
  const numRow=c=>{const [n0,l]=TG_NUM[c];const n=Math.max(n0,num[c]);let out='';for(let s=1;s<=n;s+=5){let b='';for(let j=s;j<Math.min(s+5,n+1);j++){const t=S[c+'#'+j]&&ALLT[S[c+'#'+j][0]];b+=B(c+'#'+j,j+(t&&/WGB$/.test(t.name)?'★':''))}out+=R(s===1?l:'',b)}return out};
  const right=numRow('siege')+R('Arena',B('arena','Defense')+B('arena_atk','Attack'))+numRow('rift')+numRow('raid');
  const wgb=ALLT.some(t=>/WGB$/.test(t.name));
  return `<div class="tbtns"><div class="tgrid"><div class="tgc">${left}</div><div class="tgc">${right}</div></div>
   <div class="tgo"><div class="tgb">${B('toa','Tower of Ascension')+B('dh','Dimensional Hole')+B('gw','Guild War')}${others.map(i=>`<button class="tb" data-t="${i}" aria-pressed="${i===sel}">${esc(ALLT[i].name)}</button>`).join('')}</div><button class="btn sm" id="tNew">+ New team</button></div>${wgb?'<div class="note">★ = also a World Guild Battle team</div>':''}</div>`}
function tgSelect(i){texp=null;TEMPTY=null;tsel=i;try{localStorage.setItem('box-team',tsel)}catch(e){}renderTeams()}
function tgBind(){const {S}=tgSlots();const v=$('teamsView');
  v.querySelectorAll('.tg').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.slot;const a=S[k]||[];
    if(!a.length){texp=null;TEMPTY=k;tsel=-1;renderTeams();return}if(a.length===1){tgSelect(a[0]);return}tgPick(b,a)});
  const add=$('tAddNow');if(add)add.onclick=()=>{const k=TEMPTY;const c=k.split('#')[0];const x=contentOf(c);
    teamEditor(null,{draft:{id:'t'+Date.now().toString(36),name:tgLabel(k),group:x?x[2]:'Other',content:c,note:'',leader:0,rows:[{label:'',units:[]}],_new:true}})}}
function tgPick(btn,idx){tgClose();const r=btn.getBoundingClientRect();const p=document.createElement('div');p.className='tgpop';p.setAttribute('role','menu');
  p.innerHTML=`<div class="tgph">Which team?</div>`+idx.map(i=>{const t=ALLT[i];const ns=t.rows.flatMap(r=>r.mons).map(k=>{const m=findM(k);return m?m.n:k});return `<button data-i="${i}" role="menuitem"><b>${esc(t.name)}</b><span>${esc(ns.join(', ')||'No monsters yet')}</span></button>`}).join('');
  document.body.appendChild(p);p.style.left=Math.max(12,Math.min(r.left,innerWidth-p.offsetWidth-12))+'px';p.style.top=Math.min(r.bottom+6,innerHeight-p.offsetHeight-12)+'px';
  p.querySelectorAll('button').forEach(x=>x.onclick=()=>{tgClose();tgSelect(+x.dataset.i)});p.querySelector('button').focus();
  setTimeout(()=>{document.addEventListener('click',tgOut,true);document.addEventListener('keydown',tgEsc)},0)}
function tgOut(e){if(!e.target.closest('.tgpop'))tgClose()}
function tgEsc(e){if(e.key==='Escape')tgClose()}
function tgClose(){document.querySelectorAll('.tgpop').forEach(e=>e.remove());document.removeEventListener('click',tgOut,true);document.removeEventListener('keydown',tgEsc)}
