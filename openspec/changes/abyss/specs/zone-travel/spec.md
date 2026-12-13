# Spec Delta

## MODIFIED Requirements

### Requirement: Camera works across zones
The camera SHALL follow the squid across a zone border smoothly and SHALL never show empty space outside the world: where zones do not fill the view, rock fills it. In Midnight home the view SHALL rest on the seabed, and SHALL lower smoothly only where the hole to the abyss is.

#### Scenario: At a border
- **WHEN** the squid hovers in the passage between two zones
- **THEN** parts of both zones are visible and the camera does not jump

#### Scenario: Beside a narrow zone
- **WHEN** the squid is at the bottom corner of Twilight, above Midnight home's ceiling
- **THEN** the view beside Twilight shows rock, not empty water

#### Scenario: Along home's seabed
- **WHEN** the squid swims low along home's seabed, away from the hole
- **THEN** the seabed stays at the bottom of the view, as before the abyss existed

#### Scenario: Going down the hole
- **WHEN** the squid swims down into the hole
- **THEN** the view follows it down smoothly, showing rock on both sides
