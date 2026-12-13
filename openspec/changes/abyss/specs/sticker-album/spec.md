# Spec Delta

## MODIFIED Requirements

### Requirement: One page of stamps
The album SHALL be a single page with nothing to turn: a grid of stamps at least three wide and two tall; past six stamps it SHALL be four wide, with one more row for every four more. There SHALL be one stamp for every planned friend (dumbo, firefly squid, nautilus, cuttlefish, giant squid, bigfin squid), including friends whose zone is not in the game yet, and one for each sea creature (starfish, phantom jelly, jellyfish lantern, anglerfish, sea pig, gulper eel), in zone order. A found stamp SHALL show its picture and its name, and tapping it SHALL play its sound. A stamp not found yet SHALL show a dark silhouette of the creature only. The whole page SHALL fit the screen, from a phone in landscape to a laptop.

#### Scenario: Found friend
- **WHEN** the player opens the album after finding dumbo
- **THEN** dumbo's stamp shows its picture and name, and tapping it plays dumbo's sound

#### Scenario: Not found yet
- **WHEN** the player opens the album before meeting the nautilus
- **THEN** the nautilus's stamp shows only a dark silhouette

#### Scenario: Eight stamps
- **WHEN** an album has eight stamps
- **THEN** the stamps fill a four by two grid

#### Scenario: Twelve stamps
- **WHEN** the album is opened with six planned friends and six sea creatures
- **THEN** the stamps fill a four by three grid, and the whole page, with five starfish strips and the colour dots, fits a phone in landscape

### Requirement: Starfish under the stamps
Under the stamp grid, or beside it on a screen too short for both, the page SHALL show one strip per zone, tinted like the zone's water, with one starfish icon per starfish in that zone, lit for found ones and dark for the rest.

#### Scenario: Two found
- **WHEN** the player has found two of five starfish in home
- **THEN** home's strip shows two lit and three dark starfish

#### Scenario: Short screen
- **WHEN** the album is opened on a phone in landscape
- **THEN** the strips and the colour dots stand beside the stamp grid, and every found stamp still shows its name

### Requirement: Sea creature stamps
A sea creature's stamp SHALL be found the first time the squid meets it: the first starfish found, the first bounce off the phantom jelly, the first jellyfish lantern lit, the first glow that reaches the anglerfish, the sea pig or the gulper eel. That first meeting SHALL send the stamp flying to the album button, like a friend's sticker.

#### Scenario: First lantern
- **WHEN** the squid lights its first jellyfish lantern
- **THEN** the lantern jelly stamp flies to the album button and the badge shows

#### Scenario: Only once
- **WHEN** the squid bounces off the phantom jelly again
- **THEN** no stamp flies

#### Scenario: Abyss creature
- **WHEN** a glow reaches the gulper eel for the first time
- **THEN** its stamp flies to the album button and the badge shows
