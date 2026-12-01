# KEBUN SENJA — Sunset Garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/sybl2710-creator/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/sybl2710-creator/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

A complete 2D canvas gardening game for the make.fun bounty
[best-gardening-game-20261201-2200](https://make.fun/c/best-gardening-game-20261201-2200).
Plain JavaScript modules, no library, no network request: open `game/index.html` in a
desktop browser and it plays.

## The game

Mira tends a terraced hillside at golden hour. One growing year: **Spring, Summer and
Autumn, five days each**. Plant, water, weed, chase off snails and bring in the harvest
before the **Harvest Festival** at the end of Autumn. Reach it with **40 crops** and the
festival feasts; fall short and the garden sleeps.

Four crops on four different schedules:

| Crop | Days | Value | Note |
| --- | --- | --- | --- |
| Lobak (radish) | 1 | 3c | fast filler, keeps beds turning |
| Tomat (tomato) | 2 | 6c | steady mid-game money |
| Labu (pumpkin) | 3 | 11c | a patient, fat prize |
| Melon Bulan (moonmelon) | 4 | 18c | doubles in Summer and Autumn |

Soil moisture carries between days. Dry soil stalls growth, soaked soil grows faster,
rain days water every bed for free, and Summer dries the ground twice as fast. Snails
come at night and bite a growth stage off a crop unless a lantern is lit (five harvested
crops) or you chase them off. Weeds sprout on empty beds and block planting until cleared.

## Controls

- `WASD` / arrow keys — walk Mira
- `1`–`4` — pick Lobak / Tomat / Labu / Melon Bulan
- Mouse click on a bed — plant, water, harvest or clear weeds (context)
- `Q` — water the bed in front of Mira
- `Space` / `Enter` — end the day (night falls, then a dawn summary)
- `L` — craft the lantern · `P` — pause · `M` — mute · `R` — restart on the end screen

## Screenshots

Real renders of the game's own code in desktop Chrome, staged deterministically with
`?shot=` (`start`, `day`, `night`, `end`) and `&seed=1`:

- `screenshots/1-title.jpg` — the title over the sunset garden
- `screenshots/2-day.jpg` — beds at five growth stages, watering can in hand, both
  inventories and the season calendar
- `screenshots/3-night.jpg` — lantern glow, snails with trails, moon
- `screenshots/4-end.jpg` — the Harvest Festival end screen with stats

## Layout

```
game/index.html      page shell, loads the ES modules, no network requests
game/src/main.js     game loop, day/season state machine, ?shot= staging
game/src/world.js    beds, moisture, weather, weeds, snails, stock, the clock
game/src/plants.js   crop growth stages and harvest values
game/src/render.js   every canvas drawing: sky, beds, plants, Mira, HUD, screens
game/src/input.js    keyboard and mouse, hotbar selection
game/src/shots.js    deterministic staging for the four screenshots
game/src/config.js   tuning constants: crops, seasons, beds, palette
game/src/audio.js    tiny WebAudio bleeps, mutable
game/src/random.js   seeded RNG, so a seed always grows the same garden
main.ts              copies game/ and screenshots/ to /output, writes dossier.json
vendor/              the kit's makefun-game.ts, unchanged
```

## Run it

Open `game/index.html` directly (`file://` works — nothing is fetched over the network),
or serve the folder with any static server.

Hand in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

That writes `out/dossier.json` with the kit's own `buildDossier`.

## License

MIT — see `LICENSE`. All art is drawn in canvas code; all names and sounds are original.
