/* ===== Proven teams per content (researched Dec 2026) =====
   slot: "Name" | "Name|Element" | alternatives "A/B/C". lead: leader name. safe: 1-5 (guide's rating: S=2 SS=3 SSS=4 SSSS/100%=5).
   sec: average clear time in seconds where the guide gives one. req: stat requirements from the guide. */
const SRC_SWGT='https://swgt.io/gameguides/';
const TPL={
 giants:{req:{acc:35,spdSup:169,hp:19000},src:[SRC_SWGT,'https://www.sw-database.com/post/giants-abyss-guide','https://al-khaaliq.com/best-giants-dungeon-teams-abyss-hard/'],teams:[
  {n:'Julie / Bat',lead:'Julie',safe:3,sec:19,m:['Julie','Mischievous Bat|Wind','Prilea','Luna','Kiel|Water/Homunculus|Wind'],src:SRC_SWGT},
  {n:'Himmel Frodo',lead:'Silver Tail|Water',safe:4,sec:24,m:['Silver Tail|Water','Julie','Prilea','Luna','Kiel|Water'],src:SRC_SWGT},
  {n:'Frodo team',lead:'Silver Tail|Water',safe:4,sec:21,m:['Silver Tail|Water','Julie','Prilea','Luna','Deborah/Homunculus|Wind'],src:SRC_SWGT},
  {n:'Zerath speed',lead:'Zerath',safe:3,sec:15,m:['Zerath','Prilea','Belial','Luna','Deborah'],src:SRC_SWGT},
  {n:'Teshar team',lead:'Teshar',safe:4,sec:25,m:['Prilea','Teshar','Konamiya','Homunculus|Wind','Deborah/Lyn/Shamann/Luna'],src:SRC_SWGT},
  {n:'Sigmarus speed',lead:'Julie',safe:4,sec:25,m:['Prilea','Julie','Sigmarus','Luna','Homunculus|Wind'],src:SRC_SWGT},
  {n:'Kyle accuracy',lead:'Kyle',safe:4,sec:42,m:['Prilea','Kyle','Konamiya','Teon','Homunculus|Wind'],src:SRC_SWGT},
  {n:'Kyle / Julie',lead:'Kyle',safe:4,sec:30,m:['Prilea','Julie','Kyle','Konamiya','Homunculus|Wind'],src:SRC_SWGT},
  {n:'Julie / Mephisto',lead:'Julie',safe:3,sec:20,m:['Prilea','Julie','Mephisto','Luna','Deborah'],src:SRC_SWGT},
  {n:'Lucifer team',lead:'Julie',safe:4,sec:25,m:['Prilea','Julie','Lucifer','Deborah/Lyn/Naomi/Luna','Homunculus|Wind'],src:SRC_SWGT},
  {n:'Starter team',lead:'Veromos',safe:3,m:['Shannon','Belladeon','Veromos','Kro','Shamann'],src:'https://al-khaaliq.com/best-giants-dungeon-teams-abyss-hard/'},
  {n:'Akhamamir team',lead:'Akhamamir',safe:3,m:['Akhamamir','Lyn','Veromos','Roid','Shannon'],src:'https://www.sw-database.com/post/giants-abyss-guide'}]},
 dragons:{req:{acc:65,spdSup:169},src:[SRC_SWGT],teams:[
  {n:'Liam / Raoq',lead:'Liam',safe:5,sec:18,m:['Julie','Shaina','Icaru','Raoq','Liam'],src:SRC_SWGT},
  {n:'Agrius low-rune speed',lead:'Agirus',safe:5,sec:25,m:['Teon','Agirus','Konamiya','Vermilion Bird Dancer|Wind','Julie'],src:SRC_SWGT},
  {n:'Fire Centaur',lead:'Agirus',safe:4,sec:22,m:['Sieq','Julie','Agirus','Teon','Konamiya'],src:SRC_SWGT},
  {n:'Julie one-shot',lead:'Liam',safe:2,sec:18,m:['Julie','Shaina','Icaru','Luna','Liam'],src:SRC_SWGT},
  {n:'Safe speed',lead:'Liam',safe:5,sec:25,m:['Julie','Shaina','Sabrina','Luna','Liam/Deborah/Lyn'],src:SRC_SWGT},
  {n:'Fastest',lead:'Liam',safe:2,sec:19,m:['Julie','Shaina','Luna','Liam','Deborah'],src:SRC_SWGT},
  {n:'Standard speed',lead:'Liam',safe:3,sec:25,m:['Julie','Shaina','Kyle','Konamiya','Liam/Anders'],src:SRC_SWGT},
  {n:'Julie / Kyle birds',lead:'Kyle',safe:3,sec:37,m:['Julie','Shaina/Loren','Kyle','Teon','Vermilion Bird Dancer|Wind/Konamiya'],src:SRC_SWGT},
  {n:'Verdehile twins',lead:'Verdehile',safe:5,sec:40,m:['Loren','Talia/Deva','Sabrina/Martina','Verdehile','Deborah/Bailey/Shaina/Sabrina/Martina'],src:SRC_SWGT},
  {n:'Beginner style',lead:'Verdehile',safe:4,sec:60,m:['Loren','Veromos','Verdehile','Raoq','Kro'],src:SRC_SWGT},
  {n:'Safe speed (older)',lead:'Liam',safe:5,sec:28,m:['Julie','Shaina','Sabrina','Luna','Liam'],src:SRC_SWGT}]},
 necro:{req:{acc:35,spdSup:169},src:[SRC_SWGT,'https://summonerswar.fandom.com/wiki/Guide:PvE_Teams_Collection'],teams:[
  {n:'Safe team',lead:'Abigail',safe:5,sec:50,m:['Abigail','Raoq','Seren','Astar','Shamann'],src:SRC_SWGT},
  {n:'Speed team',lead:'Abigail',safe:3,sec:40,m:['Abigail','Raoq','Seren','Astar','Icaru'],src:SRC_SWGT},
  {n:'Loren beginner',lead:'Loren',safe:3,m:['Loren','Belladeon','Colleen','Adrian'],src:'https://summonerswar.fandom.com/wiki/Guide:PvE_Teams_Collection'},
  {n:'Lupinus beginner',lead:'Lupinus',safe:3,m:['Lupinus','Belladeon','Colleen','Adrian','Lanett'],src:'https://summonerswar.fandom.com/wiki/Guide:PvE_Teams_Collection'}]},
 spirit:{req:{acc:35,spdSup:169},src:[SRC_SWGT,'https://gameplay.tips/guides/summoners-war-ultimate-beginners-guide-to-pve.html'],teams:[
  {n:'Verdehile team',lead:'Verdehile',safe:4,m:['Sieq','Shaina','Raoq','Astar','Verdehile'],src:SRC_SWGT},
  {n:'Fran / Scarlett',lead:'Fran',safe:3,sec:110,m:['Fran','Scarlett','Raoq','Astar','Xiao Lin'],src:'https://gameplay.tips/guides/summoners-war-ultimate-beginners-guide-to-pve.html'},
  {n:'Abigail speed',lead:'Abigail',safe:3,m:['Abigail','Raoq','Icaru','Astar','Shamann'],src:'https://gameplay.tips/guides/summoners-war-ultimate-beginners-guide-to-pve.html'}]},
 steel:{req:{acc:24,spdSup:145},src:[SRC_SWGT],teams:[
  {n:'Beginner speed',lead:'Hwa',safe:3,sec:40,m:['Cordelia','Shaina/Loren','Raoq','Astar','Hwa'],src:SRC_SWGT},
  {n:'Agrius speed',lead:'Teshar',safe:4.5,sec:21,m:['Teon','Agirus','Daphnis/Euldong','Miriam','Teshar'],src:SRC_SWGT},
  {n:"Fastest that doesn't fail",lead:'Shaina',safe:5,sec:24,m:['Cordelia','Clara','Shaina','Martina','Deborah/Brandia'],src:SRC_SWGT},
  {n:'Fire Centaur',lead:'Agirus',safe:4,m:['Clara','Azure Dragon Swordsman|Fire/Shaina','Agirus','Konamiya','Teon'],src:SRC_SWGT},
  {n:'Ling Ling',lead:'Daimon|Fire',safe:5,sec:28,m:['Ling Ling','Lushen','Loren','Brandia','Daimon|Fire'],src:SRC_SWGT},
  {n:'Beginner safe',lead:'Eirgar',safe:4,sec:50,m:['Igmanodon','Eirgar','Loren','Xiong Fei/Fran','Nangrim'],src:SRC_SWGT},
  {n:'Hwa & co',lead:'Hwa',safe:2,sec:28,m:['Zinc','Gina','Loren','Hwa','Brandia/Bernadotte/Kro/Argen'],src:SRC_SWGT}]},
 punisher:{req:{acc:39,spdSup:170},src:[SRC_SWGT],teams:[
  {n:'Beginner (any runes)',lead:'Verdehile',safe:4,m:['Nickel','Raoq','Seren','Tarq','Verdehile'],src:SRC_SWGT},
  {n:'Julie / Patrick',lead:'Julie',safe:5,sec:16,m:['Julie','Sieq','Bernard','Agirus','Patrick/Liam/Miriam'],src:SRC_SWGT},
  {n:'Talia team',lead:'Talia',safe:4,sec:25,m:['Julie','Shaina/Prilea','Icaru','Sabrina','Talia'],src:SRC_SWGT},
  {n:'Julie doggo',lead:'Julie',safe:3,sec:18,m:['Julie','Icaru','Raoq','Kro','Arang'],src:SRC_SWGT},
  {n:'Sonia team',lead:'Liam',safe:3,sec:20,m:['Julie','Sieq','Sonia','Patrick','Liam'],src:SRC_SWGT}]},
 rift:{req:{},src:[SRC_SWGT,'https://mobi.gg/en/tips/light-beast-summoners-war/','https://theriagames.com/summoners-war/guides/dark-beast'],teams:[
  {n:'Fire Beast',lead:'Lucas',safe:3,m:['Lucas','Lapis','Fran','Talia','Sabrina','Tarq'],src:SRC_SWGT},
  {n:'Ice Beast',lead:'Lucas',safe:3,m:['Prilea','Icaru','Carbine','Lucas','Hraesvelg/Bernard/Mav','Teshar/Homunculus|Wind/Tarq'],src:SRC_SWGT},
  {n:'Wind Beast',lead:'Hwa',safe:3,m:['Hwa','Colleen','Astar','Lucas','Raoq','Icaru'],src:SRC_SWGT},
  {n:'Light Beast',lead:'Eirgar',safe:3,m:['Eirgar','Homunculus|Dark','Sigmarus','Kro','Sabrina','Talia'],src:'https://mobi.gg/en/tips/light-beast-summoners-war/',req:{spd:180,hp:25000}},
  {n:'Dark Beast',lead:'Eirgar',safe:3,m:['Eirgar','Colleen','Sabrina','Talia','Kro','Raoq'],src:'https://theriagames.com/summoners-war/guides/dark-beast'}]},
 raid:{req:{acc:15,res:70,hp:20000,spdSup:200},src:['https://www.sw-database.com/post/r5-beginners-guide'],teams:[
  {n:'R5 safe',lead:'Hwa',safe:5,m:['Darion','Xiong Fei','Colleen','Konamiya','Hwa','Xiao Lin'],src:'https://www.sw-database.com/post/r5-beginners-guide'},
  {n:'R5 faster',lead:'Hwa',safe:3,m:['Darion','Colleen','Konamiya','Hwa','Kro','Xiao Lin'],src:'https://www.sw-database.com/post/r5-beginners-guide'}]},
 dh:{req:{acc:35},src:[SRC_SWGT],teams:[
  {n:'Karzhan beginner',lead:'Kahli',safe:4,m:['Belladeon','Kahli','Xiao Chun'],src:SRC_SWGT},
  {n:'Ellunia beginner',lead:'Riley',safe:3,m:['Riley','Huan','Naomi','Roid'],src:SRC_SWGT},
  {n:'Ellunia Teshar',lead:'Teshar',safe:4,sec:42,m:['Prilea','Teshar','Sonia/Feng Yan/Savannah','Homunculus|Wind'],src:SRC_SWGT},
  {n:'Inferath',lead:'Silver Tail|Water',safe:4,m:['Silver Tail|Water','Icaru','Raoq','Tarq/Himmel|Water'],src:SRC_SWGT}]}
};
const tplGroup=content=>{const c=String(content||'');const m=/^(giants|dragons|necro|spirit|steel|punisher)_/.exec(c);return m?m[1]:(c==='rift'||c==='raid'||c==='dh')?c:null};
// roles a monster can fill, read from its skill text
function monRoles(m){const R=new Set();(m&&m.sk||[]).forEach(s=>{const d=String(s.d||'');
  if(/recovers? (their|the|all allies'?|ally'?s?) HP(?! by [\d.]+% of the inflicted)|HP of all allies|recovers? .{0,20}all allies|\bheals?\b/i.test(d))R.add('heal');
  if(/decreas\w* (the )?(enemy's |target's |their )?defense|weaken\w* (the )?(enemy's |target's )?defense|Defense .{0,15}(decrease|break)/i.test(d))R.add('defbreak');
  if(/Attack Power( and Defense)? of all allies|all allies'? Attack Power/i.test(d)&&/increas/i.test(d))R.add('atkbuff');
  if(/Defense of all allies|Attack Power and Defense of all allies|all allies'? Defense/i.test(d)&&/increas/i.test(d))R.add('defbuff');
  if(/Attack Bars? of all allies|all allies'? Attack Bar/i.test(d))R.add('atb');
  if(/Attack Speed of all allies|all allies'? Attack Speed/i.test(d)&&/increas/i.test(d))R.add('spdbuff');
  if(/removes? (a |all |one )?harmful effects?(?! granted on yourself)(?! on yourself)/i.test(d)&&!/on yourself/i.test(d))R.add('cleanse');
  if(/\bImmunity\b/i.test(d))R.add('immunity');
  if(/removes? (all |a |one )?beneficial effects?/i.test(d))R.add('strip');
  if(/decreas\w* (the |their )?(enemy's |target's )?Attack Power/i.test(d))R.add('atkbreak');
  if(/decreas\w* (the |their )?(enemy's |target's )?Attack Speed/i.test(d))R.add('slow');
  if(/Unrecoverable/i.test(d))R.add('unrecov');
  if(/\bstuns?\b|\bfreez|\bsleep|\bprovok|decreas\w* the Attack Bar|Attack Bar of the (enemy|target)[^.]{0,30}decreas|absorbs? the Attack Bar/i.test(d))R.add('cc');
  if(/Block Beneficial|blocks? beneficial/i.test(d))R.add('buffblock');
  if(/\brevives?\b|resurrect/i.test(d))R.add('revive');
  if(/Critical Rate of all allies|all allies'? Critical Rate/i.test(d)&&/increas/i.test(d))R.add('crbuff')});
 if(!['heal','atkbuff','atb','spdbuff','cleanse','immunity','defbuff','crbuff','revive'].some(x=>R.has(x)))R.add('damage');return R}
const ROLE_SUP=new Set(['heal','atkbuff','atb','spdbuff','cleanse','immunity','defbuff','crbuff','revive','defbreak','atkbreak','slow','strip','buffblock','cc']);
const ROLE_DEBUFF=new Set(['defbreak','atkbreak','slow','strip','buffblock','unrecov','cc']);
// find a data monster by "Name" or "Family|Element"
function tplData(spec){const [nm,el]=spec.split('|');return D.mons.find(m=>m.n===nm&&(!el||m.e===el))||D.mons.find(m=>m.f===nm&&(!el||m.e===el))||null}
function tplOwned(spec,used){const [nm,el]=spec.split('|');const L=M.filter(m=>m.uid&&!used.has(m.uid)&&(m.n===nm||(m.f===nm))&&(!el||m.e===el));
  return L.sort((a,b)=>((unitById(b.uid)||[])[3]||0)-((unitById(a.uid)||[])[3]||0))[0]||null}
// build the best proven team you can for this content: safest of the teams you own the most of; missing slots go to your best-rated monster with the same roles
function tplBuild(content,size){const g=tplGroup(content);const T=g&&TPL[g];if(!T)return null;const key=ozRKey(content);
  const tries=T.teams.map(t=>{const used=new Set();const got=t.m.map(slot=>{for(const alt of slot.split('/')){const m=tplOwned(alt.trim(),used);if(m){used.add(m.uid);return m}}return null});return {t,got,have:got.filter(Boolean).length}});
  tries.sort((a,b)=>(b.have===b.t.m.length)-(a.have===a.t.m.length)||b.have/b.t.m.length-a.have/a.t.m.length||b.t.safe-a.t.safe||(a.t.sec||999)-(b.t.sec||999));
  const best=tries[0];const used=new Set(best.got.filter(Boolean).map(m=>m.uid));const subs=[];
  const pick=(roles)=>{let bm=null,bs=-1;M.forEach(m=>{if(!m.uid||used.has(m.uid))return;const r=monRoles(m);let ov=0;roles.forEach(x=>{if(r.has(x))ov++});const rt=key&&m.ratings?+(m.ratings[key]||0):0;const s=ov*10+rt;if(s>bs){bs=s;bm=m}});return bm};
  const team=best.got.map((m,i)=>{if(m)return m;const want=tplData(best.t.m[i].split('/')[0].trim());const s=pick(want?monRoles(want):new Set(['damage']));if(s){used.add(s.uid);subs.push({for:best.t.m[i].split('/')[0].trim(),by:s.n+' ('+s.e+')'})}return s}).filter(Boolean);
  while(team.length<size){const s=pick(new Set(['damage']));if(!s)break;used.add(s.uid);team.push(s)}
  const lead=team.find(m=>{const [nm,el]=best.t.lead.split('|');return (m.n===nm||m.f===nm)&&(!el||m.e===el)});
  return {tpl:best.t,team:team.slice(0,size),subs,lead:lead?lead.key:'',req:Object.assign({},T.req,best.t.req||{}),group:g}}
// stat targets from the guide's requirements, by each monster's roles
const mbIsDD=mb=>mb.mains&&(mb.mains[4]===10||mb.mains[4]===9);
function tplTargets(mb,req){if(!req)return;const m=mOfUid(mb.uid);const R=monRoles(m);const t=mb.targets||(mb.targets={});
  if(mbIsDD(mb)){if(req.acc&&[...R].some(x=>ROLE_DEBUFF.has(x)))t.acc=Math.max(t.acc||0,req.acc);return}
  if(req.hp)t.hp=Math.max(t.hp||0,req.hp);if(req.res)t.res=Math.max(t.res||0,req.res);
  if(req.acc&&[...R].some(x=>ROLE_DEBUFF.has(x)))t.acc=Math.max(t.acc||0,req.acc);else if(req.acc&&req.res)t.acc=Math.max(t.acc||0,req.acc);
  if(req.spdSup&&[...R].some(x=>ROLE_SUP.has(x)))t.spd=Math.max(t.spd||0,req.spdSup);if(req.spd)t.spd=Math.max(t.spd||0,req.spd)}
