# Populous

A daily population quiz built with Next.js, TypeScript and CSS Modules. Guess five population counts by filling a pixel globe. Each answer includes the source of the estimate.

## Run locally

Use Node 24 as specified in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## How a game works

- Each UTC day uses one question from each of five topics. The 35 questions cycle weekly, and the starting topic rotates daily. The date is fixed when a game starts.
- The slider moves in steps of 10 million. Tap a label to jump to a marked value, or enter a whole number directly. The globe fills by height.
- The scale uses the [UN's 2026 world population projection](https://population.un.org/dataportal/data/indicators/49/locations/900/start/2026/end/2026/table) of 8,300,678,396, rounded to 8.3 billion. This baseline stays fixed. Each question uses the figure for its stated year from the linked publication.
- The globe turns once every 64 seconds. The lighting and fill line stay fixed as the map rotates. The globe and airship stay still when the device requests reduced motion.
- Each question is worth up to 1,000 points. The game divides the absolute error by the full population scale, subtracts that fraction from one and raises the result to the fourth power. It multiplies by 1,000 and rounds to the nearest point.
- Scores and sound preferences live in memory. Reloading starts a fresh session.

## Where to make changes

| Area | Files |
| --- | --- |
| Topics, questions and sources | [questions.ts](src/quiz/questions.ts) and [sources.ts](src/quiz/sources.ts) |
| Daily question selection | [daily.ts](src/quiz/daily.ts) |
| Game phases, actions and state types | [model.ts](src/quiz/model.ts) |
| State transitions | [state.ts](src/quiz/state.ts) |
| Range and scoring | [rules.ts](src/quiz/rules.ts) |
| Sound cues and playback | [sounds.ts](src/quiz/sounds.ts) and [useSound.ts](src/quiz/useSound.ts) |
| Interaction and feedback | [play](src/components/play/) |
| Globe projection and rotation | [projection.ts](src/components/scene/projection.ts) and [useGlobeRotation.ts](src/components/scene/useGlobeRotation.ts) |
| Landscape and pixel art | [Sky.module.css](src/components/scene/Sky.module.css) and [public/art](public/art/) |

## Verification

```sh
npm run lint
npm run typecheck
npm test
npm run build
npx playwright install chromium webkit
npm run test:e2e
```

Playwright runs the browser tests on port 3131 and starts its own server when needed. Stop any development server running on a different port in this checkout before starting those tests.

## Credits

The globe uses [Natural Earth](https://www.naturalearthdata.com/) coastlines from [world-atlas](https://github.com/topojson/world-atlas) land data. The landscape, outpost, surveyor and airship draw on the supplied pixel art references. Fontsource supplies Jersey 10, Space Grotesk and IBM Plex Mono locally.
