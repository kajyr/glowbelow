## ADDED Requirements

### Requirement: Soft glow switch
The parent corner SHALL offer an on/off switch for the soft glow effect, showing whether it is on right now (including when the game switched it off by itself). Switching it off SHALL turn the effect off at once; switching it on SHALL turn it on at once and stop the automatic fallback from switching it off again. The choice is a setting: remembered on the device apart from the progress, like the volumes. Until an adult touches the switch, the game decides by itself.

#### Scenario: Switching the glow off
- **WHEN** the adult switches the soft glow off
- **THEN** the halo around glowing things disappears at once and stays off after the game is reopened

#### Scenario: Switched off by the game
- **WHEN** the game switched the glow off because the device was slow, and the adult opens the parent corner
- **THEN** the switch shows the glow as off

#### Scenario: Switching it back on
- **WHEN** the adult switches the soft glow on on a slow device
- **THEN** the glow stays on, even if play is slow, until the adult switches it off

## MODIFIED Requirements

### Requirement: Reset progress with confirmation
The parent corner SHALL offer a reset that erases all saved progress after a second confirmation step, and then returns to the title screen. Settings (mute, volumes and the soft glow choice) SHALL be kept.

#### Scenario: Reset
- **WHEN** the adult chooses reset and confirms
- **THEN** all progress is erased and the title screen is shown

#### Scenario: Cancel
- **WHEN** the adult chooses reset and then cancels
- **THEN** nothing is erased

#### Scenario: Reset keeps settings
- **WHEN** the adult has lowered the music and then resets progress
- **THEN** the music stays at the lowered volume

#### Scenario: Reset keeps the glow choice
- **WHEN** the adult has switched the soft glow off and then resets progress
- **THEN** the glow stays off
