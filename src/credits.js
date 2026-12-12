/* ===== Credits ===== */
const CREDITS=[
 ['SWGT game guides (Seiishizo)','https://swgt.io/gameguides/','Proven dungeon teams, turn orders and speed/accuracy requirements used when the Optimizer builds a team for you.'],
 ['al-khaaliq, mobi.gg, Theria Games, gameplay.tips and the Summoners War Wiki','https://summonerswar.fandom.com/wiki/Guide:PvE_Teams_Collection','More proven teams for Giant\'s, Necropolis, Spiritual Realm and the Rift beasts.'],
 ['Summoners War official news (Com2uS)','https://summonerswar.com/en/skyarena/news/list','The official update and balance notices. When Com2uS changes a monster, the monster data update follows the notice, and the update links back to it.'],
 ['summonerswarskyarena.info','https://summonerswarskyarena.info/','Every monster\'s builds, skills and skill icons, base stats, leader skills and pictures. All 1,025 monster pages, read one after another.'],
 ['SW-Database','https://www.sw-database.com/','The content ratings on every monster card (Giant\'s, Dragon\'s, raid, Guild War and the rest), plus the R5 raid benchmarks.'],
 ['Rosa Midman','https://rosa-midman.com/game-data/summoners-war-rta','RTA pick, win and ban rates, and which Siege defenses are trending.'],
 ['Summoners War Exporter (SWEX) by Xzandro','https://github.com/Xzandro/sw-exporter','The export file this whole box runs on, and the stat, set and stone value tables used to read it.'],
 ['SWARFARM','https://swarfarm.com/','The newest monsters (Freuen, Frieren, the Cosmic Worms and more): their stats, skills and leader skills from its bestiary, and their pictures and skill icons from its open-source code on GitHub. Also the game ID list that tells which monster is which, and which collab monster each regular monster pairs with (the Collab filter and the skill-up icons).'],
 ['SW Forge','https://sw-forge.pages.dev/','How the game works out its rune Rating, which the Rune score sort is built on. (We nudged flat stats from a third to 35% to match the game exactly.)'],
 ['SWGT','https://swgt.io/','Dungeon speed requirements, like the 175 SPD needed to outspeed the Punisher\'s Crypt boss.'],
 ['mobi.gg','https://mobi.gg/en/tips/summoners-war-sr12-team/','Spiritual Realm and Punisher\'s Crypt Abyss teams, turn orders and speed ranges.'],
 ['Theria Games','https://theriagames.com/','Dungeon and Chaos Beast guides, and the raid HP and DEF benchmarks.'],
 ['Summoners War Wiki','https://summonerswar.fandom.com/','How Conversion and Amplify stones work and what they can roll.']];
function renderCredits(){const v=$('creditsView');v.innerHTML=`<div class="panel crpanel"><div class="crhead"><h2 class="rsec" style="margin:0">Credits</h2><button class="btn sm" id="crBack">Back to Settings</button></div>
  <p>Monster Box is built on the work of the Summoners War community. These sites keep their pages open and readable, and this box read them. A lot. Without ever asking. They had no idea it was happening, and they deserve a proper thank-you (and maybe an apology for the extra traffic).</p>
  <div class="crgrid">${CREDITS.map(([n,u,d])=>`<a class="crc" href="${u}" target="_blank" rel="noopener"><b>${esc(n)}</b><span class="note">${esc(d)}</span><span class="crl">${esc(u.replace(/^https?:\/\//,'').replace(/\/$/,''))} ↗</span></a>`).join('')}</div>
  <p class="note" style="margin-top:14px">Summoners War: Sky Arena is made by Com2uS. Monster Box is a fan-made tool, not affiliated with or endorsed by Com2uS or any of the sites above. Your monsters, runes and teams come from your own export file and never leave your browser.</p>
  <p class="note">Thank you, all of you. Go visit them; they earned it.</p>
  <p class="crby">Made by <a href="https://sites.google.com/view/ygiagam/home?authuser=0" target="_blank" rel="noopener">YGIAGAM studios</a></p></div>`;$('crBack').onclick=()=>setView('settings')}
