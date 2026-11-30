# Moon Rings

[![Lullock](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![Rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Alim-14-code/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-r2/rank.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=badge&utm_campaign=rank)
[![Reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/Alim-14-code/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95-r2/reward.svg)](https://make.fun/c/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=badge&utm_campaign=reward)

A bedtime puzzle for switching off. Three concentric rings turn slowly
around a sleeping moon, and each ring has a gap. Turn the rings gently
until every gap lines up at the top, and a moonbeam passes through to
the moon. Each ring that settles dims the sky one step and quiets the
soft hum one step. When all three align, the beam reaches the moon and
a short breathing cue closes the session: slow breaths in and out,
three times, then goodnight.

There is no score, no timer, no fail state and no fast action — one
slow puzzle, one session, then sleep.

## How to play

- **Click a ring** to choose it, then **drag around the circle** to turn it.
- Or hold **← / →** to turn the chosen ring at a gentle pace.
- **Tab** (or **↑ / ↓**) moves between the rings.
- Line up all three gaps at the top. When the beam reaches the moon,
  follow the breathing cue: in for 4 seconds, out for 6, three times.

## How to run it

```sh
node serve.ts
```

Then open <http://localhost:8080> in desktop Chrome. The game is plain
static files under `game/` — no build step, no network, no install.

## Layout

- `game/index.html` — the page, loads the modules
- `game/src/config.js` — palette, timing, ring geometry
- `game/src/rings.js` — ring state, rotation, gap alignment
- `game/src/dimmer.js` — sky dimming steps
- `game/src/breathing.js` — breathing cue timing and state
- `game/src/audio.js` — the soft WebAudio hum that quiets per ring
- `game/src/render.js` — canvas drawing: moon, rings, gaps, moonbeam, stars
- `game/src/input.js` — mouse drag / click select, keyboard
- `game/src/shots.js` — deterministic `?shot=` states for screenshots
- `game/src/main.js` — wires it together
- `screenshots/` — four renders of the game in a browser
- `main.ts` — hands the game in (copies `game/` + `screenshots/`, writes `dossier.json`)
