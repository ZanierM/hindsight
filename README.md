# Hindsight

A football manager game. Everyone's a great manager afterwards.

**Play it:** https://zanierm.github.io/hindsight/

You take over a club on the first day of the 2026/27 season, or halfway through it. You pick the side on a chalkboard, buy and sell, answer the letters on your desk and watch the big moments in 3D from the touchline. Before a match, your analyst plays it 260 times. Afterwards he plays it again without your decisions, so you find out which ones helped. At the end of the season he plays the whole year again, 2,000 times.

It fits itself to the screen: one page on a phone, two facing pages on a wide one. On an iPhone Duo the menu sits under the clock, and you can fold the phone or turn it round in the middle of a match.

## It's private

The clubs, players and fixtures are for personal use only, so they're locked in `data/locked.bin` and the game asks for a password once. Without it, the front page is as far as you'll get.

## Playing without a connection

Do this once, while you're online.

- **iPhone:** open the game in Safari and get through the gate. Tap Share, then Add to Home Screen, and open it from the icon. The Home Screen version keeps its own save, so start your career there.
- **Anything else:** open the game in the browser and get through the gate.

When the front page says "Works in airplane mode", it's ready.

To move a career from one place to another, open the club folder on your desk, tap "Save, sound and starting again", then "Save a copy to your files". On the other side, tap "Open a saved copy" on the front page.

## Changing it

It's plain JavaScript modules with nothing to install or bundle. Serve the folder with any web server and open it. After a change, run this so that phones fetch the new version:

    node tools/build.mjs

| File | What's in it |
| --- | --- |
| `js/core.js`, `js/squad.js` | Dates, dice, people, clubs, formations and quick results |
| `js/life.js`, `js/season.js` | The football world: transfers, managers, fixtures, tables and cups |
| `js/match.js`, `js/live.js` | The match engine, and your match with you in it |
| `js/hind.js`, `js/sim.worker.js`, `js/year.js` | The dress rehearsal, the replays with and without your decisions, and the season review |
| `js/game.js`, `js/stories.js` | Your job: the board, the letters, scouting and contracts |
| `js/view.js`, `js/ground.js`, `js/gl.js`, `js/flat.js` | The 3D match, and the flat one for devices that can't do 3D |
| `js/fit.js` | Works out the shape of the screen, folded or not |
| `js/main.js`, `js/screens.js`, `js/matchday.js`, `js/chalk.js`, `js/shirt.js`, `js/ui.js` | The screens |
| `js/save.js`, `js/home.js`, `sw.js` | Saving, the gate, and the copy kept on the device |
| `tools/lock.mjs` | Locks a new set of clubs and players |

## Club crests

The optional offline pack in `js/crests.bin` opens through the same gate as the club data. A club is matched by name and code so that historical clubs can reuse season IDs. Missing crests fall back to the original shirts. The pack uses representative crests, including newer versions for some historical clubs.

## Thanks

- Club artwork from ESPN, [Football Team Logos](https://github.com/luukhopman/football-logos) and individual club articles on Wikipedia. Club marks belong to their respective owners.

- Results, fixtures and match figures: open-matchday and pl-catalogue by [oladeeayo](https://github.com/oladeeayo). Squads: [open-football-database](https://github.com/ZOXEXIVO/open-football-database) and [football-datasets](https://github.com/salimt/football-datasets). Shirt numbers at the biggest clubs: Wikipedia. For personal use only, never for money.
- Figures: the MakeHuman community (CC0). Movement: the Carnegie Mellon motion capture database, mocap.cs.cmu.edu, made with funding from NSF EIA-0196217.
- Type: Archivo, Newsreader, Reenie Beanie and Saira, all under the SIL Open Font License (`font/OFL.txt`).

It isn't connected to any club, league or player. Every manager, chair, agent, journalist and member of staff is made up.
