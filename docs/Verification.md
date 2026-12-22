# Browser playtest

Run `npm run verify` followed by `node tests/play.mjs`. The second test serves the built HTML on a temporary loopback port to an isolated Chrome profile. It uses real keyboard and mouse inputs with a stepped simulation clock. See [the play captures](../screenshots/play/).

The first sequence starts with the shortwave. It checks the journal trail, a camera turn, trading food, fixing the roof and leaving by the porch. A checkpoint starts beside the pump with one empty slot in the cistern and the watcher gone. The player travels back by road and saves with two portions still in hand. Another checkpoint starts with a live watcher and tests quiet movement, detection, death and restarting. The separate 30-day journey uses the simulation driver to cross real tiles and check the ending.

The route hint and click destination are temporary. Old saves with a carried can and no portion count load as three portions. The simulation tests also cover setting down a partial can and retrieving it after loading.

# Gate evidence · 15 December 2026

[Browse the gallery](../screenshots/gates/index.html) or [play the release](../build/Still%20Home.html). The whole-game plan and its original perspective baseline pictures are in [the approved document](Still-Home-Plan.md).

|Gate|Result|Evidence|
|---|---|---|
|1|Approved amendments frozen as 1.0.0|[Plan](Still-Home-Plan.md) and [tuning](../src/config/tuning.ts)|
|2|Single-room review, revised ground, scale and light, then 420 catalog files across ten categories|[Cottage](../screenshots/gates/room/cottage.jpg) · [Grid](../screenshots/gates/room/grid.jpg) · [Files](../screenshots/gates/assets/index.json)|
|3|Five placement passes, 15 door coordinates, 2,539 connected walkable tiles after bed footprints, all named objects within interaction reach|[World](../screenshots/gates/atlas/stage-5.jpg) · [Doors](../screenshots/gates/placement/doors.json)|
|4|28 staged mission tests with four shots each plus expiry and alternate routes|[Stages](../screenshots/gates/missions/stages.md)|
|5|Five start/middle/end sequences, 08:00–20:00 unprotected watch, win and loss tests, recovery and time compression|[Timing](../screenshots/gates/watch/timing.json) · [Sleep](../screenshots/gates/watch/sleep-1.jpg)|
|6|Opening through 29 summaries, final dawn and clean restart. Isolated outcome fixtures plus a 48-hour simulated absence from day 6 to day 8|[Route](../screenshots/gates/journey/route.json) · [Return](../screenshots/gates/endings/after.jpg)|
|7|npm run verify passed. Four-corner measurement, porch traversal, version 1 save and corrupt-primary recovery|[Audit](../screenshots/gates/verify/audit.json) · [Corner render](../screenshots/gates/verify/corners.jpg)|

### Measurement

The camera test projects visible vertices from a fixed idle pose at four locations in the same orthographic view. It measured 115.033 px at all four positions on a 1920 × 1080 canvas, or 10.65% of frame height. Animation and facing can change the silhouette. Zoom clamps at 1 and 1.5. The browser test dispatches the porch movement chord, then reverses it. It checks that a version 1 fixture keeps the day, minute, water, roof, seed, stored placements, plots and bag. It then corrupts the primary in an isolated profile and requires the backup screen.

[Before](../screenshots/gates/native.json) and [after](../screenshots/gates/after.json) are 40 animation-frame intervals after ten warm-up frames in headless Chrome. The original render cap was 1600 × 900. An isolated copy raised only that cap to measure native 1920 × 1080. The before sample averaged 16.4 fps with p95 236.2 ms. The final sample averaged 38.2 fps with p95 33 ms. These short stationary samples do not establish sustained performance on other hardware.

The route driver walks actual cells using the shared movement and interaction functions. It advances time without drawing every intermediate frame. The route has no teleport, refill, health injection or day assignment. Separate screenshots for individual missions and alternate endings use arranged fixtures. The 80 × 42 atlas combines default-zoom views of each region. The camera never zooms out beyond the contract.

See [known limitations](../HANDOFF.md) for differences from the full design and untested cases.

---

<details>
<summary>Previous build record · superseded</summary>

# Survival pass � 14 December

Ran npm run verify on the offline build using isolated Chrome profiles. Simulation tests include the old slot, a malformed new state and backup recovery, timed contact, interruption, sleep across the deadline, failure, a fatal attack, repair and recovery. The interactive site flood fill found no unreachable sites.

The browser test [day.mjs](../tests/day.mjs) starts a fresh day and dispatches steering and movement input, advancing simulation without drawing every frame. It listens, trades, braces the roof, reaches the pump, defeats the pursuer, fills a can, returns by the gate, pours into the tank, drinks at the sink, eats a ration, sits and sleeps. No position, time, needs or supply edits occur in this route. The next morning was 07:00 on day two with one watch held, an intact roof, two portions of water and one ration. This checks a playable day, not a month-long endurance run.

The separate [render test](../tests/render.mjs) stages positions, time and encounters for consistent live 1280 � 720 captures. It drives actions, checks consequences and reloads an in-progress sleep. Five isolated precipitation frames at each of four interior centres and beneath the pump roof yielded zero lit samples in the downward test frusta. The exposed road yielded 47. This samples the actual GPU material and does not cover every angle or glass trail.

The recorded porch traversal used W and S and reached Z 10.14 before returning to 1.32 in 154 movement frames. Inspected the recorded route and [push](../screenshots/survival/push.jpg), [orbit](../screenshots/survival/orbit.jpg), [chase](../screenshots/survival/chase.jpg), [sleep](../screenshots/survival/sleep.jpg), [run](../screenshots/survival/run.jpg), [hit](../screenshots/survival/hit.jpg), [delivery](../screenshots/survival/delivery.jpg) and [repair](../screenshots/survival/repair.jpg). No sustained performance comparison was run for the new camera.

## Historical measurements for retired builds

# Graphics and light - batch one

## Baseline before edits

The offline HTML from e8a9a50 ran in a separate Chrome profile. The [baseline captures](../screenshots/light/index.html) show the roof cutaway, rain outside, radio bulletin on day two, approaching lights at 21:00, impact at 22:00, the repair option and the repaired interior. The previous month test measured 1,594 draws with zero sampled black frames. Save and quit followed by a document reload and Continue returned day 30, matching all fields within a one-minute clock tolerance. [Household](../screenshots/light/baseline/panel-home.jpg) did **not** count rooms, windows or boarding. Its existing shelter score and utility summary have been left alone.

## Runtime evidence

- **9-10, 13.** [Night walk](../screenshots/light/stride.jpg) shows three poses at x = -0.49, 0.19 and 0.87 m. The silhouette follows the feet and the dominant light. No foot sprites or player-centred foliage discard remain. The pack light measures 1.65 at night. Rain was already visible across the road before editing. It now uses sky colour independent of the pack lamp.
- **11-12.** [Opening comparison](../screenshots/light/comparison.jpg) pairs matching cameras. In the 1600 x 900 JPEGs the road patch (510,490)-(740,583) went from 30.17 to 59.59 in mean 8-bit luma. At 04:44 without power the room centre (540,300)-(1060,620) went from 34.99 to 60.22. [Readings](../screenshots/light/after/readings.json) show decay 2 on local sources, including the radio, headlights and heated range. Moonlight uses a directional source. The local shadow budget prioritizes proximity on moving objects. See HANDOFF for limits.
- **14.** [Room](../screenshots/light/after/room.jpg) and [close view](../screenshots/light/after/hearth.jpg) show floorboards, furniture and the range. Focus readability is a visual judgement. Six wheel inputs reached a camera half-height of 4 m. Three successive walking samples returned non-black centre pixels. Before the wheel fix the same sequence broke the projection and triggered the failure surface. This does not establish the cause of the earlier report.
- **15.** [Indoor rain](../screenshots/light/after/room.jpg) and [outside](../screenshots/light/after/yard.jpg). In tests/light.mjs the test isolates the actual GPU precipitation mesh, renders five storm frames at each site and back-projects every lit pixel onto the floor. Counts inside / outside were cottage 0 / 393577, yellow house 0 / 506547, baker 0 / 538544 and station 0 / 536115. These are pixel totals, not a count of drops or a guarantee at all camera positions.
- **16.** [Weather comparison](../screenshots/light/weather.jpg). The midday room sample measured 133.98 clear versus 112.72 in a storm. The road measured 49.14 clear versus 91.40 in snow. Far fog distance fell from 95 to 69 m. The exterior snow audio low-pass measured 1566 Hz while settling toward 1100 Hz.
- **17.** The cottage door reached 1.47 radians and returned to zero within floating-point precision. During two heating samples a curtain rotated from -0.034 to -0.063 radians, one flame's vertical scale changed from 0.092 to 0.110 and a steam particle completed its rise and recycled. The visual source is the existing heated range. No carry-plank state exists. That motion remains unverified and belongs with the later carrying action.
- **18.** The exterior rain gain was 0.053 on the road and exactly zero indoors. The indoor roof and glass gains were 0.120 and 0.045. Kettle and music gains measured 0.049 and 0.283 near the range with heating and radio active. An analyser before the audio destination returned zero RMS after all four sliders were set to zero via the test state. These checks measure the audio graph. They do not establish subjective sound quality or isolate every individual footstep, door or clock tick.

## Regression checks on the candidate

Ran npm run verify, tests/light.mjs, tests/failure.mjs and tests/month.mjs. The site check reported no unreachable interactions. The accelerated month used normal actions for time, resources, repair and sleep, and placed the character near interaction sites between actions. No clock or inventory values were injected during that run. The house held six nights and health ended at 100. Three sampled locations per draw found no black output across 1,783 draws. No console errors were reported. The [saved state comparison](../screenshots/checks/month.json) passed on day 30 after save, quit, document reload and Continue, allowing less than one clock minute. The separate controlled tests verified pause and recovery after an exception, black output and WebGL context loss. See the [playthrough gallery](../screenshots/checks/index.html).

## 1080p performance gate - open

Chrome on Intel UHD via ANGLE D3D11, High, 1920 x 1080 drawing buffer. Each sustained sample followed 120 warm-up frames and measured 900 stationary and 900 real movement intervals through the porch with the same key events. These are browser animation intervals, including stalls. Short samples varied considerably, so this comparison uses the longer test on the final candidate and the original offline file.

| Condition | Original mean | Candidate mean | FPS before / after | p95 before / after |
|---|---:|---:|---:|---:|
| Still | 18.48 ms | 18.92 ms | 54.12 / 52.84 | 39.6 / 48.3 ms |
| Walk | 20.24 ms | 21.09 ms | 49.41 / 47.41 | 57.9 / 57.8 ms |

The candidate misses the requested no-regression threshold. The worst stationary / moving intervals fell from 1458.2 / 249.7 ms to 109.3 / 173.4 ms. That does not offset slower averages. No sustained 60 fps claim. See [baseline](../screenshots/light/before/sustained.json) and [candidate](../screenshots/light/after/sustained.json). The perf.jsonl files are earlier short tuning samples before the final coat adjustment. The original single 120 / 300 frame baseline measured 70.26 / 53.01 fps. Do not compare unlike sample lengths.

## Prior milestone archive

# Thirty-day slice verification - 13 December 2026

## Offline game
Ran npm run verify on Windows with installed Chrome. Simulation checks included a 120-day consistency test, saved state, migration and previous-slot recovery. The browser check found no unreachable interaction sites. It tested movement, placement, reload and the embedded font. The 230-frame fixed-step porch recording went from z=1 to z=10.49 and returned to z=1.00. Inspected frames inside, outside and back inside.

## New game through day 30
Ran node tests/month.mjs on the built offline HTML at 1280 x 800 in an isolated profile. See [70 captures](../screenshots/checks/index.html) and [readings](../screenshots/checks/month.json). The test moves the character between sites by setting coordinates. It sends movement input through all three new doors and uses normal actions for searching, work, cooking, rest, defence and repairs. No clock, weather, event, inventory or needs edits in this run. It exercises the seven main shortcuts with both header close and Escape, and checks for stuck panels during actions. It is accelerated by work and sleep, with no claim of a real-time 22.5-hour endurance run or exhaustive coverage of panel states.

The first night was quiet. Vale Oil warned of the Hollow. The unprotected second night left a breach at 22:00. The bench repaired it. The strengthened house held six subsequent visits. Health at day 30 was 100. Three sample locations per draw, stopping at a lit pixel, detected no blank output across 1,768 draws before reload. No page or console errors. Save and quit, document reload and Continue preserved every field except elapsed time of less than one game minute.

## Controlled checks
Ran node tests/failure.mjs in a separate profile. Forced day two at 04:44 with lights and power off. The scene remained visible. Morale was the existing fifth stat. No causal link to the original blackout was established. Forced a draw exception, an all-black framebuffer and WebGL context loss. An independent failure surface appeared, state stayed equal during each observed interruption and drawing resumed after recovery. A silent black frame may take up to the next scheduled sample to detect. A browser hang can prevent retries.

Verified five SVGs and labels, five simultaneous LOW states, settings changes including 125% scale, and hydration at 50 and 0 after 24 and 48 active hours starting full. The latter used the sofa's three-hour action. Six meal actions advanced the clock in a stocked kitchen fixture. Visual review covered exposed rooms during rain, the approach, damage, repairs and the reloaded cottage. The new comparison uses the same opening camera and twelve fixed steps. Different day lengths place the displayed times a minute apart. No new sustained 1080p performance result.

---

# Historical checks for earlier builds

# Verification • 12 December 2026
## Functional
Passed Node tests/sim.mjs. Day one, watering, harvest, powered pantry, baking after discovery, storage, spoilage, sitting with Pip, roof repairs, greenhouse, painting, satchel, incident responses, ignored surge and circuit recovery, gale and moth damage, pressure settings, save round trips, malformed and incompatible slot recovery. A single 120-day jump matched hourly steps with six weather conditions and three naturally generated warning categories on an unattended run. Moths were exercised with an affected crop in a separate fixture. This checks simulation consistency, not 120 days of human play.

Passed Chrome tests/render.mjs at 1280×720 from the offline HTML. Started a new game, moved, selected and rotated a chair, placed, saved via pause, reloaded the document and continued with furniture intact. No reported page or console errors. Flood fill using the same collision and nearest-object routines reached all 20 sites from the spawn on a quarter-metre grid. This complements the separate real control traversal. The first real walk exposed diagonal drift into the radio cabinet. After correction A+S reached z=10.07 from z=1 and W+D returned to z=1.33. The silent 1024×576 recording uses fixed 24 Hz input and rendering with the real game camera and no HTML overlays, 230 frames. Its frame rate does not measure performance.

In isolated browser checks the UI navigated menus, slept to day two, changed a shortcut and continued after saving. A Web Audio analyser measured nonzero output indoors and outdoors. Subjective audio balance remains unverified.

## Visual review
All jpg files are direct browser captures. The runtime harness sets position, time, weather and crop maturity to frame scenarios. The event is triggered by crossing 19:00. The sheet combines nine live views including the title.
- Interior and furnishing against B 7–10. The cutaway shows full-scale furniture, books, crockery, floor seams and contrasting pools of light. Fixed a semicircular opening cut through the floor by the sightline shader. Added contact shadows. Placement uses a ring and keyboard hints.
- Day and garden against A 16 and B 64–73. Soft gold grading, green field margins and bands of infrastructure. Reduced speckling on the road, narrowed grass blades and moved a tree away from the plots. Vegetation is still visibly card-based in places.
- Rain, night and event against B 0–7. Lifted exterior framing, dimmed foreground precipitation over the cutaway and added amber window spill. Cool shadows and broken silhouettes frame the porch. The warning stays above the action. The reference has more complex reflections.
- Exploration against B 42–46. The pump roof, signs and rust stand above the supply box. Reframed from the forecourt so the canopy no longer hides the character. Secondary interiors remain out of scope.

## Performance
tests/perf.mjs sampled 90 animation frame intervals after warm-up in headless Chrome on Intel UHD via ANGLE D3D11. Target about 30 fps on integrated graphics with a 1920×1080 viewport. Rainy initial interior at High measured 28.7 fps, 41.7 ms 95th percentile interval. Low used 1497×842 internally and measured 43.2 fps, 27.8 ms p95. Both reported 141 render calls, 330,528 triangles, 1,700 lines, 62 geometries, 6 textures and about 1.2 KB initial state. These are short samples of one scene. No dedicated GPU, memory-byte or sustained campaign benchmark. Terrain setup dropped from about 24 s to 1.3 s during instrumented development by switching canvas strategy and reducing redundant marks.

## Rendering revision • 13 December 2026

tests/match.mjs captured the two 1920×1080 PNGs at the same 12 deterministic steps, Day 1, minute 1101.44, rain, camera world position (34, 31.86, 39). The comparison simply places the original on the left and the revision on the right. No artwork was painted onto either render. Individual drops differ because the new emitter runs on the GPU.

In the revised build tests/perf.mjs ran in Chrome on Intel UHD Graphics D3D11, High at 1920×1080. After 20 warm-up frames, 120 stationary animation intervals averaged 81.9 fps (p95 26.5 ms). The next 300 intervals with actual movement key events across the door and back averaged 62.0 fps (p95 62.5 ms, worst 159.5 ms). The player reached z=10.06. The average cleared 60 in this test, but frame pacing still misses the 16.67 ms target. Cold shader compilation, regenerating static views and rebuilding point shadows are expensive. Results vary by hardware and browser. The earlier performance section describes the prior version.

The renderer caches the stationary world, uses linear-depth reprojection during small translations and recomputes live subjects every frame. SSAO runs at one quarter of each viewport dimension in High and one fifth in Low. The final focus calculation samples original-resolution sharp pixels and a mip pyramid for defocused disk taps. No change was made to the gameplay clock, controls, interactions, collision bounds, camera angle or save schema.

The revised npm run verify completed successfully. All 20 sites remained reachable, the font loaded, the placed chair survived saving and reloading, and the shelter event triggered. The nine scenario captures were inspected. Gameplay code, save schema, control mapping and HUD placement are unchanged. The pulled-out chair is a visual offset only. The original collision footprint stays in place.

</details>

Run `node tests/traffic.mjs` for map pause, a Vale Oil preview, a Bell Yard crossing, return to the radio and day/night traffic captures. The 30-day driver uses the route planner and waits for vehicle clearance before stepping. The grid suite checks all mapped stops from the starting position.

## Story and freight coverage

The standard test suite now includes tests/missions.mjs. Run node tests/garden.mjs and node tests/freight.mjs after building to exercise seed switching, harvesting, manual restore, boarding, a reload en route and both cargo outcomes. The garden maturity capture stages growth and greenhouse restoration. The freight failure test supplies one fitting. The campaign test uses actual movement and a stepped clock. The alternate endings use prepared final-day states.


## Northern expansion

Run npm run verify for the campaign and northern simulation. Run node tests/expansion.mjs for the journal walk, first expedition, map route to the pickup, checkpoint during driving, parking and Wren breach. Browser tests use a local temporary origin. Screenshots go to screenshots/play. Additional browser scenarios are in tests/play.mjs, traffic.mjs, garden.mjs and freight.mjs.


## Woodland and navigation update

Run node tests/motion.mjs to compare consecutive step lengths over a tile boundary and sample the Pine Cut render loop. To check a previous release, pass a capture label and the previous HTML path. In a paired Chrome run on Intel UHD at a 1120 × 700 viewport the previous build averaged 18.6 FPS and this build 32.0 FPS over 120 measured frames. Browser load affects the result. Run node tests/atlas.mjs for drag, zoom, Locate, Fit, route preview and walking to the logging winch.

## Seasonal checks

After the build, run node tests/vista.mjs to capture the title, readable HUD, journal, search result, overview and five controlled lighting scenarios. The browser checks the selected water pump and reports console errors. The season and weather screenshots use review fixtures rather than a continuous playthrough. Use npm run verify for campaign coverage.

## Convoy
Run npm run verify for the 30 calls, 60 staged interactions with mid-task reloads, three flare outcomes and a separate 30-night run. The route test supplies resources and disables the pursuer. Run node tests/convoy-play.mjs after building for the opening battery, a staged second-day escort and a prepared final-day flare in Chrome. These scenarios use accelerated time.
