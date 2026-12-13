# Spec Delta

## ADDED Requirements

### Requirement: The abyss follows its recipe
The abyss SHALL be generated from the world's seed and SHALL always contain: a seabed, rocks, the garden, one bigfin squid, one anglerfish, one sea pig, one gulper eel, five starfish, one bubble-ring chain and a sparkle trail from the hole to the bigfin squid.

#### Scenario: Nothing missing
- **WHEN** the abyss is generated from any seed
- **THEN** it has everything its recipe lists

### Requirement: Abyss layout rules
On top of the usual layout rules, every generated abyss SHALL keep the water below the hole free of rocks, let a small glow pulse reach every garden thing from comfortable water, and give the bigfin squid enough open water for its full height.

#### Scenario: Reachable garden
- **WHEN** any generated abyss is checked
- **THEN** every sea pen and sponge can be lit with a small pulse

#### Scenario: Clear way in
- **WHEN** any generated world is checked
- **THEN** the squid can swim from home's start spot to the bottom of the abyss and back through comfortable gaps
