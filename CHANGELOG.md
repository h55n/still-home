# Graphics and light - batch one

**Graphics test candidate.** The no-regression gate is still open. On the Intel UHD test system at 1080p, stationary frames averaged 18.92 ms compared with 18.48 ms before. Walking averaged 21.09 ms compared with 20.24 ms before. See [measurements](docs/Verification.md). The prior Still-Home-30-Days.zip remains the reference release.

- Replaced walker shadow planes with a projected pose, removed the circular foreground discard, lifted moonlit terrain and tightened focus.
- Added a pack lamp, working headlights, a radio dial, range fire, steam, moving curtains, door hinges and rain trails on glass.
- Extended the roof mask to the porch, separated indoor rain channels, muffled snowy exteriors and fixed invalid camera zoom on wheel input.
- Added screenshot, GPU rain coverage and audio graph checks. Preserved the simulation and save schema.

# 13 December 2026 - Thirty days in Alder Vale
- Added graphics recovery and simulation suspension, indoor precipitation masking and gentler focus falloff.
- Labelled all five needs, consolidated panels and counts, and added interface scale, contrast and independent difficulty options.
- Added local discoveries, radio bulletins, a single night threat, persistent damage and repairs. Limited the month to four interiors, three crops and six meals.
- Added browser playthrough, fault injection and screenshot evidence.

# 0.1.0 • First playable
- Added Wren cottage, seasonal growing, cooking, repairs, power and water, decorations, Pip and a six-place gallery.
- Added weather, four shelter incidents, spatial synthesized sound, local saves and backup recovery.
- Added controls, settings, waypoint map, journal, scenario captures and deterministic tests.
- Fixed cutaway floor artifacts, rain overlap, settings navigation, excess texture generation work and diagonal doorway drift during QA.

## Rendering pass • 13 December
- Added player-focused depth of field, SSAO, bloom, ACES, vignette and animated grain. Added procedural normals, PMREM reflections, soft fixture shadows, ripple normals, GPU precipitation and ground mist.
- Dressed the cottage with dishes, letters, books, workshop crates and textiles. Embedded IBM Plex Sans for the existing HUD.
- Added matched opening frames, a comparison and a moving 1080p performance sample.
