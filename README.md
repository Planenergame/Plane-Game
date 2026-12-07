# Sky Duel — code split by purpose

Your single 5,000-line `index.html` is now **82 small JavaScript files + 7 CSS files**, each named for what it does.
**No game logic was changed.** Every piece of code was moved as-is (each file header says which original lines it came from).

## Put it in your repository
1. Upload everything in this folder to the root of your repo (keep the `css/` and `js/` folders).
2. Let the new `index.html` replace the old one. (A byte-for-byte copy of your old file is in `_original/`, in case you want to go back.)

## Today's focus: gameplay mechanics
`js/gameplay/mechanics-fixes.js` is the one part worked on today. It loads last and contains 20 fixes (listed at the top of that file).
Every fix has an on/off switch: set `window.SKYDUEL_FIX_CONFIG = { airbrake:false }` before it loads, or type `SKYDUEL_FIX.disable()` in the browser console to go back to the original behaviour. To drop it entirely, delete its `<script>` line from `index.html`.

## How the files fit together
They are plain scripts (not modules), so they share one global scope exactly like the old single file. That means **load order matters**: a file may only use things defined in files above it in `index.html`.
I worked the order out by analysing which statements run at load time, and checked it by loading the old and new versions side by side (same 245 values, same menu handlers, same key listeners).
If you add a file, add its `<script>` tag in the right place and keep new code in the file that matches its purpose.

`js/_archive/superseded-duplicates.js` is **not loaded**. Your original script defined 16 functions twice or three times; JavaScript only ever used the last copy, so the earlier copies were dead code. They are kept there untouched.

## Load order and purpose

**core — shared basics**

1. `js/core/helpers.js` — Tiny shared helpers: $ (getElementById), clamp, rnd, and the V / Q shortcuts for THREE.Vector3 / Quaternion.
2. `js/core/settings-defaults.js` — The SETTINGS object (graphics, render distance, sensitivity, volume, sfx) plus the FOV / invert-Y / show-FPS defaults.

**audio**

3. `js/audio/sound-engine.js` — Procedural Web Audio engine (SFX): engine/wind loops, guns, missiles, bombs, explosions, UI clicks, lock tone.

**data — aircraft, difficulty, palettes**

4. `js/data/aircraft-definitions.js` — DEF: stats, weapons and descriptions of every flyable aircraft (Catalina, Wildcat, Tomcat, Hornet, A-10, B-2, ...).
5. `js/data/livery-patterns.js` — DESIGN_PATTERNS: the paint patterns offered in the hangar.
6. `js/data/player-loadout-state.js` — Player choices kept in memory: crosshair, selected plane/design/insignia, custom colours, bomb-sight toggle.
7. `js/data/difficulty-levels.js` — DIFFS: Easy / Medium / Hard / Ace base tuning (lock range, missile turn rate, bullet assist, ...).
8. `js/data/team-palette.js` — PAL: the eight team colours used for AI aircraft and the capture zone.
10. `js/data/aircraft-realism.js` — Maps each aircraft style to realistic speed / stall / scale numbers and rescales turn rates (also sets spd0).
11. `js/data/difficulty-ai-tuning.js` — Extra per-difficulty AI numbers (reaction, aim, evade, missiles, HP/damage scaling) and the air-race AI numbers.

**world — maps, terrain, cities, airports, bases**

9. `js/world/terrain-noise.js` — Noise helpers used by terrain: fbm, hash2, islandField, smoothstep (_ss), ridged, value-noise vn / fbmv.
12. `js/world/airports.js` — AIRPORTS list and airportHeight(): where the runways are and how high they sit.
13. `js/world/maps.js` — MAPS (the 7 base maps: sky, fog, water, height function, colours), the current map and the ground-height function H().
17. `js/world/city-textures.js` — Procedural window texture used by city buildings (makeCityBuildingTexture / cityTex).
18. `js/world/airport-builder.js` — buildAirports(): runways, lights, hangars and towers.
19. `js/world/landmarks.js` — buildLandmarks(): the world-tour landmarks (monuments, bridges, towers, ...).
24. `js/world/map-overrides.js` — Later map refinements layered over MAPS in their original order: biomes, canyon, highlands, archipelago, alpine, sea, space, snow, landscape redesign.
25. `js/world/ships-and-carriers.js` — makeCarrier / makeShip / makeBaseCompound models, findLand() and spawnShip().
26. `js/world/team-bases.js` — spawnTeamBases(): puts the two team bases (or carriers / space capitals) into Base War.
27. `js/world/sea-decor.js` — buildSeaDecor(): decorative carriers and ships on the Pacific Fleet map.
40. `js/world/city-planning-and-forests.js` — Town planning, city relocation, forest masks, road texture and buildCitiesAndForests().
41. `js/world/terrain-material-and-painting.js` — Terrain colouring (paintTerrain), terrain shader material, detail textures and horizon mesh.
42. `js/world/environment-builder.js` — buildEnvironment(): builds terrain, water, sky, scenery and landmarks for the chosen map / mode.
59. `js/world/ground-bases.js` — spawnGroundBase(): destroyable ground bases for Strike / Free Roam / Tutorial.

**render — renderer, sky, water, weather, lighting**

14. `js/render/renderer-scene-camera.js` — WebGL renderer, the scene S, camera, sun / hemisphere / rim / hangar lights and shadow setup.
15. `js/render/hangar-stage.js` — The glowing pad (rings) the aircraft preview sits on in the hangar.
16. `js/render/world-groups.js` — Scene groups for terrain, water, clouds, landmarks, scenery, airports + the city-collider list.
20. `js/render/sky-and-atmosphere.js` — Sky dome shader, time-of-day (TODS) and weather (WXS) presets, applyAtmosphere().
21. `js/render/clouds-and-weather.js` — Cloud puffs, rain/snow particles and updateWeather() (storms, lightning flashes).
22. `js/render/environment-lighting.js` — Hangar background colour, environment-map intensity and the environment map itself.
23. `js/render/water.js` — Wave shader, water uniforms, water material and the shore depth texture.
36. `js/render/far-terrain-and-ambient.js` — Far-terrain meshes, worldLim() (map edge) and the ambient light used in space.
43. `js/render/graphics-quality.js` — applyGraphicsSettings(): shadows, pixel ratio and fog for Low / Medium / High / Ultra.

**controls — keys, gamepad, input**

28. `js/controls/keybindings.js` — Key map (KB_DEF / KB_TWO / KB), saved bindings, the key-rebind list in settings and the keyboard-layout switch.
38. `js/controls/flight-assist.js` — assistInput(): precision (Shift) mode, auto-coordinated rudder and auto-level.
65. `js/controls/player-input.js` — pInput(): turns keys / gamepad into pitch-roll-yaw-throttle, plus lock auto-aim.
78. `js/controls/keyboard-and-gamepad.js` — Key state K, keydown / keyup handlers (lock, gear, missile, bomb, zoom, camera, Esc pause).

**ui — menus and screens**

29. `js/ui/settings-menu.js` — Settings modal wiring: FOV, invert pitch, FPS counter, graphics quality, render distance, sensitivity, volume, sound toggle.
30. `js/ui/hangar-panels.js` — The HIDE PANELS button of the hangar.
49. `js/ui/hangar-aircraft-picker.js` — The aircraft card grid in the hangar.
50. `js/ui/hangar-livery-picker.js` — Paint pattern buttons, the 3 colour pickers and the insignia dropdown.
51. `js/ui/hangar-preview.js` — The rotating hangar aircraft preview, its stat bars and the first preview build.
52. `js/ui/crosshair-picker.js` — Crosshair style and colour picker.
53. `js/ui/setup-screen-wiring.js` — Map / mode / time / weather selectors that rebuild the environment.
61. `js/ui/toasts-and-killfeed.js` — msg() on-screen toast and feed() kill feed.
75. `js/ui/screen-flow-and-title.js` — showScreen() and the animated title screen artwork.
76. `js/ui/menu-keyboard-navigation.js` — Arrow / Enter / Esc navigation through menus and the showScreen() focus wrapper.
77. `js/ui/hangar-preview-controls.js` — Mouse drag / wheel to rotate and zoom the hangar preview.
81. `js/ui/menu-button-wiring.js` — Click handlers for title / mode / setup / difficulty screens and launching.

**space — Deep Space mode**

31. `js/space/space-ships-data.js` — SHIPS (X-Wing, TIE, Falcon ...), missile counts for them and the laser materials.
32. `js/space/space-ship-selection.js` — shipFor() and reskin(): which space ship a team gets and swapping a pilot into it.
33. `js/space/space-environment.js` — Deep Space scenery, asteroid field movement / collision (astUpd) and asteroid avoidance for AI.
34. `js/space/stations-and-capitals.js` — makeCapital() capital ships and spawnStation() enemy stations for Deep Space.
37. `js/space/space-ship-models.js` — Procedural textures and 3D models for space ships (hull panels, TIE panels, detail pass).

**modes — Air Race, Flight School**

35. `js/modes/air-race.js` — Air Race mode: ring course, spawning at checkpoints, race update / ranking and the race AI.
69. `js/modes/flight-school-tutorial.js` — Flight School steps (TUT) and tutUpd().

**combat — weapons, targeting, bombs, damage**

39. `js/combat/targeting.js` — Radar targeting: pick(), chooseTarget() for AI, cycleTarget() (Tab) and lockOn() lead-aim solution.
63. `js/combat/weapons-and-damage.js` — Guns, guided missiles and hit(): damage sections, leaks, fires, wing loss.
66. `js/combat/bombing.js` — predictBombImpact(): the CCIP bomb-sight prediction.
68. `js/combat/ground-target-damage.js` — hitTarget(): damage to bases and ships from bullets and bombs.

**aircraft — 3D models, skins, decals**

44. `js/aircraft/livery-textures.js` — makeAircraftMaps(): generates each aircraft's skin textures from the 3 chosen colours and pattern.
45. `js/aircraft/insignia-and-decals.js` — National insignia list / textures and addDecals() (markings on the aircraft).
46. `js/aircraft/model-parts.js` — Reusable 3D parts: fuselage, wings, canopy, missile, propeller, jet nozzle, landing gear.
47. `js/aircraft/cockpit-model.js` — buildRealisticCockpit(): the 3D first-person cockpit (dash, stick, throttle).
48. `js/aircraft/aircraft-model-builder.js` — model(): assembles every aircraft type from the parts.

**fx — particles and explosions**

54. `js/fx/particles-and-explosions.js` — Bullet pool, particle pool, puff(), boom() and updFx().

**game — state, spawning, rules, update, loop**

55. `js/game/game-state.js` — The G state object, camera-mode / zoom variables and the objs list.
57. `js/game/aircraft-spawning.js` — reset() (spawn / respawn), mk() (create an aircraft) and cleanup().
58. `js/game/sortie-loading-and-exit.js` — Loading screen, watchdog, return-to-hangar and launchWithLoading().
60. `js/game/sortie-start.js` — start(): creates the match - planes, mode objects, zone, targets, messages.
62. `js/game/scoring-and-match-rules.js` — kill(), check() (win conditions) and end().
70. `js/game/simulation-update.js` — update(): one simulation tick - planes, collisions, bullets, missiles, bombs, zone.
74. `js/game/main-loop.js` — loop(): the per-frame loop (update, camera, render, HUD).

**camera**

56. `js/camera/chase-and-cockpit-camera.js` — Zoom toggle and camUpd(): chase / far / cockpit / free-look cameras.

**ai**

64. `js/ai/dogfight-ai.js` — brain(): AI dogfighting, evasion, bombing runs, terrain avoidance.

**flight — the flight model**

67. `js/flight/flight-physics-and-landing.js` — step(): the flight model - control, speed, stall, G-forces, landing, crashes, fuel, guns, bombs.

**hud — on-screen displays**

71. `js/hud/crosshair.js` — drawCrosshair(): the crosshair styles.
72. `js/hud/cockpit-hud.js` — drawCockpitHUD(): the cockpit gauges overlay.
73. `js/hud/flight-hud.js` — hud(): speed, altitude, radar, lock boxes, warnings, scoreboard, kill feed.
79. `js/hud/canvas-setup.js` — HUD canvas, window resize handling.
80. `js/hud/radar.js` — Radar range setting and drawRadar() (+ the Y key to change range).

**start-up**

82. `js/main.js` — Bootstrap: starts the render loop.

**gameplay — today's focus**

83. `js/gameplay/mechanics-fixes.js` — 20 mechanics fixes layered on top (see file header).

## CSS (loaded in this order)

- `css/base-glass-ui.css` — colour variables, panels, buttons, plane cards
- `css/hud-zoom-button.css` — in-flight zoom button
- `css/overlays-and-modals.css` — loading screen, pause and settings windows
- `css/cockpit-theme.css` — cockpit-style overrides
- `css/hangar-ui.css` — hangar layout
- `css/screen-flow.css` — title / mode / setup / difficulty screens
- `css/panel-sizing-and-keybinding-ui.css` — panel widths, key-binding rows, focus outline

## One thing to know about the mechanics file
It replaces the game's `update()`, `step()`, `hit()`, `kill()`, `fire()`, `reset()`, `start()`, `cleanup()`, `end()` and `pInput()` at run time. If you later edit one of those in its original file, the patched version still runs instead, so either switch the matching fix off or move the change into `mechanics-fixes.js`.
