# Spec Delta

## ADDED Requirements

### Requirement: The swarm lights the abyss
In the abyss, the swarm SHALL light a soft blue, limited circle around itself that grows with each group that joined, from clearly smaller than the squid's with one group to clearly larger with all five. It SHALL fade in on the way down and out on the way up.

#### Scenario: One group
- **WHEN** one group has joined and the squid is in the abyss
- **THEN** the swarm lights a small circle around itself

#### Scenario: Full swarm
- **WHEN** all five groups have joined and the squid is in the abyss
- **THEN** the swarm's circle is clearly larger than the squid's own

### Requirement: The swarm's arrow stays in its zone
The swarm's arrow SHALL point at abyss things only while the squid is in the abyss, and only at abyss things there.

#### Scenario: Arrow in the abyss
- **WHEN** one group has joined and the squid hovers still in the abyss with garden things unlit
- **THEN** the arrow points at the nearest unlit garden thing in the abyss
