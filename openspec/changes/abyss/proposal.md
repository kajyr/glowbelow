# Proposal

## Why

The game's main idea is "light in the dark", but home is the deepest place and it soon fills with light. A truly dark zone below it gives the squid's glow, and the friends who carry light, a real job: the more friends come along, the more of the abyss you can see.

## What Changes

- **The abyss**: a new zone below Midnight home, reached by swimming down through a wide hole in home's seabed; about 4 screens wide and 3 tall, generated from the seed like the others
- **Darker than anywhere else**: rocks and creatures are only faint shapes until a light comes near. It stays dark even when everything is lit; lit things make small pools of light
- **Friends bring light**: in the abyss each friend lights a small circle around itself
  - the squid: its own small glow, as today
  - dumbo: a warm circle, so two pools of light instead of one
  - the firefly swarm: a circle that grows with every group that joined
- **Bigfin squid** (*Magnapinna*), the abyss's friend: small round body, big flapping fins, very long arms with bent "elbows". It hangs in the dark as a string of tiny lights; a glow wakes it, and from then on it drifts slowly after the squid inside the abyss like a floating chandelier, the biggest light down there. It never leaves the abyss: it can't swim up the hole, and waits below it until the squid comes back
- **Three abyss creatures**, each with an album stamp and a small reaction to a glow:
  - anglerfish: plump and shy, only its lamp shows at first
  - sea pig: a pink sea cucumber plodding along the seabed
  - gulper eel: puffs up like a balloon, then deflates
- **Abyss garden**: sea pens and glass sponges that light up and stay lit, plus bamboo coral as scenery
- Five starfish, one bubble-ring chain and sparkle trails, as in every zone
- Album grows from 8 to 12 stamps (4 × 3) and gets a fifth starfish strip
- Existing saves keep everything, lit home plants included

### Decisions made here (easy to change before building)

- The bigfin squid is a full friend (fun fact, helper ability), not just scenery
- No friend is needed to enter or explore: the squid's own glow is enough, friends make it easier and prettier
- "Never scary" wins over realism: round shapes, smiles, slow movement, no teeth, no sudden appearances
- Hot vents and tube worms are left out: they belong to the planned Vent garden (`iteration-8-later-friends-and-zones`)

## Capabilities

### New Capabilities

- `abyss`: the zone, its darkness, light carried by the squid and friends, its garden, mood and extras
- `bigfin-squid`: finding the bigfin squid and how it lights the way
- `abyss-creatures`: the anglerfish, the sea pig and the gulper eel

### Modified Capabilities

- `midnight-home`: a hole in the seabed leading down to the abyss (new requirement)
- `zone-generation`: an abyss recipe and its rules (new requirement)
- `zone-travel`: the camera rests on home's seabed except at the hole (modified "Camera works across zones")
- `dumbo-octopus`: dumbo lights the abyss and points at things there (new requirements)
- `firefly-squid`: the swarm lights the abyss (new requirement)
- `sticker-album`: twelve stamps (modified "One page of stamps" and "Sea creature stamps")
- `save-progress`: lit abyss things are saved, older saves upgrade (modified "What is saved")

## Impact

- Code: new generator `src/levels/abyss.ts`; layered floors in `src/game/collision.ts` (today there is one seabed height per x); `assembleWorld.ts`, `mood.ts`, `localLights.ts`, `cameraRig.ts`, `synth.ts`, `album.ts`, `main.ts`
- Models: seven new scripts in `tools/` and their `.glb` files, about 250 KB in all; four album drawings in `artwork/`
- Strings: four names and four fun facts in `en.json` (`iteration-7-italian` then has eight more to translate)
- Performance: more lights on screen; best built after `smooth-glow`, which makes room for them on the Tab M11
- Docs: `GAME_DESIGN.md` (world, friends), itch.io page, Play listing and store media
- Dev blog: a post about the abyss, with screenshots of it alone and with friends
- Release: one minor version, as for every iteration
