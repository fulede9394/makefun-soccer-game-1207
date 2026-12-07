# Emberfield Cup

[![Make the best soccer game](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Rank](https://make.fun/badge/best-soccer-game-20261207-1600/fulede9394/makefun-soccer-game-1207/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![Reward](https://make.fun/badge/best-soccer-game-20261207-1600/fulede9394/makefun-soccer-game-1207/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete 2D soccer game in plain static files — no build step, no network
requests, no libraries. Open `game/index.html` in a desktop browser and play.

**Ember Foxes** (ember orange) take on the **Azure Herons** (sky blue) in a
2-minute match on a marked pitch: touchlines, halfway line, centre circle,
penalty boxes, corner arcs, and a goal at each end.

## How to play

- **Move** your captain (orange #6, white ring) with **WASD** or the **arrow keys**.
- **Shift** sprints — the green bar under the captain is stamina; it drains
  while sprinting and recovers while jogging.
- **Tap Space** for a short pass to the nearest teammate.
- **Hold Space and release** to charge a shot at the far goal (the power
  meter shows above the captain).
- **Click the mouse** to shoot toward the cursor.
- **Enter** kicks off and restarts after full time. **P** pauses.

Teammates and the opposition run simple AI — chasing, marking, support runs —
and both goalkeepers shuffle the line and dive at shots. The ball has friction,
bounces off the posts, and a goal triggers a celebration: crowd cheer,
confetti, and a flashing scoreboard. At 0:00 the full-time whistle blows and
the result screen shows win, draw, or lose.

## Files

- `game/index.html` — the page; `game/src/` holds one module per job:
  `pitch.js` (pitch and goals), `ball.js` (physics), `players.js` (teams and
  AI), `match.js` (clock, score, phases), `input.js`, `sound.js` (WebAudio
  synth — whistle, kick, cheer), `render.js` (scoreboard and screens),
  `main.js` (loop and glue).
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with make.fun's `buildDossier`. Run it twice and the
  output is byte-identical.
- `screenshots/` — four real renders of this game: kickoff, live play, a
  goal, and full time.
