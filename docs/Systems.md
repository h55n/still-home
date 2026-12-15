# Runtime · 1.0.0

Grid coordinates identify cells. Rendered centres add half a tile on both axes. The fixed camera and shared yaw transform live in src/render/isoCamera.ts. src/grid.js holds the collision map, turning, load and placement checks. The stool moved to G(3,6) to expose the exchange aisle. Interact with the foot of either bed on local row 4. Region doors are recorded in screenshots/gates/placement/doors.json.

src/sim.js owns hourly changes and legacy saves. The clock resolves every crossed hour. Neither graphics randomness nor a closed browser advances the saved seed. src/survival.js resolves timed actions and the watcher. src/household.js handles food, hauling, extra actions and treatment. src/missions.js consumes the content in src/stories.js and the tuning data. src/days.js handles the daily transitions and endings. View code receives state without owning story choices.

Keep the existing still-home.v1 storage key for both schemas and validate the previous slot before overwriting it. Old coordinates are retained in legacy and mapped relative to the cottage, with a nearest open tile fallback. The new format is forward migration only. The earlier build cannot resume a version 2 save.

---

<details>
<summary>Earlier simulation · superseded</summary>

# Current survival build

See [The first watch](Survival.md) for the current controls, simulation changes and rendering pipeline. The systems below document the earlier management build and its saved fields.

# Design and architecture • 0.1

## A season at Wren cottage
An unknown interruption left the railway silent. Someone kept the key. Small acts change a room, a shelf or a daily routine. A meal spends scarce water, and the same rain that replenishes the tank wears away the roof. Three local interiors contain supplies and stories. The baker's recipe unlocks the old loaf. The remaining meals are garden soup, garden salad, root hash, skillet cakes and winter stew. Grow carrot, kale and tomato. The range also makes tea and preserves.

Time starts at 18:20. The default day lasts 45 active minutes. Work and sleep advance the same hourly simulation while menus suspend real-time progression. Hydration falls by 50 points per active day at standard pressure. The saved random seed drives weather and event scheduling independently of graphics.

valley.js defines the three doors, shelter rating and radio bulletins. Vale Oil reports lights on the first evening. On day two a 15:00 warning precedes a 22:00 visit from the Hollow. Roof, cleanliness, grid, bracing and upgrades contribute to shelter condition. A charged charm increases resistance. A breach cools the room until sealed at the bench. Regular visits are spaced four or five days apart, frequent visits two or three, rare visits six or seven. Events end after day 30. hollow.js renders the approach and damage.

guard.js reports failed draws outside WebGL, blocks play and retries with increasing delay. A restored context or a manual retry triggers a fresh draw. The live weather layer excludes roofs and the camera's view into cutaways. The lens uses a wider sharp area around the player.

## Runtime
main.js owns the frame, placement preview, keyboard state, site selection and axis-separated collision substeps. sim.js owns the versioned plain object. tick processes every crossed hour, including overnight and accelerated time. actions returns the available commands for a panel and their costs. ui.js presents them and recomputes options after each choice. Save serializes to one localStorage value, retaining the prior validated value under a second key. Loading rejects incompatible versions and tries the backup. The two writes are independent.

view.js builds an orthographic scene with hemisphere and directional lighting, local pools, soft shadows, distance fog and precipitation. kit.js groups static meshes into geometry and material instances using world matrices and instance colours. Moving, painted and damaged pieces keep separate transforms. land.js draws terrain textures and batches wind-displaced cutout cards. house.js separates base, cutaway and exterior layers. garden.js regenerates bed meshes on crop changes. person.js drives articulated gait, keepsakes.js drives Pip and the gallery. audio.js creates filtered noise and oscillators following the first interaction. Indoor damping, direction and distance change the mix.

esbuild bundles ES modules and CSS into the HTML without runtime imports. No backend. The #review fragment exposes scene state for tests only. Tests use an isolated profile. The Windows release archive contains the source and playable bundle together.

## Earlier rendering revision • 13 December 2026
The projection, player pose coordinates and HUD anchors are unchanged. The renderer applies ACES at 1.1 exposure and sRGB output exactly once at the end of the HDR pipeline. Three EffectComposer runs a world pass, 0.25 m screen-space contact occlusion, threshold 0.85 bloom, player-focused depth of field, then tone mapping, vignette and animated grain. lens.js uses linear orthographic depth and a mip-filtered blur pyramid. Static geometry is cached with a guard band. Camera translations adjust the colour sampling position and depth analytically. The live layer includes the walker, cat, pond, weather and placement preview. Crossing a boundary, zooming or changing scene state regenerates the static image.

lighting.js creates a RoomEnvironment PMREM and cool directional fill. Point-light shadow maps use 1024 px faces, cached between scene changes. Nine shadow slots cover all original window and fixture positions on the visible side of the cutaway. Player lamps have priority over back windows inside. The original house has no fireplace. surfaces.js generates grain, normals, roughness, metal masks and pond ripples. weather.js runs 8,000 seeded instances on the GPU with streak tilt, roof and deck spray and ground mist. The HUD uses embedded IBM Plex Sans Latin and tabular digits. No network requests are required.

## Graphics batch one
The scene cache still stores the stationary world. A separate depth camera projects the animated walker's current geometry. The live pass uses the primary directional source or a nearby elevated bulb for its shadow and adds the pack lamp in world space to cached surfaces. ACES, the vignette and grain follow a native-resolution focus pass with peripheral blur beginning beyond 7.5 metres. The old filtered pyramid has been removed. The source window excludes precipitation in revealed rooms, suppresses foreground streaks projected over the cutaway and clips below the porch canopy.

domestic.js drives the cottage hinge, curtains, runnels, range, steam and dial. The heater controls the new range fire. Outdoor rain gain goes to zero inside any accessible room. Roof and glass channels take over. The snow low-pass applies to environmental and effects audio, leaving interface and music independent.

Static lighting uses nine shadow slots. The three strongest local slots near the walker also light the dynamic layer. The actor keeps its standard material, while curtains and other matte moving surfaces use diffuse shading. The contact pass compares stationary depth with current depth so the moving character does not receive its own projected shadow. A second channel stores the dynamic pack-light contribution. The full-size resolve combines this with the scene and bloom.

</details>
