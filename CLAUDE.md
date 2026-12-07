# CLAUDE.md

Soundboard for a tabletop RPG (horror theme, "Scary Soundboard") created by the owner, with custom-made sounds. The game master uses it during sessions to play, loop and mix ambience, music and SFX.

The owner communicates in Swedish; reply in Swedish. Code, comments and identifiers are in English.

Open issues and ideas are tracked in [TODO.md](TODO.md). Keep it updated: check off items you fix and add any new problems you find.

## Stack

- React 19 + TypeScript (function components, hooks), Vite 8 with `@vitejs/plugin-react`
- Audio: Howler.js (`howler` 2.2.x). Each sound card owns one `Howl` through the `useSound` hook. Master volume is set with `Howler.volume()`.
- SCSS: CSS Modules (`*.module.scss`) per component, plus global styles in `src/styles/global.scss`
- Material Symbols Rounded icons, loaded from Google Fonts in `index.html`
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
- `src/hooks/useSound.ts` — wraps a Howl: play/pause/stop with a 150 ms fade, loop, volume, and progress (0–1, polled with rAF only while playing). Reuses the Howler sound id so that play resumes after pause.
- `src/components/SoundCard.tsx` — UI for one sound. The "solo" toggle is one-shot: when it is armed, the next play calls `onSoloPlay`, every other card pauses with a fade, and the toggle disarms.
- `src/App.tsx` — master volume, the card grid, and the solo signal (`{ sourceId, token }` state that is passed to all cards)
- `src/assets/sounds/{amb,music,sfx}/` — audio files (~127 MB, mostly WAV). The owner is replacing them with compressed files.

## Direction (as of 2026-12)

- 2026-12-07: rewritten from Vue to React in the same repo, with a 1:1 port of the old features and the same look
- Main goal next: make it usable on phone and tablet. The owner has a new design in progress and will provide it, so don't invent a new visual design on your own.
