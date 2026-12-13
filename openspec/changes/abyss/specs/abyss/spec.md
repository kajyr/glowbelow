# Spec Delta

## Purpose

The abyss is the deepest and darkest zone, below Midnight home: a calm place seen only in the pools of light that the squid, its friends and the glowing garden make.

## ADDED Requirements

### Requirement: Abyss layout
The abyss SHALL be about 4 screens wide and 3 screens tall, directly below Midnight home and joined to it by the hole in home's seabed. It SHALL have a seabed along the bottom, rocks to swim around, and solid rock on every other side. Every part SHALL be reachable by simple swimming, with no maze and nothing locked.

#### Scenario: Different worlds
- **WHEN** two games are started with different seeds
- **THEN** both have the same kinds of things in the abyss, placed differently

#### Scenario: Swimming back up
- **WHEN** the squid swims up into the hole from the abyss
- **THEN** it arrives in Midnight home without being turned back

### Requirement: Darker than every other zone
The abyss SHALL be clearly darker than Midnight home at its darkest. Rocks, the seabed and creatures away from any light SHALL be only faint shapes, never pure black. The water SHALL shift smoothly from home's navy to near-black blue on the way down.

#### Scenario: First look
- **WHEN** the squid first enters the abyss alone
- **THEN** it sees its near surroundings in its own small light, faint outlines beyond, and points of light further off

#### Scenario: Way down
- **WHEN** the squid swims down through the hole
- **THEN** the water darkens gradually, with no sudden change

### Requirement: Light comes from the squid and its friends
In the abyss the squid and each friend with it SHALL light a limited circle around themselves, showing rocks, garden and creatures inside it. The circles SHALL add up, so that more friends show more of the abyss. Light SHALL fade softly at its edge and follow its owner smoothly.

#### Scenario: More friends, more light
- **WHEN** the squid visits the abyss alone, and later with dumbo and the fireflies
- **THEN** a clearly larger part of the screen is lit the second time

#### Scenario: Without friends
- **WHEN** no friend has been found yet
- **THEN** the squid's own light is enough to swim around rocks and find its way

#### Scenario: Circles only in the abyss
- **WHEN** the squid and its friends return to Midnight home
- **THEN** the friends' circles of light fade away in the passage

### Requirement: Abyss garden
The abyss SHALL contain about 18 sea pens and glass sponges, spread so that there is one within about one screen of any spot near the seabed. One reached by a glow pulse SHALL light up with a short animation and a note and stay lit, making a small pool of light. Others SHALL give a small wiggle when reached again.

#### Scenario: Lighting a sponge
- **WHEN** a pulse reaches an unlit glass sponge
- **THEN** it lights up from the inside, plays a note and stays lit

### Requirement: The abyss stays dark
Lighting the garden SHALL brighten the water around each lit thing but SHALL NOT turn the whole zone bright: with everything lit, the spaces between SHALL still be dark enough for the friends' light to matter.

#### Scenario: Everything lit
- **WHEN** the whole garden is lit
- **THEN** the garden is a chain of glowing pools with dark water between them

### Requirement: Garden celebration
When the last thing in the abyss garden is lit, a wave of light SHALL run across the garden with a chord, once per world.

#### Scenario: Last one
- **WHEN** the final unlit sea pen or sponge lights up
- **THEN** a wave of light crosses the garden and a chord plays

### Requirement: Calm, never scary
The abyss SHALL feel like a cosy night: creatures round, smiling and slow, nothing chasing the squid, nothing appearing suddenly, nothing loud. There SHALL always be at least one point of light in view besides the squid.

#### Scenario: Sitting still in the dark
- **WHEN** the player does nothing for a minute anywhere in the abyss
- **THEN** nothing startling happens, and drifting sparkles or glowing things are in view

### Requirement: Abyss sound
The abyss SHALL have its own soft, very low ambient layer, blending in on the way down and out on the way up.

#### Scenario: Going down
- **WHEN** the squid swims from home into the abyss
- **THEN** the deep layer fades in under the music

### Requirement: Abyss extras
The abyss SHALL contain five starfish and one bubble-ring chain, behaving as defined in `starfish` and `bubble-rings`, and a sparkle trail leading from the hole toward the bigfin squid.

#### Scenario: Starfish strip
- **WHEN** the album is opened
- **THEN** it shows a strip for the abyss with five starfish
