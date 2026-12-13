# Spec Delta

## ADDED Requirements

### Requirement: Dumbo lights the abyss
While following the squid in the abyss, dumbo SHALL light a warm, limited circle around itself, about as large as the squid's own. The circle SHALL fade in on the way down and out on the way up.

#### Scenario: Two circles
- **WHEN** dumbo is with the squid in the abyss
- **THEN** there are two soft circles of light, the squid's and dumbo's warm one

#### Scenario: Gathering as a scout
- **WHEN** the squid rests and dumbo swims off to gather sparkles in the abyss
- **THEN** dumbo's light moves with it and shows what is there

### Requirement: Dumbo points in the abyss
In the abyss, dumbo SHALL point only at things in the abyss: the nearest unlit garden thing, then the bigfin squid if it has not been found, and then do a happy spin. In every other zone dumbo SHALL NOT point at things in the abyss.

#### Scenario: Unlit garden
- **WHEN** the squid hovers still in the abyss and some sea pens are unlit
- **THEN** dumbo points at the nearest unlit garden thing

#### Scenario: Friend still hidden
- **WHEN** the whole garden is lit and the bigfin squid has not been found
- **THEN** dumbo points toward the bigfin squid

#### Scenario: Not through the floor
- **WHEN** the squid hovers still just above home's seabed with abyss things unlit below
- **THEN** dumbo does not point at them
