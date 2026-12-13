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
