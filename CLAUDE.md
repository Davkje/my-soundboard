# CLAUDE.md

Soundboard for a tabletop RPG (horror theme, "Scary Soundboard") created by the owner, with custom-made sounds. The game master uses it during sessions to play, loop and mix ambience, music and SFX.

The owner communicates in Swedish; reply in Swedish. Code, comments and identifiers are in English.

Open issues and ideas are tracked in [TODO.md](TODO.md). Keep it updated: check off items you fix and add any new problems you find.

## Stack

- React 19 + TypeScript (function components, hooks), Vite 8 with `@vitejs/plugin-react`
- Audio: Howler.js (`howler` 2.2.x). Each sound card owns one `Howl` through the `useSound` hook. Master volume is set with `Howler.volume()`.
- SCSS: CSS Modules (`*.module.scss`) per component, plus global styles in `src/styles/global.scss`
- Icons: Remix Icon via `@remixicon/react` (e.g. `<RiPlayFill />`). Use these, not other icon sets.
- Visual style: dark, synth/hardware-inspired. Orange (`--color-progress`) is the main accent: progress, knob arcs, toggled buttons, and the "lit" border and glow on playing cards. Green is for volume.
- Category colors are `--color-<category>` in global.scss. SoundCard exposes the color as `--category-color` on the card, and the category label uses it. A new category needs only a new variable.
- All colors are CSS custom properties in `src/styles/global.scss`. Don't hardcode colors in modules; add a variable instead.
- Lint: oxlint + ESLint (typescript-eslint, react-hooks, react-refresh), Prettier (no semicolons, single quotes, 100 cols)
- TypeScript is pinned to `~6.0` because typescript-eslint doesn't support TS 7 yet
- Path alias `@/` → `src/`
- Node 22

## Commands

```sh
npm run dev         # dev server
npm run build       # tsc --build + vite build
npm run type-check
npm run lint        # oxlint then eslint, both with --fix
npm run format      # prettier on src/
```

No tests exist.

## Structure

- `src/sounds.ts` — the sound list: `SoundDef` objects with id, title, src, category and default loop. Audio files are **imported**, so Vite bundles them. Never reference `/src/assets/...` as a string path.
- `src/hooks/useSound.ts` — wraps a Howl: play/pause/stop with a 150 ms fade, loop, volume, and progress (0–1, polled with rAF only while playing). Reuses the Howler sound id so that play resumes after pause. `seek(fraction)` only works once the file has loaded. Before the first play there is no sound id, so the position is stored and applied in `play()`. The seek must come *before* `fade()`, because seeking a playing sound pauses it internally and that cancels fades. `duck(options: DuckOptions)` is a sidechain-style dip: the volume fades to `volume * factor` over 0.3 s, holds, then fades back to the slider value. Factor, hold and release come from the header knobs through `soloSignal`. The depth presets are `DUCK_DEPTHS` (Soft 25 %, Hard 5 % (default), Full 0 %). Hold and release default to 5 s. It only touches the Howl volume, never the slider state. Any manual action (setVolume, mute, seek, play, pause, stop) calls `cancelDuck()` and takes over. Manual volume changes on a playing sound always ramp over `SMOOTH_MS` (60 ms) and never jump, to avoid clicks.
- `src/components/SoundCard.tsx` — UI for one sound. The card gets `data-playing` (lighter background, orange border and glow while playing). Header row: a small gray category label above the title, plus action buttons (loop, solo, stop; toggles use `aria-pressed`). Row 2: play/pause and a `SeekBar`, which is draggable only for `category === 'music'`. Row 3: speaker icon (tap to mute/unmute; the icon changes at 0) and the volume slider. The "solo" toggle is one-shot: when it is armed, the next play calls `onSoloPlay`, every other playing card **ducks** (`useSound.duck()`), and the toggle disarms. It is meant for jumpscare "moments".
- `src/components/Equalizer.tsx` — small animated 5-bar "sound wave" shown next to the title while a card is playing. Pure CSS: each bar has its own max height, duration and delay. The `level` prop (the card volume, passed through sqrt) sets `--level`, which scales the size of the movement in the keyframes. Sized in `em`, and respects `prefers-reduced-motion`.
- `src/components/SeekBar.tsx` — progress bar. With `onSeek`, it becomes a slider with a playhead line: dragging previews the position, and the seek happens on pointer-up so the audio doesn't stutter. Without `onSeek` it is display-only.
- `src/components/DuckTimer.tsx` — small pie to the left of the knobs, hidden when idle, that empties clockwise over attack + hold + release while a duck is running. Pure CSS (the stroke-dashoffset of a circle stroked as wide as its diameter). `run.id` is used as the React key to restart it. App clears it on animation end and on Stop all.
- `src/components/Knob.tsx` — synth-style rotary knob for integer values: drag up/down, mouse wheel (native non-passive listener), arrow keys; double-click resets to the default. `format` maps a value to its label (used for named steps like Soft/Hard/Full), and `pxPerStep` sets drag sensitivity. SVG with a 270° sweep.
- `src/components/Slider.tsx` — custom pointer-event slider: green fill, a black thumb with a gap on both sides, `touch-action: pan-y`, keyboard support. Used for card volume and master volume. Not a native `<input type=range>`, because the design can't be styled that way.
- `src/App.tsx` — Duck depth (Soft/Hard/Full), Hold and Release (1–9 s) knobs for the solo duck, a DuckTimer countdown (`duckRun` state), `playingIds` (cards report play state via a stable `onPlayingChange` callback; "Stop all" is only visible while something plays), a "Stop all" button, master volume, the card grid, and two broadcast signals passed to every card: `soloSignal` (`{ sourceId, token, duck: DuckOptions }`) and `stopAllToken` (a counter; each card calls `stop()` when it changes). Use the same token pattern for any new "affect all cards" action.
- `src/assets/sounds/{amb,music,sfx}/` — audio files (~127 MB, mostly WAV). The owner is replacing them with compressed files.

## Direction (as of 2026-12)

- 2026-12-07: rewritten from Vue to React in the same repo, with a 1:1 port of the old features and the same look
- 2026-12-07: new card design started from the owner's mockup. One column on phones, auto-fill ~340px columns on tablet/desktop.
- 2026-12-07: solo changed from "pause others" to "duck others" (sidechain), so the ambience comes back after a jumpscare.
- 2026-12-07: music tracks can be seeked by dragging the progress bar. Only music, not ambience or one-shots.
- Main goal next: make it usable on phone and tablet. The owner has a new design in progress and will provide it, so don't invent a new visual design on your own.
