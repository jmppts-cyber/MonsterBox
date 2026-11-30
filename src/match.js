// shared monster matcher (also inlined into the page)
function mbMatcher(D){const EL={1:'Water',2:'Fire',3:'Wind',4:'Light',5:'Dark'};
  const nk=s=>String(s).toLowerCase().replace(/[^a-z0-9|]/g,'');const idx=new Map();D.mons.forEach((m,i)=>idx.set(nk(m.n+'|'+m.e),i));
  const clean=n=>String(n||'').replace(/\s*\((Water|Fire|Wind|Light|Dark)\)\s*$/i,'').replace(/\s+-\s+(Attack|Support)$/i,'').replace(/\s+and Friends$/i,'').trim();
  const cache=new Map();
  return function(u){/* u: {mid,cls,lvl,hp,atk,def,spd,cr,cd,res,acc} */const key=u.mid+'|'+(u.cls===6&&u.lvl===40?'max':'x');if(cache.has(key)&&cache.get(key)!=null)return cache.get(key);
    const id=u.mid;const el=EL[id%10];const aw=Math.floor(id/10)%10;const famId=Math.floor(id/100);
    const tryIds=[id,famId*100+10+id%10,famId*100+id%10];let name=null,unaw=null;
    for(const t of tryIds){if(D.names[t]){name=clean(D.names[t]);break}}
    const famName=D.names[famId]?clean(D.names[famId]):null;
    if(aw===0&&D.names[id])unaw=clean(D.names[id]);
    let i=name!=null?idx.get(nk(name+'|'+el)):undefined;
    if(i==null&&aw===0){const an=D.names[id+10];if(an)i=idx.get(nk(clean(an)+'|'+el))}
    if(i==null&&famName){const f=D.mons.findIndex(m=>m.e===el&&(nk(m.n)===nk(famName)||(aw===0&&nk(m.f)===nk(famName))));if(f>=0)i=f;if(aw===0&&!unaw)unaw=famName}
    if(i==null){// stat fingerprint
      const c=D.mons.map((m,j)=>[m,j]).filter(([m])=>m.e===el&&m.base&&(aw===0||(m.base.spd===u.spd&&m.base.cr===u.cr&&m.base.cd===u.cd&&m.base.res===u.res&&m.base.acc===u.acc)));
      const c2=u.cls===6&&u.lvl===40?c.filter(([m])=>m.base.hp===u.hp&&m.base.atk===u.atk&&m.base.def===u.def):c;
      const c3=c.filter(([m])=>{const r=[u.hp/m.base.hp,u.atk/m.base.atk,u.def/m.base.def];return Math.max(...r)-Math.min(...r)<0.015&&r[0]<=1.001});
      if(c2.length===1)i=c2[0][1];else if(c3.length===1)i=c3[0][1];else if(c.length===1)i=c[0][1]}
    const r=i==null?((name||famName)?{i:null,name:(aw===0?unaw:null)||name||famName,el}:null):{i,unaw:aw===0?(unaw||null):null};cache.set(key,r);return r}}
if(typeof module!=='undefined')module.exports=mbMatcher;
