# STILL HOME · Alder Vale

[Play STILL HOME](https://still-home-alder-vale-7151.hassan8rehman.chatgpt.site/) in a WebGL 2 desktop browser or [build it locally](#local-development). Use a single window in the same profile and at the same file location to keep local saves. All runtime data is inline. No server or account is needed.

## The last convoy

Press **Enter** then **C** to tune the shortwave. Use **C** again to follow the daily call, and again at the destination to act. The first battery is at Vale Oil. Carry it back to the workbench at Wren. **E** still uses ordinary fixtures. Press **J → Convoy** for the 30-day log. Walk with WASD at 3.25 m/s or hold Shift to sprint at 5.6 m/s before terrain, load and stamina penalties.

The first stop starts a pursuit window. Finish before it closes or lose eight morale. The call closes by 20:00 even if you start late. From 07:00 you have 6m30s through day 7, 4m52.5s through day 14, then 3m15s. Repair the house and rest between runs. To get the convoy through on day 30, rescue at least one person, establish two links and finish three repairs or salvage calls, then light the pass flare. The local radio choice keeps the group at Wren. Without the flare the original story endings still apply.

**Enter** opens the cottage. Click the prompt above the radio or press **E** once to tune the radio. Choose **Routes** to walk to a destination, then confirm the action when you arrive. The radio call, ration trade and roof repair each finish automatically after one press.

## Finding your way

Open **M** and type a district, fixture or vehicle into **Find a place**. Select a result to preview it, then select the highlighted stop to walk. At higher zoom the selected district shows its individual stops. The turquoise arrows on the ground follow the same path as the map. Large text is available at the title and in the pause menu. The preference stays in the current browser.

## North of the valley

Press **J** and choose **North**. Pick an expedition, press **E** at the highlighted machine, then choose the same expedition to walk to its next stop. Each has three stops. Costs are spent as work finishes. Watch the time remaining, as a missed deadline keeps the supplies you already spent. All five reopen the next day.

For the independent pickup, choose **M → Vale Oil → Pickup**. When parked elsewhere, use its current district. Press **E** to drive. Hold **W/S** for forward or reverse and **A/D** to steer. Use **Space** to brake. Stop off the highway and press **E** to exit. While stopped, **R** spends a fitting on repairs and **L** trades a ration for fuel. If disabled, push with the same driving keys.

## Making a run

Open **Routes** or press **J**. Story entries show the next stop, action and last day. **Freight** offers two repeatable jobs. Choose one and walk to Wren’s gate. Press **E** to call the next eastbound vehicle. Boarding spends the listed cargo and starts the timer. Hold **W** to accelerate or **S** to brake, or hold the on-screen pedals. Lane steering is automatic. Approach below 13 km/h, then press **E** to unload. Late or damaged deliveries lose their cargo. Each run opens again the next day.

Use **M** and choose Wren to reach individual seed beds. **Tab** changes the seed when several crops are in season. Use **E** to plant, water and harvest. The greenhouse bed requires three fittings.

**Esc** opens three manual checkpoints in this browser. Confirm before overwriting or loading one. The game retains its normal autosave and backup. A checkpoint loaded during a delivery resumes the assigned cab. Other road traffic may move to make space.

|Control|Action|
|---|---|
|1–5 or click the belt|Lamp, strike, guard, bag and routes. The highlighted lamp indicates power. The beam appears after dark with a free hand.|
|M or minimap|Select a district and a stop. The map pauses play. Use the wheel or +/− map buttons to zoom, drag to pan, Locate to find yourself and Fit for the whole valley. Hover or focus a stop to preview its walking route in turquoise. Choosing a stop starts walking, and movement keys cancel the route.|
|WASD or arrows, Shift|Move in screen directions, hold Shift to run. Two keys give the diagonal directions. S+A goes through the porch from the opening tile.|
|Wheel or + and −|Ease between six magnifications from 0.8× to 2.4×|
|[ and ]|Turn the view one quarter turn left or right. Movement follows the screen.|
|Click|Walk to a floor tile or approach a distant fixture. Click a fixture beside you to use it. A movement key takes over.|
|E|Use the facing object, accept a job or advance its stage|
|Q|Handle a load, put down on empty ground, pick back up, store at the cabinet or use the regular fixture action|
|Tab|Cycle choices at a cart, radio socket, key hook, stove or building preview|
|B, Tab, R, Enter, Escape|Preview, select, turn, place, cancel|
|Space, F, V, T|Strike, block, shove or throw along the selected grid direction|
|L|Switch the lamp or choose its hook by a lamp|
|H, J, K|Household record, journal, save|
|Escape, Enter|Pause or acknowledge a screen|

### The first night

After the first call, open **J** and choose a destination. Brass marks show the route as you walk. A movement key takes over. Travel stops near an alert watcher.

For a quiet approach at Vale Oil, use **L** to switch the lamp off and walk. Running, getting too close or carrying the rattling can alerts the watcher. Plan an exit before filling it. Leave the forecourt to advance Three cups, then use the cistern at Wren. A can holds three portions. Drinking uses one and pouring leaves any overflow in your hands. Set it down on clear ground with **Q** to free your hands.

1. Listen at the shortwave, then leave a ration at the exchange tray beside it. Take the fitting to the workbench under the beds before 20:00. The workshop at Vale Oil has another fitting each dawn.
2. Follow the road toward screen upper right past Flour Row to Vale Oil. The pump is outside to the right. Face the watcher and let each recovery finish. Bring the full can to the cistern beside the cottage fence. The sink fills individual bottles. Q at the sink with a filled bottle drinks it.
3. Search shelves for produce. Use the stove with water and food, then eat at the table. Q at a fixture accesses its regular use when a story action is also available. Workbench Q treats an injury with a dressing or plank. E on a tree gathers wood.
4. Use the sofa to watch time pass to 19:00 and again to 21:00. Sleep in the larger bed after 18:00. The watch resolves even if you sleep through it. A full day takes 12 minutes through day 7, 9 through day 14 and 6 thereafter.
5. After the last watch the outcome depends on guests, evidence, the call and the key. Enter after the final image starts again.

## Local development

Use Node.js 24 and npm. From the repository root run

```sh
npm ci
npm run build
npm test
```

Open `build/Still Home.html` in a WebGL 2 browser. The build includes the game and its assets in one HTML file. Keep the accompanying license files with redistributed builds.

The simulation tests run without a browser. For the full browser suite, use Windows with Chrome installed at `C:/Program Files/Google/Chrome/Application/chrome.exe`.

```sh
npm run verify
node tests/convoy-play.mjs
```

Run `./package.ps1` in PowerShell 7 to create the release archive. Screenshots are generated locally and included when available.

## Repository guide

| Path | Contents |
| --- | --- |
| `src/` | Simulation, campaign, controls, audio and UI |
| `src/config/` | Camera, pacing and movement tuning |
| `src/render/` | World geometry, lighting and camera |
| `src/catalog/` | Object definitions |
| `tests/` | Simulation tests and browser playthroughs |
| `tools/` | Offline build, asset generation and capture scripts |
| `docs/` | [Design](docs/Direction.md), [systems](docs/Systems.md) and [verification](docs/Verification.md) |

See [asset provenance](LICENSES.md), the [asset manifest](assets.json) and the [project handoff](HANDOFF.md). Private references, local saves, test captures and generated bundles are excluded from the source repository.
