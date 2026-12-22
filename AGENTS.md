# Production guide
Read README, HANDOFF and docs before changing balance or visuals. Use ES modules, metres, Y up, +Z toward porch. Keep indexed site names consistent between sim.actions, view and tests. Keep simulation pure apart from local storage adapters. Random numbers for weather and events must advance the saved seed, independent of graphics.

Split work by file. Simulation owner maintains src/sim.js and tests/sim.mjs. Scene owner maintains view, kit, land, village, house, garden, person and keepsakes. UI owner maintains ui and style. Integration owner maintains main, audio, tools and browser tests. Coordinate changes to state and keys before parallel edits. Build artifacts are generated.

Keep the diagonal cottage composition, modest human scale, muted greens and warm light. Compare the runtime to docs/Direction.md. Use only original or redistribution-cleared assets and update assets.json. Keep reference captures private. Do not add external requests to the runtime.

Run npm run verify and inspect screenshots. Recheck the recorded porch route after collision or control changes. Test backup compatibility when changing saves. Update documentation and package.ps1 when release contents change.
