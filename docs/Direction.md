# Approved direction · 1.0.0

One 45° yaw, 33° downward pitch orthographic view. All 26 tiles across the baseline width stay the same size. Movement derives from yaw. Positive Z points toward the porch. Original block models, planked floors, warm wood, muted green, a low directional sun and a cutaway roof define Wren. Sun shadows use an orthographic depth pass. At a 16:9 aspect the standing silhouette targets 10.7% of height. The material pass adds mottling. A non-shadowing hemisphere fill and kitchen practical keep surfaces legible. See the private comparison in .qa/compare.jpg on the production machine. Trailer frames are excluded from releases.

---

<details>
<summary>Perspective experiment · superseded</summary>

# The first watch · 14 December

Follow the walker over the right shoulder. Keep the cottage diagonal during the idle reveal. Leave the floor plan intact. Amber on oxidized green marks the refuge, cold fluorescent light marks the pump and the rest of the road falls into blue shadow. The wrist is the only travelling light. Use the wall clocks and shortwave dials to show the state of the day.

The supplied 77-second reference was decoded end to end and reviewed at one-second intervals. The close approach widens between 0 and 9 seconds. Hard local pools and reflections organize the night between 16 and 24 seconds. The rooms open during 25 to 31 seconds. The railway chase turns broadside at 39 to 42 seconds. The moving beam, fog and warm doors at 55 to 67 seconds make the road readable. The player's requested continuous camera and minimal interface take precedence over the clip's montage, overhead shots and inventory screens. No reference assets, voices or story appear in the build.

The notes below describe the earlier overhead release.

# Alder Vale • first playable

Keep an isolated railway cottage through a turn of seasons. Start on a rainy evening with lights on. Learn one circuit from pantry to kitchen, then cross the garden to look for seeds and supplies. Trade daylight and comfort for distance. Recover at home and spend surplus on restoration. No terminal failure. The long goal is a home that keeps functioning through a bad night, with the player's choices visible in it.

## Art bible and viewing log
A = post-apploytic game (720×900, 43.27 s), B = post (1280×720, 96.53 s), both 30 fps. Internal boards in ../boards, sampled at 4 Hz via FFmpeg, then PIL downsampled RGB differences (sum of channel means >70 for candidate cuts, including flashes). Timestamps in seconds. No source pixels or audio in the game.

* A 0–6.75, B 0–10. Warm doors and green canopy divide the forecourt. Dark blue edge vegetation is almost a silhouette. Wet pavement gives broken reflections, light falls off within a few metres. At B 5, 6 and 6.5 roof remains, by 7 it and the two nearest walls disappear. Shelves subdivide the lit square, leaving narrow aisles. B 10–12 view turns and roof returns. Moving light and quick steps provide scale. Small figure roughly half a storey tall. A 6.75–10 shows the roof again.
* A 10–13.75 and 17.75–22.25, B 18–28. Concrete landings, rails, restricted pools of white and green, black void beyond. Hard architectural edges against diffuse halos. The edit alternates movement and stillness.
* A 13.75–17.75, 28.5–30.75 and 39–43, B 34–37, 62–83. Wheat surrounds a moving dark figure, waist-high broken tops and furrows, traversed by long parallel rail lines. Faded reds, dust, graded haze and softened peripheral focus compress the silo yard. Repeated panel seams, poles, wire, stains and service paths convey scale.
* A 22–28 and 31–39, B 42–55 return to cool night, scattered debris around concentrated activity, rapid lights. B 91 title. A crops much of B's corner HUD, both retain a bottom strip. In first 24 seconds birds, broad rushing noise, distinct footfalls and metallic chimes give way to plucked music and a stronger beat. Wet surfaces are clearer than individual rain drops. Exact texture resolution, camera lens, weather simulation and shadow technique cannot be inferred.
* Original decisions: fixed orthographic diagonal about 32° above ground, metres, close portrait of the cottage, doorway cutaway, amber light over oxidized green siding, wheat gold, slate fog, procedural grain, quiet synthesized radio. Use ordinary work surfaces and keepsakes as landmarks. Keep interactions at arm's length, leave the centre clear.

## Decision 001
Windows, i7-13700HX, 24 logical processors, 16 GB, Intel UHD and RTX 5050 Laptop listed in registry, ~256 GB free D drive. Node 24, Python 3.12, FFmpeg, Git, Chrome available. Godot and Blender absent from PATH. [Godot Windows](https://godotengine.org/download/windows/) offers native Vulkan and separate export templates, attractive for a larger editor-led project. [Unity](https://docs.unity3d.com/6000.0/Documentation/Manual/system-requirements.html) would add editor provisioning and licensing setup. Choose [Three WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html) for controllable shaders, instancing and real depth, portable single-file distribution and deterministic simulation shared with Node tests. Trade native packaging and editor tools for custom collision, audio, materials and browser-managed storage. [Poly Haven](https://polyhaven.com/license) considered for surfaces. Original procedural art keeps grain scale and palette consistent without external downloads.

</details>
