# Still Home · Alder Vale

Open [the offline build](build/Still%20Home.html) from the same path as existing local saves. The [gate gallery](screenshots/gates/index.html) contains 208 captures. [Verification](docs/Verification.md) describes how each was obtained.

The approved changes are recorded at the top of the [plan](docs/Still-Home-Plan.md). The runtime uses block geometry, fixed orthographic projection and a shared yaw-relative direction function. The loop reaches dawn after the thirtieth watch. The continuous test reaches One Light, returns to the opening, and starts with no inherited equipment. The other two surviving endings and the loss were exercised from controlled late-game states.

## Known limitations

- The room and outdoor lighting are original interpretations. Most outbuildings share a cutaway shell with different dimensions, furniture and signs. The game uses a hemisphere fill alongside the low sun and a practical. The local reference comparison stays outside the package.
- Some story stages share work poses, paper, pins or delivery objects. Cart travel follows the player. Some discoveries, such as the drain and relay, set persistent flags and change props without a fully rerouted road or a separate broadcast schedule. The catalogue includes alternate assets and cues that are not used during ordinary play.
- Survival uses a contextual tool and storage system. There is no complete tool wear and replacement simulation, loose-item physics, or general-purpose building editor. The player can place structural pieces, but not every placed fixture duplicates its original interaction. Weather, exposure and growth are simulated. The five growth meshes and precipitation are stylised. Some stat values and action feedback rely on the HUD.
- Migration preserves day, household resources, garden, damage and previous coordinates. The new map relocates the actor to an open tile and the watcher to Vale Oil. Older placed decoration records are preserved as data without guaranteed matching geometry. Legacy builds cannot open schema 2.
- Browser checks use a local Windows Chrome install. The test driver advances simulation between rendered checkpoints. It does not run a thirty-day real-time soak. No independent first-time viewer has rated the map or the scene.
- Older capture scripts outside npm run verify and npm run record target prior rendering systems. The release evidence is under screenshots/gates. Runtime constants are still split between tuning.ts and the retained survival and simulation modules.

## Reproduction

Use Node 24, npm ci, then npm run verify. Run node tests/proofs.mjs with placement, atlas, missions, watch or endings as its argument for individual fixture runs. Run node tools/gallery.mjs to regenerate the evidence index. Use PowerShell 7 for package.ps1. The offline game needs no synthesis tools or development server.

---

<details>
<summary>Earlier survival handoff · superseded</summary>

# Survival build handoff

The playable file is build/Still Home.html. Launch and controls are in README.md. The current test commands are npm run verify and npm run record. Older browser harnesses outside that path refer to the retired title screen, cutaway, menus or render targets. Keep them with the historical measurements. The previous release archive is separate.

## Limits

- The world and characters are procedurally modelled. Motion uses articulated poses, foot anchors and reach targets. Ground and hand contact can drift on turns, quick reversals, oblique interactions or furniture. Generic reaches cover work, trade and gathering. There are no bespoke construction, cooking or exchange animations with another person.
- One Hollow pursues at the pumps. It steers around obstacles locally. It can get caught on complicated corners. The evening threat is a separate timed roof event. This is a repeating survival day. The older month progression and management features such as decorating, maps, journals, recipe selection and settings have no menus in this build. Existing placed objects and supplies persist.
- At ordinary shoulder distance the vertical framing varies with motion and camera clearance. Close walls and narrow doors can compress the camera. The side view uses the open road and pump approach. Reflections depend on visible geometry. Mist and the beam are approximations. Repeated vegetation cards, opaque window inserts, thin details and some hard shadow edges remain visible.
- Recorded speech is synthetic. Radio, Foley and music require an initial input. Keyboard prompts fade after a few seconds. Pause, restart and error output are screen elements. No separate health, map, inventory or objectives panel.
- Local storage uses one current and one previous valid slot. There is no cloud sync. Closing mid-action resumes the saved action. No controller, mobile or sustained frame-rate guarantee. The reference footage and private comparison frames stay out of the release.

</details>
