# Spec Delta

## Purpose

Three gentle deep-sea animals live in the abyss, each half hidden by the dark and each with a small surprise when the squid glows near it.

## ADDED Requirements

### Requirement: Anglerfish
One anglerfish SHALL drift slowly in the abyss. Away from other light, only its small warm lamp SHALL show. A glow pulse reaching it SHALL light it up for a few seconds: a plump, round, smiling fish that blinks shyly while its lamp brightens. It SHALL have no visible sharp teeth.

#### Scenario: Who holds the lamp?
- **WHEN** a pulse reaches the small warm light
- **THEN** the round anglerfish behind it is shown, smiles and blinks, then slowly fades back into the dark

### Requirement: Sea pig
One sea pig SHALL plod back and forth along a stretch of the abyss seabed on its stubby legs. A glow pulse reaching it SHALL make it stop, wiggle its feelers and give a small hop before walking on.

#### Scenario: Hello
- **WHEN** a pulse reaches the sea pig
- **THEN** it stops, hops and continues its walk

### Requirement: Gulper eel
One gulper eel SHALL swim slowly along a path in open water. A glow pulse reaching it SHALL make it puff up its head softly into a round balloon, hold it for a moment, and deflate with a funny soft sound. It SHALL never swallow or chase anything.

#### Scenario: Balloon
- **WHEN** a pulse reaches the gulper eel
- **THEN** it puffs up over about a second, holds, deflates and swims on

### Requirement: Creatures never block or push
The three creatures SHALL not be solid: the squid passes in front of them freely, and they SHALL keep to open water or the seabed without entering rocks.

#### Scenario: Swimming past
- **WHEN** the squid swims through a creature
- **THEN** neither is pushed or stopped

### Requirement: Stamps on first meeting
The first glow pulse to reach each creature SHALL send its stamp flying to the album button. Later ones SHALL only repeat the reaction.

#### Scenario: First and second glow
- **WHEN** the squid glows at the sea pig twice
- **THEN** its stamp flies the first time only, and it hops both times
