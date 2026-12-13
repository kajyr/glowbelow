# Tasks

## 1. Floors, hole and camera

- [x] 1.1 Add a second floor under the first (`under`, `seabedAt(world, x, y)`) in `src/game/collision.ts` and move every user over (`level.ts`, `clearance.ts`, `sparkleField.ts`, `follower.ts`, `debug.ts`); verify all existing tests pass and new ones cover a point above, inside and below a hole
- [x] 1.2 Write `placeHole` (own random stream, width ladder, plants and starfish slid to the rim) and its tests; verify over 4,000 seeds that a hole always fits, is clear of cave, arch, rocks and start, and that plant and starfish counts and ids match home without the hole
- [x] 1.3 Cut home's seabed at the hole in the render, add rim rocks, rising bubbles and the faint glow from below; verify in the browser on five seeds that no gap or floating edge shows
- [x] 1.4 Make the camera's lower limit follow the squid (`cameraRig.ts`), with the limit as a tested pure function; verify the view along home's seabed is unchanged and lowers smoothly at the hole

## 2. The abyss zone

- [x] 2.1 Write `src/levels/abyss.ts` (recipe, layout, rules, retries: seabed, rocks, garden spots, bigfin and creature spots, trail, rings, starfish); verify Vitest tests over hundreds of seeds pass the usual and the abyss rules
- [x] 2.2 Add the zone to `assembleWorld.ts` and `world.ts` (offset, passage, blocks, entry, bounds, ids) and its sparkle region; verify tests: swim from home's start to the abyss floor and back, a continued game starts inside it, the giant squid's rides are unchanged, and world generation stays under 30 ms in Node
- [x] 2.3 Add `abyssness`, the two deep mood stops, ambient and fog, with tests in `mood.test.ts`; verify in the browser that the way down darkens smoothly and Whale fall, home and Twilight look as before
- [ ] 2.4 Add the deep ambient layer (`synth.setAbyss`); verify by listening on the way down and back up

## 3. Light circles

- [x] 3.1 Write `src/game/abyssLight.ts` and `TUNING.abyss` with tests: nothing outside the abyss, swarm radius grows with groups, one group smaller and five larger than the squid's circle; verify `npm test`
- [x] 3.2 Feed the circles to `LocalLights` as priority lights from `main.ts`; verify in the browser alone, with dumbo, with 1 and 5 groups: each adds light, nothing flickers, circles fade out in the passage

## 4. Garden

- [x] 4.1 Write `tools/make_sea_pen.py`, `tools/make_glass_sponge.py` and `tools/make_bamboo_coral.py`; verify in `tools/viewer.html` that each reads well and stays under 400 triangles
- [x] 4.2 Draw the garden with the dark-aware material, add the `abyss-plant` glow kind (bloom, note, stay lit, wiggle) and the one-time celebration; verify in the browser that the fully lit abyss is still dark between the pools
- [x] 4.3 Save and restore lit garden things; verify tests: round trip, and an existing version 2 save keeps all its lit home plants

## 5. Bigfin squid

- [x] 5.1 Write `tools/make_bigfin_squid.py` (body, fins, ten two-part arms, arm lights) and `artwork/friends/bigfin-squid.svg`; verify in the viewer that it looks friendly, about 800 triangles
- [x] 5.2 Write `src/game/bigfin.ts` with tests: found by small and big pulses, once; drifts after the squid slower than it swims; never enters the hole or leaves the abyss, waits below the hole while the squid is away and follows again when it returns; restored as found; verify `npm test`
- [x] 5.3 Write its view (lights only, waking, drifting, arms swaying aside) and sound, and its light circle; verify each `bigfin-squid` scenario in the browser

## 6. Abyss creatures

- [x] 6.1 Write `tools/make_anglerfish.py`, `tools/make_sea_pig.py`, `tools/make_gulper_eel.py` and their drawings in `artwork/creatures/`; verify in the viewer: round, smiling, no sharp teeth, about 500 triangles each
- [x] 6.2 Write `src/game/abyssCreatures.ts` with tests: paths stay in open water or on the seabed, a pulse starts the reaction, the first one reports a meeting; verify `npm test`
- [x] 6.3 Write their views and sounds (lamp and blink, hop, balloon); verify each `abyss-creatures` scenario in the browser

## 7. Friends' pointing and the album

- [x] 7.1 Add the abyss case to `dumboTargets` and use the same filtered list for the swarm's arrow; verify tests: garden first, then the hidden bigfin squid, then a spin, and never through home's floor
- [x] 7.2 Add the four stamps (types, order, sounds, names and fun facts in `en.json`) and the abyss starfish strip; verify `album.test.ts` and `facts.test.ts`, and that found and not-found stamps show correctly
- [x] 7.3 Fit the twelve-stamp page; verify at 640 × 320, 1280 × 800 and a laptop size that nothing is cut off and the colour dots are still 64 px

## 8. Integration checks

- [x] 8.1 Run `npm test`, `npm run build`, `npm run build:itch` and `npm run build:app`, and load the abyss with the network off; verify all pass and the new models are in the offline files
- [ ] 8.2 Measure on the Lenovo Tab M11: dumbo, full swarm, bigfin squid and a big glow in the abyss; verify 57 fps or more on average, or record the numbers and cut garden lights
- [ ] 8.3 Play home → hole → whole abyss → back on the tablet at half brightness, with the child if possible; verify nothing gets stuck, outlines are visible and nothing frightens
- [x] 8.4 Update `GAME_DESIGN.md` (first-version zones and shape, friends, creatures) and the screenshots and text in `docs/itch/description.md` and `docs/play/listing.md`; verify they match the game

## 9. Dev blog

- [x] 9.1 Write `docs/itch/devlog/YYYY-MM-DD-the-abyss.md`: title, short what's-new, one screenshot alone in the dark and one with friends saved next to it, what's next; verify the file and images exist

## Workflow follow-up

- Build `smooth-glow` first if possible: it makes room for the extra lights
- Archive `abyss`, then release with `just release` and the Android steps in `AGENTS.md`
