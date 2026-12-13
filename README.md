# STILL HOME • Alder Vale

**Graphics test candidate.** The no-regression gate is still open. On the Intel UHD test system at 1080p, stationary frames averaged 18.92 ms compared with 18.48 ms before. Walking averaged 21.09 ms compared with 20.24 ms before. See [measurements](docs/Verification.md). The prior Still-Home-30-Days.zip remains the reference release.

The world ended. Life didn’t.

**Thirty-day desktop slice.** Extract the archive, then double-click **build/Still Home.html** in Chrome on Windows with WebGL 2 enabled. No server, login, installer or network needed. Wait for the cottage to appear, then choose New game.

## Your first evening

Press E by the shortwave radio at 18:20. Vale Oil reports lights near the pumps. The first night is quiet. Use the range for supper and sleep in the bedroom. On day two the radio can wake you for a 15:00 bulletin. Look down the road at dusk. F indoors opens the house charm. If the cottage takes damage at 22:00, look for a split and visit the restoration bench.

A+S leads through the porch. Explore the yellow house west of home and follow the road to Vale Oil and the baker's cottage. Enter through the front doors. Search the baker's kitchen for a recipe. Rain waters the beds and fills the tank. The garden supports carrot, tomato and kale. The map records discoveries and the journal remembers changes to the house.

A day defaults to 45 active minutes. On Standard, a full hydration bar covers about two active days. The tank is a separate shared supply. Settings include resource pressure, day length, visit frequency, interface size and contrast. The final broadcast is on day 30. You can keep tending the house afterward.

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

## Runtime evidence
After building, run `node tests/month.mjs` for the accelerated playthrough and `node tests/failure.mjs` for controlled graphics, needs and menu scenarios. See [captured checks](screenshots/checks/index.html), [matching views](screenshots/light/comparison.jpg) and [test notes](docs/Verification.md). The older comparison.jpg documents the previous lighting pass. Distribution archive is Still-Home-Light.zip.

## Graphics and sound pass
At night the pack lamp comes on outdoors. The porch door swings as you approach. Heat the house from the porch cabinet to see the range glow and steam above the kettle. Tune the radio to light its dial. The four sound controls can all be turned down to zero. The wheel changes the view scale without rotating the camera.

See [lighting evidence](screenshots/light/index.html) and [verification](docs/Verification.md). Run `node tests/light.mjs` after building to capture deterministic weather, zoom, sound and precipitation checks. Run `node tests/perf.mjs --repeat` for three 1080p samples. The optional --before flag on these scripts expects the earlier playable at .qa/baseline/build/Still Home.html. Use --sustained to warm up for 120 frames and measure 900 frames each at rest and walking.
