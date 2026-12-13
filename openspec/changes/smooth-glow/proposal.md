## Why

On a mid-range Android tablet (Lenovo Tab M11) the game runs at 42–47 fps with bloom on and 60 fps with it off: bloom's extra passes are the cost. The existing fallback only switches bloom off below 45 fps, so it never trips there and the game judders. The same happens on the web. This must be fixed before the Play launch.

## What Changes

- Cheaper glow effect: a lighter bloom with fewer, smaller passes, aiming for 60 fps with the glow on, on the same tablet
- Smarter automatic fallback: if play still runs below about 55 fps for a few seconds, the glow switches off by itself (today: below 45 fps)
- New "Soft glow" switch in the parent corner, so an adult can turn the glow off (or back on) by hand
- The switch is a setting: remembered on the device like the volumes, kept when progress is reset
- Glowing things still look bright without bloom (emissive colours), so nothing the child needs disappears

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `game-shell`: "Lighting matches the model viewer" allows the glow effect to be off; "Runs smoothly on a mid-range tablet" adds the automatic fallback and the measured target device
- `parent-corner`: new "Soft glow switch" requirement; "Reset progress with confirmation" keeps the glow setting too

## Impact

- Code: `src/render/stage.ts` (bloom passes, fallback), `src/game/settings.ts` (glow setting), `src/ui/parentCorner.ts`, `src/main.ts` (wiring), `src/i18n/en.json` (label)
- Tests: settings load/save, fallback decision as pure logic
- Unblocks the 60 fps requirement in `android-app` (`android-release`) and helps `ios-app`
- Store media: screenshots and video unchanged if the cheaper glow looks the same; refresh them if it looks different
- Italian (`iteration-7-italian`) needs one more string
- Dev blog: a short section on smoother play on older tablets and the new switch for grown-ups
