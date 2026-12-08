# TODO

## Fixat i React-omskrivningen (2026-12-07)

- [x] Ljudsökvägar var hårdkodade (`/src/assets/...`) och fungerade bara i dev. Nu importeras de i `src/sounds.ts` och följer med i builden.
- [x] `mitt` användes utan att finnas i `package.json`. Event-bussen är borttagen och solo hanteras med React-state.
- [x] Progress-baren läckte en `setInterval` per uppspelning. Nu används `requestAnimationFrame`, som bara körs medan ljudet spelar.
- [x] `emitter.off('soloPlay')` tog bort lyssnarna för alla kort.
- [x] Om man tryckte play inom fade-out-tiden pausades ljudet direkt igen.
- [x] Ett vilsekommet `ç` i headern.
- [x] Uppdaterade beroenden (Vite 8, React 19, ESLint 10, oxlint 1.x). TypeScript är låst till 6.0 eftersom typescript-eslint inte stödjer 7 än.

## Kvar att göra

### Mobil och surfplatta (högst prioritet, ny design på gång)
- [x] Ny kortdesign: responsivt grid, 44px+ träffytor, Remix-ikoner och ett eget touchvänligt volymreglage
- [x] Dra i progress-baren för att hoppa i musikspår (bara kategori `music`)
- [ ] Dubbelklick för att återställa volymen fungerar inte på touch. Tryck på högtalarikonen ger mute/unmute, men det finns ingen reset till 50 % på touch.
- [ ] iOS: Web Audio är tyst när ringer-knappen står på ljudlöst. Undersök `html5: true` eller en tyst `<audio>`-unlock.
- [ ] Testa att autoplay-unlock fungerar på iOS Safari och Android Chrome (Howler gör det automatiskt vid första touch).

### Ljud
- [ ] Byt ut stora WAV-filer mot komprimerade format (totalt ~127 MB, `rain_1.wav` är 64 MB). David fixar nya filer.
- [ ] Överväg `html5: true` (streaming) för långa ambience- och musikspår, så att inte hela filen avkodas i minnet.
- [ ] Sömlösa loopar: kontrollera att loopar inte får ett glapp, särskilt med html5-läget.

### Övrigt / idéer
- [ ] PWA/offline-stöd, så att appen kan användas under spelsessioner utan nät
- [ ] Gruppera ljuden efter kategori (`ambience` / `music` / `sfx` finns redan i datan)
