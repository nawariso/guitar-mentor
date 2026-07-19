# FretForward

A local-first guitar learning app for complete beginners. FretForward turns a 10-minute daily practice into a realistic progression: clean chords, smooth transitions, steady rhythm, full-song chord charts, and confidence singing while playing.

## What works now

- Guided 10-minute practice: warm-up, one focused skill, then a song
- Interactive zero-basics technique coach for pick grip, relaxed strumming, down/up patterns, PIMA finger placement, and first fingerpicking arpeggios
- Slow guided technique loops with synchronized motion highlighting and local Web Audio cues
- Beginner curriculum and accessible SVG diagrams for Em, G, C, D, Am, and Dm
- Copyright-safe song library with source notes
- Song practice with aligned chords/lyrics, transposition, tempo controls, and sing mode
- Audible and visual metronome powered by the Web Audio API
- Optional on-device voice tuner with pitch feedback (microphone audio is not uploaded)
- Progress and streak persistence in browser local storage
- Responsive desktop/mobile navigation and reduced-motion support

## Run locally

```bash
npm install
npm run dev
```

Open the URL shown by Vite (usually http://localhost:5173).

## Technology

The project tracks the latest stable npm releases and is currently built with React 19, TypeScript 7, Vite 8, Vitest 4, Testing Library, Oxlint, and the browser Web Audio API. Run `npm outdated` to audit the stack before future upgrades.

## Quality checks

```bash
npm test
npm run lint
npm run build
```

## Product boundaries

FretForward does not claim to recognize full guitar chords from microphone audio. Reliable polyphonic chord grading is outside this MVP. Guitar cleanliness is coached through deliberate practice and self-assessment; the voice tuner is intentionally separate because monophonic pitch detection is realistic in-browser.

Song content is either original to this application or explicitly identified as public domain. Do not add copyrighted lyrics or third-party arrangements without permission.
