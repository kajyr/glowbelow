## MODIFIED Requirements

### Requirement: Lighting matches the model viewer
The scene SHALL light models with soft light from above and below, a white key light from the upper front-left and a warm fill light from below-front, so models look as they do in `tools/viewer.html`. Glowing parts SHALL appear to glow (bloom or equivalent) against the dark water. When the glow effect is off (by the parent corner switch or the automatic fallback), glowing parts SHALL still stand out by their bright colours.

#### Scenario: Cape lining visible
- **WHEN** the squid faces the camera
- **THEN** the coral cape lining is visibly lit, not black

#### Scenario: Glow effect off
- **WHEN** the glow effect is off and the squid lights a plant
- **THEN** the lit plant is clearly brighter than the unlit ones around it

### Requirement: Runs smoothly on a mid-range tablet
The game SHALL run at a steady 60 frames per second, glow effect on, on a mid-range tablet (for example a recent base-model iPad or a Lenovo Tab M11) and SHALL load in under 5 seconds on a home connection. On a device where play stays below about 55 frames per second for a few seconds, the glow effect SHALL switch off by itself for the rest of the session, unless an adult has switched it on by hand in the parent corner.

#### Scenario: Frame rate during a big glow
- **WHEN** the squid performs a big glow pulse with dumbo following on a mid-range tablet
- **THEN** the frame rate stays at or near 60 fps with the glow effect on

#### Scenario: Slow device
- **WHEN** play runs below about 55 fps for a few seconds
- **THEN** the glow effect switches off and play runs smoothly

#### Scenario: Paused or hidden
- **WHEN** the game is paused, on the title screen or in the background
- **THEN** slow frames there do not switch the glow effect off
