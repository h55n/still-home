# STILL HOME · Alder Vale

Open [Still Home](build/Still%20Home.html) in a WebGL 2 desktop browser. Use a single window in the same profile and at the same file location to keep local saves. All runtime data is inline. No server or account is needed.

**Enter** opens the cottage. The shortwave is immediately to your left. Finish each interaction before pressing **E** for its next stage. Watch the object and the hint above it. Clicking an adjacent floor cell also faces it and acts. Stand beside the object, including diagonally.

|Control|Action|
|---|---|
|WASD or arrows, Shift|Move in screen directions, hold Shift to run. Two keys give the diagonal directions. S+A goes through the porch from the opening tile.|
|Wheel or + and −|Zoom between 1× and 1.5×|
|E|Use the facing object, accept a job or advance its stage|
|Q|Handle a load, put down on empty ground, pick back up, store at the cabinet or use the regular fixture action|
|Tab|Cycle choices at a cart, radio socket, key hook, stove or building preview|
|B, Tab, R, Enter, Escape|Preview, select, turn, place, cancel|
|Space, F, V, T|Strike, block, shove or throw along the selected grid direction|
|L|Switch the lamp or choose its hook by a lamp|
|H, J, K|Household record, journal, save|
|Escape, Enter|Pause or acknowledge a screen|

### The first night

1. Listen at the shortwave, then leave a ration at the exchange tray beside it. Take the fitting to the workbench under the beds before 20:00. The workshop at Vale Oil has another fitting each dawn.
2. Follow the road toward screen upper right past Flour Row to Vale Oil. The pump is outside to the right. Face the watcher and let each recovery finish. Bring the full can to the cistern beside the cottage fence. The sink fills individual bottles. Q at the sink with a filled bottle drinks it.
3. Search shelves for produce. Use the stove with water and food, then eat at the table. Q at a fixture accesses its regular use when a story action is also available. Workbench Q treats an injury with a dressing or plank. E on a tree gathers wood.
4. Use the sofa to watch time pass to 19:00 and again to 21:00. Sleep in the larger bed after 18:00. The watch resolves even if you sleep through it. Full days take 120 minutes through day 14, 45 through day 22 and 20 thereafter. The clock shows the current multiplier.
5. After the last watch the outcome depends on guests, evidence, the call and the key. Enter after the final image starts again.

### Development

Use Node 24 and Chrome. Run `npm ci`, then `npm run verify` to rebuild and test. `npm run record` repeats the accelerated browser journey. Run `./package.ps1` for a source and evidence archive. See [proofs](screenshots/gates/index.html), [handoff](HANDOFF.md), [plan](docs/Still-Home-Plan.md) and [verification](docs/Verification.md).

---

<details>
<summary>Previous watch controls · superseded</summary>

# STILL HOME · The first watch

Open [Still Home](build/Still%20Home.html) in desktop Chrome with WebGL 2. The game is self-contained. It resumes the last local save at the same file path in the same profile. Use one window. New players start at 07:00 facing the porch.

## Play

| Control | Action |
|---|---|
| W A S D | Run forward, strafe or back up |
| Left and right arrows, or drag the view | Turn |
| Hold V or Shift while moving | Walk or sprint |
| E | Use the closest object |
| R beside the shortwave | Exchange a ration for a fitting |
| Q | Drink, eat or stow a fitting |
| L | Toggle the hand torch |
| Space | Strike when the Hollow closes in |
| Esc | Pause and save, or return |
| Enter after death | Start a new watch |

Read the three needles above the radio. Red is low. Listen with E. The porch opens as you approach. Follow the roadside sign to the fluorescent canopy. The blue can is at the filter on the near side. The Hollow can interrupt you. Sprint away or time a strike. Bring the can to the cistern just outside the cottage. Q on a full can drinks from it and uses up the delivery. Fill an individual bottle at the kitchen sink after delivering the can.

Take a ration at the pantry. Eat it or use the range with water. The station office has a spare fitting if you would rather keep your food. The baker and yellow house have provisions. Use E at a garden plot for seasonal planting, tending or harvest.

The red light on the workbench by the bedroom marks a loose brace. Fit a part before 20:00. Sitting on the sofa passes time to 19:00, then to 21:00. Sleep at the bed from 18:00. The overnight watch resolves even in your sleep. A failed defence breaks the roof, costs health and spills water. The damage lasts until repair. At zero health the watch ends.

## Local development

Install dependencies with npm ci using Node 24. Run npm run verify to build, test the simulation, capture gameplay scenarios, check rain and play an accelerated day with the actual controls. Run npm run record for a real-time porch traversal. Run ./package.ps1 to make Still-Home-Survival.zip. Generated HTML and ZIPs are ignored by Git.

[Game systems](docs/Systems.md) · [Verification](docs/Verification.md) · [Limitations](HANDOFF.md) · [Art direction](docs/Direction.md)

</details>
