# Spec Delta

## MODIFIED Requirements

### Requirement: What is saved
The save SHALL include the world's seed, lit plants and lanterns, lit ribs in Whale fall, lit garden things in the abyss, whether the whale song has played, found friends, the firefly groups that joined the swarm, found starfish, whether dash is unlocked, whether the giant squid is awake, the colour of each coral in the Sunlit reef, the unlocked glow colours and the chosen one, whether the journey was completed, and the zone the squid was in. It SHALL NOT include the squid's exact position, the glow meter or a colour game in progress. Mute and volume are settings, remembered separately, and are not part of the save.

#### Scenario: Starting position after load
- **WHEN** the player continues a saved game
- **THEN** the squid starts at the entry point of the zone it was last in

#### Scenario: Upgrading an older save
- **WHEN** a save from before Whale fall existed is continued
- **THEN** everything in it is kept, Whale fall's ribs are unlit and the giant squid is asleep

#### Scenario: Upgrading a save from before the reef
- **WHEN** a save from before the Sunlit reef existed is continued
- **THEN** everything in it is kept, the reef's corals start in their first colours, and only teal is unlocked and chosen

#### Scenario: Upgrading a save from before the abyss
- **WHEN** a save from before the abyss existed is continued
- **THEN** everything in it is kept, including every lit home plant, and the abyss is unlit with its friend and creatures not found
