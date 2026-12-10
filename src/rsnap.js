// Compact snapshot of a SWEX export (runes, monsters, saved teams, crafting items).
function rsnapBuild(E,nameOf){
  const R=[];const add=(r,loc,uid)=>R.push([r.rune_id,r.set_id,r.slot_no,r.class,r.rank,r.extra||0,r.upgrade_curr,r.pri_eff,r.prefix_eff&&r.prefix_eff[0]?r.prefix_eff:null,r.sec_eff.map(s=>[s[0],s[1],s[2]||0,s[3]||0]),loc,uid||0]);
  for(const u of E.unit_list||[])for(const r of u.runes||[])add(r,nameOf(u)+(u.class<6?' ('+u.class+'★)':''),u.unit_id);
  for(const r of E.runes||[])add(r,'Inventory');
  const C=(E.rune_craft_item_list||[]).map(c=>[c.craft_type,c.craft_type_id,c.amount||1]);
  const U=(E.unit_list||[]).map(u=>[u.unit_id,u.unit_master_id,nameOf(u),u.class,u.unit_level,u.con*15,u.atk,u.def,u.spd,u.critical_rate,u.critical_damage,u.resist,u.accuracy,u.attribute,(u.runes||[]).map(r=>r.rune_id),
    (u.skills||[]).reduce((a,s)=>a+Math.max(0,(s[1]||1)-1),0),(u.artifacts||[]).length,u.create_time||'',(u.skills||[]).map(s=>s[1]||1)]);
  const decks={saved:(E.deck_list||[]).map(d=>({type:d.deck_type,seq:d.deck_seq,units:(d.unit_id_list||[]).filter(Boolean),leader:d.leader_unit_id||0})).filter(d=>d.units.length),
    recent:(E.deck_recent_list||[]).map(d=>({type:d.type,sub:d.sub_type,units:(d.unit_id_list||[]).filter(Boolean),slots:d.unit_id_list||[],leader:d.leader_unit_id||0})).filter(d=>d.units.length),
    siege:(E.guildsiege_defense_deck_unit_list||[]).map(d=>({units:(d.unit_id_list||[]).filter(Boolean)})).filter(d=>d.units.length),
    raid:E.raid_deck?{slots:E.raid_deck.unit_id_list||[],leader:E.raid_deck.leader_index}:null,
    arena:E.defense_deck_info?{units:(E.defense_deck_info.unit_id_list||[]).filter(Boolean)}:null};
  const A=[];const addA=(a,loc,uid)=>A.push([a.rid,a.type,a.attribute||0,a.unit_style||0,a.rank||0,a.natural_rank||0,a.level||0,[(a.pri_effect||[])[0]||0,(a.pri_effect||[])[1]||0],(a.sec_effects||[]).map(e=>[e[0],e[1]]),loc,uid||0]);
  for(const u of E.unit_list||[])for(const a of u.artifacts||[])addA(a,nameOf(u),u.unit_id);
  for(const a of E.artifacts||[])addA(a,'Storage');
  return {arts:A,ts:E.tvalue||Math.floor(Date.now()/1000),wiz:E.wizard_id||(E.wizard_info&&E.wizard_info.wizard_id),wname:(E.wizard_info&&E.wizard_info.wizard_name)||'',runes:R,craft:C,units:U,decks};
}
if(typeof module!=='undefined')module.exports=rsnapBuild;
