# STILL HOME • Alder Vale
The world ended. Life didn’t.

**First playable 0.1.0 for desktop.** Extract the archive, then double-click **build/Still Home.html** in Chrome on Windows with WebGL 2 enabled. No server, login, installer or network needed. Wait for the cottage to appear, then choose New game.

## Your first evening

At 18:20 there is still charge in the battery. Walk toward the kitchen on the far wall. E at the range prepares soup or tea. At 19:00 look for a warning. F inside the cottage lets you spend a part or charge before 22:00. If the lights go out, use the grey power cabinet just outside the porch. The bed advances to 07:00 and can skip a warning.

Walk through the centre of the near-left wall to the porch (hold A and S together). The rain tank is on the garden side. Plant carrots or kale in the timber beds, check water and harvest when growth reaches 100%. Use the larder to keep produce fresh, and the workbench for paint, repairs and upgrades. Take the road to the abandoned store for a recipe. Search six supply crates to fill the bedroom gallery. Check the journal for the stories left behind. Spend time with Pip at the reading corner. There is no ending timer.

| Input | Action |
|---|---|
| WASD or arrows, Shift | Walk relative to screen, run |
| Wheel, C | Zoom, hide or restore interface |
| E | Interact with the closest named object |
| I, H, F | Pack, household, shelter |
| M, J | Select a waypoint, read or add a journal line |
| B | Place or remove a decoration inside |
| Mouse or arrows, R, Enter or click | Position on half-metre grid, rotate, confirm |
| Esc | Cancel, go back, pause, save, load, settings, leave |

Time pauses in panels. Actions can advance the clock. Press Esc and save before leaving. A single local slot autosaves every 30 active seconds, with a previous valid copy for recovery. Use the same browser profile and the same file path. Moving the file, private browsing or clearing site data can hide or erase saves. Do not open the same save in multiple windows.

## Development
Use Node 24 with npm on Windows. Run `./setup.ps1` in PowerShell, or `npm ci --ignore-scripts` then `npm run build`. npm installs the platform esbuild binary through its optional dependency. `npm test` runs deterministic simulation checks. `npm run verify` builds, tests and captures the runtime in installed Chrome. `./package.ps1` builds the release ZIP. For a real-time traversal check run `npm run record` after a build. Run `node tools/capture.mjs` with FFmpeg installed to export a silent, fixed-step 24 fps gameplay clip. Verification uses a temporary browser profile.

See docs/Direction.md for the viewing log and engine decision, docs/Systems.md for game design and architecture, docs/Verification.md for QA, HANDOFF.md for known issues and ROADMAP.md for priorities.

## Visual comparison
See [before and after](screenshots/comparison.jpg) for matching 1920×1080 views of the first evening. The archive is Still-Home-0.1.0-visual.zip. The revised build includes the font license alongside the Three.js license. The original Walk.mp4 documents the previous build. Run `node tests/match.mjs after` for the current renderer and `node tests/perf.mjs` for separate still and moving samples.
