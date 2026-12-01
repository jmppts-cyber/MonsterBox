# Keeping Monster Box's monster data current

Players' copies of Monster Box check `app/data-updates/latest.json` in this repo when they open.
When it names a newer version than the data they have, their bell shows **Monster data update available**
with an **Install update** button. So a data update is: refresh the data, check it, build an update file, push.

## When to do it
- New monsters are released (they show up in Monster Box as the mystery silhouette).
- A balance patch changes skills, leader skills or base stats.

## Steps (a Claude session can do all of this; say "refresh the Monster Box data")
1. **Gather.** Sources, in order of preference:
   - summonerswarskyarena.info: builds, skills, skill icons, base stats, pictures (the main data).
   - SWARFARM: `swarfarm.com/api/v2/monsters/` (read through a browser; it is not reachable from a shell)
     for monsters the main site doesn't have yet, and for the game ID list (`com2us_id`).
     Pictures and skill icons: SWARFARM's open-source code on GitHub, `PeteAndersen/swarfarm`,
     `herders/static/herders/images/monsters/` and `.../skills/`.
   - SW-Database (ratings), Rosa Midman (RTA, Siege) as before.
2. **Check before building.** All of these must pass:
   - No duplicate monster (same name and element). The builder refuses duplicates.
   - SWARFARM gives some families one name for every element (e.g. "Werner", "Rick") where the game uses a
     different name per element (Jürgen, Hartmann, ...). Check new monsters against the game ID list
     (`names` in monsters.js) and skip ones that are already in the data under another name.
   - Collab twins: a regular monster whose skills match a collab monster's (SWARFARM `skill_group_id`)
     needs its entry in `TWIN_OF` in `src/monsgrid.js`; new collab monsters go in `COLLAB`.
   - Load a real export: the new monsters must be recognized (no silhouette), with pictures and skill icons.
3. **Build the update** from the shipped data and the refreshed data:
   `python3 tools/make_data_update.py OLD/app/data NEW/app/data 2026-12-15 "3 new monsters: A, B, C. Skill changes for D."`
   This writes `app/data-updates/monster-data-2026-12-15.json` and `app/data-updates/latest.json`.
4. **Push** both files. Players get the update the next time they open Monster Box.
5. At the next app release, copy the refreshed files into `app/data/` so new downloads include them.

Rune Rating (Rune score sort): per line (innate + substats, grinds included) = (20 / max 6★ roll) × value,
flat HP/ATK/DEF × 0.35, main stat not counted, each rune rounded once. Matched against in-game Ratings on 2026-11-30.
