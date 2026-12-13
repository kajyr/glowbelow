## 1. Cheaper glow

- [x] 1.1 Add `src/render/glowPass.ts` (bright-pass + ¼ downsample, 3-level dual-filter blur, composite folded into the output pass) with `threshold` / `strength`; swap it in for `UnrealBloomPass` in `stage.ts`; verify `npm run build` passes and the game shows halos around stars, lit plants and jellies
- [x] 1.2 Compare with today's look: run `npm run capture:store` before and after, view the shots side by side; verify halos are similar in size and softness, no blocky squares on small stars, the sunlit reef does not wash out
- [ ] 1.3 Measure on the Lenovo Tab M11 (APK build, CDP frame counter as in the android-app check): swim with dumbo and big glow, glow on; verify ≥ 57 fps average, or record the numbers and move to plan B (`UnrealBloomPass` with 3 mips) before continuing

## 2. Automatic fallback

- [x] 2.1 Add `src/game/glowFallback.ts` + `glowFallback.test.ts` and `TUNING.glow` (`slowFps: 55`, `slowSeconds: 3`); verify tests: trips after 3 s at 50 fps while playing, never at 58 fps, never while not playing, ignores frames over 0.25 s, stays off once tripped, never trips when the mode is `'on'`
- [x] 2.2 Remove the fallback from `Stage.render`, add `Stage.setGlow(on)`; feed the fallback from `main.ts` with `playing` from mode / paused / overlay / visibility; show `glow on/off/auto` in the `?debug` text; verify in the browser with CPU throttling (DevTools 6×) that the glow switches off after a few seconds of play, not while paused

## 3. Parent corner switch

- [x] 3.1 Add `loadGlow` / `saveGlow` (`glowbelow.glow`, `'auto' | 'on' | 'off'`, invalid → `'auto'`) to `src/game/settings.ts` with tests; verify `npm test`
- [x] 3.2 Add the "Soft glow" checkbox to `ParentCorner` (label from `en.json`, hit area ≥ 64 px, `onGlow`, `setGlowShown`); wire it in `main.ts`; verify in the browser: unchecking removes halos at once and stays off after reload, checking turns them back on, the box shows off after the fallback tripped
- [x] 3.3 Verify reset keeps the glow choice: switch off, start over, confirm the glow is still off

## 4. Check everywhere

- [x] 4.1 Run `npm test`, `npm run build`, `npm run build:itch`, `npm run build:app`; verify all pass
- [ ] 4.2 Install the APK on the Tab M11 and play a few minutes from title to album; verify smooth play, switch works, setting survives a force-stop
- [x] 4.3 If the glow looks different, re-run `npm run capture:store` and update `docs/play/` screenshots and the feature graphic; verify the files changed only where expected
- [ ] 4.4 Update the android-app design's perf table with the new numbers and tick its frame-rate check if met; update `GAME_DESIGN.md` (rendering row: own light bloom, parent switch)

## 5. Dev blog

- [x] 5.1 Write `docs/itch/devlog/YYYY-MM-DD-smooth-glow.md` (or a section in that day's post): smoother play on older tablets, the new "Soft glow" switch for grown-ups, a screenshot of the parent corner; verify the file and image exist

## Workflow follow-up

- Archive `smooth-glow` before the Play launch (it changes `game-shell`, which `android-release` relies on)
- Release to itch.io with `just release` as usual
