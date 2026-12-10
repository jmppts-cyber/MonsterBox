# Monster Box

A Summoners War helper that runs in your browser, on your own computer. Load your
[Summoners War Exporter (SWEX)](https://github.com/Xzandro/sw-exporter) file and it
shows your monsters, teams and runes, builds rune roadmaps with an optimizer, tunes
team speeds, plans Amplify and Conversion stones, and tracks your progress every
time you load a new export.

Nothing is uploaded anywhere. Your export and plans stay in your browser.

## Download

Get the latest zip from the [Releases page](../../releases/latest), unzip it, and
open **Monster Box.html** in Chrome or Edge. Keep the `data` folder next to it.
The README inside the zip walks you through it.

## Features

- **Monsters**: everything you own, with ratings, builds, skills and current stats; filters including collab monsters, and a Rune score sort that matches the game
- **Teams**: your in-game dungeon, raid, Siege and Arena teams
- **Runes**: overview plus a searchable database of runes, artifacts and stones
- **Optimizer**: picks runes and artifacts from your box for a team, tunes turn order across
  all your teams, and plans stones
- **Roadmap**: one section per team, with each rune's progress
- **Alerts**: new runes that beat your plan, stone suggestions, new monsters
- **Monster data updates**: new monsters and balance changes (following Com2uS's official notices) arrive as a checked update the app offers in its alerts and Settings
- **Plan with Claude**: a prompt you can use with Claude to build a roadmap file,
  then import it

## Repository layout

| Path | What it is |
| --- | --- |
| `app/` | The built app: `Monster Box.html`, `data/`, README and the Claude prompt |
| `src/` | Source: the page template, the app's JavaScript and the build script |
| `app/data-updates/` | Monster data updates the app checks for (`latest.json` names the newest) |
| `tools/` | `MAINTAINING.md` (how to refresh the monster data) and the update builder |

To rebuild the app after changing the source:

```
python3 src/build.py
```

## Credits and license

Monster ratings, builds, skills and pictures come from Com2uS's official notices,
summonerswarskyarena.info, SW-Database, Rosa Midman, SWARFARM and SW Forge. Thanks also to SWEX by
Xzandro. The app's Credits page lists them all.

The code is MIT licensed (see [LICENSE](LICENSE)). The license covers the
Monster Box code only, not the Summoners War art, names and game data, which
belong to Com2uS, or the data from the sites above.

Summoners War is a trademark of Com2uS. Monster Box is a fan tool and is not
affiliated with or endorsed by Com2uS.

Made by [YGIAGAM studios](https://sites.google.com/view/ygiagam/home).
