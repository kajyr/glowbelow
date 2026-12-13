# Design

## Context

See `proposal.md` for why. What shapes the approach today:

- **One seabed height per x**: `CollisionWorld.floor` is a single line across the world (`floorAt(line, x)`), used by collisions, `Fields`, sparkles and followers. The abyss lies under home, so one x needs two floors
- **The world stops at home's seabed**: `map.bounds.minY` is -1 and the camera's lower limit is -1.2
- **Darkness only reaches the environment**: `uAmbient` and the local lights act on `envMaterial` (rocks, seabed). Creatures use plain materials under the global lights, so they are fully lit even in the dark
- **Saves hold ids by order** (`plant-12`): if home's generator output changes, `LAYOUT` must go up, and every player loses their lit plants
- 32 local lights at most, with the squid's and pulses first (`lightCulling.ts`)
- The reef already sits on a hole: solid blocks either side, seabed segments skipped there

Measured while planning (Node, this repo):

| Check | Result |
|---|---|
| Home layouts (4,000 seeds) with room for a 7.2-wide hole clear of every collider | 3,998 |
| The other 2, with a 6.2 or 5.2-wide hole | 2 |
| Home plants standing where a hole would be | about 1.5 on average |
| Whole-world generation today | about 14 ms |
| Giant squid ride search today | about 17 ms |

## Goals / Non-Goals

**Goals:**
- Home's generated layout unchanged, so `LAYOUT` and saves stay valid
- One mechanism for "lit only when light is near" that rocks, garden and abyss creatures share
- All abyss rules (light sizes, friend, creatures, floors) as tested pure logic

**Non-Goals:**
- Real three.js lights or shadows
- Changing how any other zone looks or is lit
- Friends that stay in their own zone (nautilus, cuttlefish, giant squid) visiting the abyss
- The Italian strings (`iteration-7-italian`) and recorded voices (`voice-recordings`)

## Decisions

### 1. World shape
- Zone `abyss`: 64 × 33 units, its top at y = -8 and its seabed at y = -41; solid rock between home's seabed and its top, so the hole is a short passage
- Centred on the hole, then shifted so it stays within x 6…122: always under home, never under Whale fall or the future Vent garden, so `whaleFallness` (which goes by x) never mixes in
- Own seed (`abyssSeed`), own generator `src/levels/abyss.ts` modelled on `whaleFall.ts`: recipe, layout, rules, retry
- Alternative: beside home, like Whale fall (rejected: the request is "below", and depth is what makes it dark)

### 2. The hole is cut after home is generated
- `placeHole(homeLayout)` picks the spot from its own random stream: clear of colliders up to y 3.5, at least 8 from the start, x 10…118
- It tries in order: width 7.2 with 2.6 spare each side, then 2.0, then 1.3; then width 6.2, then 5.2 (still two squid widths). A test covers 4,000 seeds
- Plants and starfish standing in the hole slide to its nearer rim; number, order and ids stay the same, so **no `LAYOUT` bump**
- If a seed ever has no spot, put a 5.2-wide hole in the widest gap and drop the seabed rock nearest to it; never reject the home seed, as that would change the player's world
- It also keeps clear of the cave and the arch as drawn, which are wider than their colliders. Over the same 4,000 seeds a hole always fits
- Drawing: the seabed segments crossing the hole are cut open (`seabedCut.ts`) from the front back to z -3.3, with a rim going down into the rock. The seabed behind stays whole, so the hole has a rock back wall and background rocks never float over it; half-sunk rocks dress the rim and the walls
- Alternative: make the hole part of home's generator (rejected: shifts its random stream, wipes lit plants in every live save)

### 3. Two floors, one under the other
- `CollisionWorld` keeps its `floor` and gets an optional `under`: `{ line, hole, below }`; `seabedAt(world, x, y)` picks the one that counts
  - the abyss floor for points lower than the middle of the rock slab, or over the hole
  - home's floor for everything else, so zones without a hole work exactly as before
- All users move to the (x, y) form: `collide`, `Fields`, `SparkleField`, `Follower`, `DumboBrain`, the debug overlay
- Followers only keep above a floor when they and their goal are over the same one; otherwise they swim through rock to catch up, as they already do between zones, and rise out of it without jumping
- Alternative: a general list of floor layers (rejected while building: there are only ever two)
- Alternative: model the abyss seabed as blocks and circles with no line (rejected: bumpy seabed collisions would differ from every other zone's)

### 4. Darkness
- `abyssness(y)`: 0 above y = -1, 1 below y = -10, smooth between; drives everything below
- Ambient: 0.24 and up in home → 0.07 in the abyss, plus at most 0.05 when the garden is fully lit. Tuning target: outlines just visible on the Tab M11 at half brightness
- Water and fog: `worldMood` gets two stops below home, down to about `#020817`; fog starts a little closer, so far rocks sink into the dark
- Bloom threshold stays as in home: only glowing parts bloom

### 5. Light circles
- Pure `src/game/abyssLight.ts`: given who is present, returns each circle's radius, colour and strength, scaled by `abyssness`
- Starting values, in `TUNING.abyss` (the screen is about 16 × 11 units):

| Owner | Radius | Colour |
|---|---|---|
| Squid | 2.8 → 3.6 | its glow colour |
| Dumbo | 3.4 | warm peach |
| Firefly swarm | 2.0 with 1 group … 5.0 with 5 | soft blue |
| Bigfin squid | 7 | pale lavender |
| Lit garden thing | 2.2 | its own colour |
| Anglerfish lamp | 1.2 | amber |

- All friend lights are `priority`, so they are never dropped for a garden light and never flicker. Squid, dumbo, swarm, bigfin squid and pulses make about 8 at most
- Soft edges (`edge` 0.05), drawn with the lights that exist already
- In open water there is nothing for a light to fall on, so each circle also gets one soft additive disc behind the play plane (`lightHalos.ts`): at most 4, no new render pass
- Alternative: a black overlay with holes (rejected: flat look, an extra full-screen pass on tablets that are already short of time)

### 6. Abyss creatures take the same darkness
- Bodies of the abyss's animals and garden use `envMaterial`, so they fade in as light reaches them; the lamp and the arm lights stay emissive. Until found, the bigfin squid's body gives back almost no light
- The squid, dumbo and fireflies keep their materials: the player always sees them clearly
- `envMaterial` is keyed by one shader program, so this adds no new shader

### 7. Bigfin squid
- Pure `src/game/bigfin.ts`, states `hidden` → `waking` → `drifting`
- Moves with the existing `Follower`, top speed 1.6 (the squid swims at 4.5), aiming 4 above and 3 to the side of the squid, kept inside the abyss's rectangle with room for its arms; the hole is outside that rectangle, so it can never swim up
- While the squid is in any other zone, its target is a waiting spot in the open water below the hole; it goes there at 4, as nobody sees it, so it is near the hole when the squid comes back
- Drawn behind the play plane (z about -1.5): never covers the squid, and passes behind rocks and the squid's path instead of through them
- `tools/make_bigfin_squid.py`: body, two fins and ten arms, each arm an upper and a lower part joined at the elbow, so code can sway them; about 800 triangles
- About 2.5 units of body and 7 of arms: tall enough to amaze, still fits the 11-unit screen
- Found state is its stamp in `found`, as with the giant squid

### 8. Three creatures, one small module
- `src/game/abyssCreatures.ts`: each has a path (loop or back and forth), a reaction timer and a pulse target; only the reaction differs, and that lives in the view
- Models about 500 triangles each: `make_anglerfish.py`, `make_sea_pig.py`, `make_gulper_eel.py`; head and throat are separate parts so the eel can puff up by scaling

### 9. Garden and friends' pointing
- Garden things are a new glow kind `abyss-plant` with ids `abyss-plant-N`; `PlantsView`'s logic is reused with the new models
- Home's plants keep their own list, so home's celebration and brightness are unaffected
- `dumboTargets` gets the abyss case, and filters abyss things out everywhere else; the swarm's arrow uses the same filtered list

### 10. Camera
- The lower limit becomes a function of the squid's position: home's seabed normally, easing down to the abyss floor as the squid is over the hole and below y 2, or already in the abyss
- The existing 14 units/s cap on camera speed smooths the change
- Alternative: always allow the lower limit (rejected: home would show half a screen of rock when swimming low)

### 11. Album
- Order follows the zones: home's three stamps (dumbo, starfish, phantom jelly), then bigfin squid, anglerfish, sea pig, gulper eel, then the rest as today
- 12 stamps, 5 strips and the dots must fit 640 × 320 CSS px: up to 700 px of height the strips and dots stand beside the grid instead of under it; dots stay at 64 px, names stay

## Risks / Trade-offs

- [A dark zone frightens a 6-year-old] → something always glows in view, creatures smile, reactions are slow; try it with the child before release and raise ambient if needed
- [Too dark on a tablet in a bright room] → tune on the Tab M11 at half brightness, not only on a laptop
- [Frame rate: more lights per pixel on the Tab M11] → build `smooth-glow` first; measure the full-swarm-plus-bigfin scene; if below 57 fps, cut the garden's lights per screen first
- [Floor layers touch collision everywhere] → land that step alone with existing tests unchanged and green, before any abyss content
- [The fireflies' circle is weak for players who skipped Twilight] → fine: a reason to come back, and nothing needs it
- [The hole is found by accident in the first minutes] → at least 8 units from the start and not a fall: the squid must steer down
- [`iteration-8` adds friends to the same album page] → its stamps add rows to the same grid; noted there when it is built

## Migration Plan

- No save format or `LAYOUT` bump: new ids join `lit` and `starfish`, new names join `found`, and `'abyss'` is a new value of `zone`
- Older saves simply have none of these
- Rollback: an older version of the game would refuse a save with the new stamp names and start fresh, so fix forward instead of going back
