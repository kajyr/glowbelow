## Context

- `src/render/stage.ts`: `EffectComposer` with `RenderPass` → `UnrealBloomPass` (5 mip levels, each a horizontal + vertical blur, plus high-pass and composite) → `OutputPass`. About 14 passes a frame, the first and last at full size
- Pixel ratio is capped at 2; `?nobloom` turns bloom off for testing
- Existing fallback in `Stage.render`: smoothed frame time over 1/45 s for 3 s → bloom off for good. It counts every frame, paused or not
- Measured on the Lenovo Tab M11 (android-app design, Risks): bloom on 46.6 / 42.4 fps (swim / big glow), pixel ratio 1.0 47.8 / 45.1, bloom off 60 / 58.5. Lower resolution barely helps, so the number of passes is the cost, not their size
- Settings (volumes, mute) live in `src/game/settings.ts` under their own storage keys; reset keeps them

## Goals / Non-Goals

**Goals:**
- 60 fps (≥ 57 average in a big glow) with the glow on, on the Tab M11
- A glow that looks like today's at a glance: soft halos around stars, lit plants, jellies
- Automatic fallback that trips at about 55 fps, only while playing
- A parent-corner switch, remembered as a setting

**Non-Goals:**
- Other render savings (fewer lights, simpler shaders, lower model detail)
- A general graphics-quality menu: one switch only
- Changing how glowing materials look without bloom

## Decisions

### 1. Own light bloom pass instead of `UnrealBloomPass`
- One `ShaderPass`-style class in `src/render/glowPass.ts`:
  - bright-pass + downsample to ¼ size in one draw
  - 3 levels of dual-filter (Kawase) blur: down ⅛, ¹⁄₁₆, then up again (4 small draws, each one pass, no separate H/V)
  - composite folded into the final output (tone mapping + colour space), so no extra full-size pass
- About 7 draws instead of 14, only 2 at full size (scene + output)
- Keeps `threshold` and `strength` so `setBrightWater` works unchanged
- Alternatives:
  - `UnrealBloomPass` with fewer mips: still separate H/V blurs and a full-size composite; tested gain is unknown, kept as a fallback if the own pass looks wrong
  - Selective bloom (layers): more draws, not fewer
  - Fake halos (sprites behind glowing things): many models and states to cover, breaks the "emissive + bloom" rule in `GAME_DESIGN.md`

### 2. Fallback rule as pure logic
- `src/game/glowFallback.ts`: `stepFallback(state, { frameTime, playing })` → new state + `off: boolean`, tested in Vitest
- Smoothed frame time (same exponential average); counts only while `playing` (not paused, not title screen, page visible); frames over 0.25 s are ignored (tab switch, GC hiccup)
- Trips when the average stays over 1/55 s for 3 s of play; once tripped, off for the session (no flicker back and forth)
- 120 Hz screens: the budget is in seconds, so they never trip by being faster
- Numbers in `TUNING.glow` (`slowFps: 55`, `slowSeconds: 3`)

### 3. Setting with three values, switch with two
- `glow: 'auto' | 'on' | 'off'` in `settings.ts` under `glowbelow.glow`; missing or invalid → `'auto'`
- `'auto'`: glow on, fallback may switch it off for the session (not remembered: next launch tries again, in case the slow start was a one-off)
- Parent corner shows one checkbox "Soft glow", checked when the glow is on right now
  - unchecking → `'off'`; checking → `'on'` (fallback disabled)
- No way back to `'auto'` from the panel: an adult who touched the switch has chosen. Acceptable, as the switch shows the live state
- `?nobloom` keeps working for testing (forces off, not saved)

### 4. Wiring
- `Stage` gets `setGlow(on)` and stops running its own fallback; `main.ts` owns the fallback state, feeds it `playing` from the existing mode / paused / overlay flags (same ones `wantsAwake` uses)
- `ParentCorner` gets `glowOn` + `onGlow(on)` like `onVolumes`, and a `setGlowShown(on)` to refresh the checkbox when the fallback trips while the panel is closed

## Risks / Trade-offs

- [Own pass looks different from today's bloom (sharper or blockier halos on small stars)] → compare side by side with `capture:store` shots; tune radius per level; keep `UnrealBloomPass` with 3 mips as plan B
- [Still under 60 fps on the Tab M11] → fallback trips at 55, so play is smooth without glow; record the numbers and tell the user
- [Fallback trips on a fast device during a one-off stall] → 3 s of smoothed average, only during play, large frames ignored; `'auto'` is not remembered, so the next launch tries again
- [Glow off makes the game look flatter] → emissive colours already bright; spec scenario checks lit plants still stand out
- [Store screenshots out of date if the glow changes look] → re-run `npm run capture:store` and compare

## Open Questions

_None._
