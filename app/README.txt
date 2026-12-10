MONSTER BOX - Summoners War helper
==================================

What you need
-------------
1. Summoners War Exporter (SWEX), free:  https://github.com/Xzandro/sw-exporter
   Run it, log into the game on PC (Steam), and it saves a file named after your
   account, like  YourName-12345678.json , in its export folder.
2. This folder. Keep "Monster Box.html" and the "data" folder together.

How to use it
-------------
1. Open "Monster Box.html" in Chrome or Edge (double-click it).
2. The first time, it asks for your export file. Pick the .json file or drag it
   onto the page. A short tour shows you around (press ? to see it again).
3. It remembers your export after that. When you export again, press
   "Load new export". The previous export becomes the baseline, so the
   Roadmap can show how your runes leveled since then.

What's in it
------------
- Monsters: every monster you own, with ratings, recommended builds, skills
  and your current stats. Filter (including Collab monsters and their regular
  skill-up versions) and sort (including Rune score, the same number the game
  shows), then click a monster to open its full card.
- Teams: the teams you have set in the game for each dungeon, raid, Siege and
  Arena. Edit them or make new ones.
- Runes: an Overview of your runes, and a Database to search runes,
  Amplify stones and Conversion stones.
- Optimizer: pick a team, set target stats, sets and main stats, and it finds
  runes from your box, tunes speeds so turn order works across your teams,
  and plans stones. Save the result as a roadmap.
- Roadmap: your saved plans, one section per team, and how each rune is
  leveling.
- Alerts (the bell): new runes that beat one in your roadmap, stone
  suggestions, and new 4-star and higher monsters.

Planning a roadmap with Claude
------------------------------
1. Open "Claude roadmap prompt.txt" (or Settings → Get the Claude prompt).
2. Paste it into a new chat with Claude and attach your export .json file.
3. Talk through your goals. Claude gives you a roadmap file at the end.
4. In Monster Box, use Import roadmap and pick that file.
A roadmap file only loads into the account it was made for.

Monster data updates
--------------------
When new monsters come out or the game rebalances skills, a checked data update
is published, following Com2uS's official notices. Monster Box looks for it
when it opens and puts an alert in the bell with what it changes and an
Install now button. Settings (the gear) also has Check for updates.
Nothing about you or your account is sent.

Notes
-----
- Everything stays in your browser on your computer. Nothing is uploaded.
  If you clear your browser data, load your export again.
- Monster data (ratings, builds, skills, pictures) comes from Com2uS's
  official notices, summonerswarskyarena.info, SW-Database, Rosa Midman and SWARFARM.
  See Credits.
- Artifacts: the Optimizer picks both artifacts for each monster, and their
  main stats count in the stat totals. Runes and artifacts below +15 are
  counted with their +15 main stat. Runes > Database > Artifacts lists them all.

Made by YGIAGAM studios. Summoners War belongs to Com2uS; this is a fan
tool and is not affiliated with or endorsed by Com2uS.
