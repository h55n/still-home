# Survival implementation

The game opens into the world. Main handles site selection, inputs, camera-facing motion, collisions and local persistence. Survival supplies available actions and their contact timing. Sim owns hourly changes, seeded weather, recalls and validation. The renderer has no authority over resource costs or combat. A day takes 120 active minutes at standard speed. One second advances 12 game seconds. Standard thirst drain is 36 points per day. Legacy slots migrate on entry, retaining slower clocks.

At 07:00 the daily trade, pump and threat reset. At 15:00 the approaching lights warn of the 20:00 deadline. A fitting restores 40 roof points and uses eight energy. A missed defence takes 35 health, 32 roof points and up to one water portion. A pump run takes six energy and yields three portions at the cistern. Visiting the station office costs exposure to the pursuit. A safer fitting consumes a ration. The local save includes the action and its contact phase so reloads cannot repeat rewards.

The camera uses metres, Y up, positive Z out the porch. It starts 2.29 metres back, 1.64 above the floor, offset toward the right shoulder. A 0.72 metre eased push takes 0.8 seconds. Idle arcs reach 31.5 degrees after two seconds of motion. The lateral shot follows run direction at 9.7 metres subject to obstruction. The bed and sofa have dedicated targets. Roofed rooms retain all walls and share the same world as the road.

The renderer draws to an HDR depth target. A reduced resolution pass integrates torch scatter and reflects visible practicals on rain-wet asphalt and service concrete. Bloom, depth focus, chromatic separation, ACES, vignette and grain follow. Weather uses a separate visual sequence. Roof footprints reject drops and splashes independently of the player. Glass trails are attached to the windows.

The MP3 files are original lines rendered with eSpeak NG, filtered and compressed for radio playback. The build embeds the resulting sound, IBM Plex and Three.js. Neither the voice generator nor private material is distributed.
