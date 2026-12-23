# Populous

A daily population quiz built with Next.js, TypeScript and Tailwind CSS. Guess five population counts by filling a pixel globe. Each answer includes a related fact and a link to the source.

## Run locally

Use Node 24 as specified in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## How a game works

- Each UTC day uses one question from each of five topics. Starting a game or replay asks the server for today's quiz. The date and questions stay fixed until the game ends.
- Each guess gets 30 seconds. Lock it in early or let the timer submit your current guess. Leaving the controls untouched until time runs out, clearing the entry or exceeding the limit earns zero. You can deliberately submit a guess of zero.
- The slider moves in steps of 10 million. Tap a label to jump to a marked value, or type an exact number below the slider. Commas appear as you type. The globe fills by height.
- The first four rounds wait for you to read the answer and fact before you continue. The fifth answer opens the results immediately, with its fact below the scores.
- The scale uses the [UN's 2026 world population projection](https://population.un.org/dataportal/data/indicators/49/locations/900/start/2026/end/2026/table) of 8,300,678,396, rounded to 8.3 billion. This baseline stays fixed. Each question uses the figure for its stated year from the linked publication.
- The globe turns once every 64 seconds. It samples the full-resolution map one row at a time and blends adjacent columns as it rotates. The lighting and fill line stay still. Reduced motion pauses the globe, flag and chimney smoke.
- Each question is worth up to 1,000 points. The game divides the absolute error by the full population scale, subtracts that fraction from one and raises the result to the fourth power. It multiplies by 1,000 and rounds to the nearest point.
- Scores and sound preferences live in memory. Reloading starts a fresh session.

## Schedule a quiz

1. Copy [an existing daily file](data/quizzes/2026-12-23.json) to `data/quizzes/YYYY-MM-DD.json`. Set its `date` to the same UTC date.
2. Put five entries in `questions` in the desired order. Use each [topic](src/quiz/questions.ts) once.
3. Run `npm test` to check the files before deploying.

| Field | Meaning |
| --- | --- |
| `key` | Stable question identifier, unique within the day |
| `question` | Full text shown to the player, including the year |
| `answer` | Whole number of people from 0 to 8,300,000,000, stored as a JSON number |
| `fact` | Short, self-contained fact supported by the linked source, shown after the answer |
| `label` | Short name for the results table |
| `topic` | Everyday life, Geography, Culture, Resources or Demographics |
| `source` | Object with a publisher name in `publisher` and an HTTPS link in `url` |

An exact date takes priority. For unscheduled dates, the server uses the same weekday from 20–26 December 2026 and rotates the starting topic daily. Keep those seven files as the weekly fallback. An invalid file raises a validation error so a publishing mistake stays visible.

## Changing the data source

The [server action](src/app/actions.ts) chooses the [repository](src/quiz/server/quizRepository.ts). To switch to Supabase, store one row per quiz in `daily_quizzes` with `date date primary key` and `questions jsonb not null`. The JSON files already match this row shape.

Implement `findByDate(day)` on the server. Select the row for the requested date, validate it with [dailyQuizSchema](src/quiz/questions.ts) and return `null` only for a missing row. Pass that repository to `loadDailyQuiz` in the server action. Scheduling, UI and scoring stay unchanged. The current prototype scores in the browser, so players can inspect the active day's answers.

## Where to make changes

| Area | Files |
| --- | --- |
| Questions, answers and sources | [Daily files](data/quizzes/) and [validation](src/quiz/questions.ts) |
| Daily question selection | [Schedule](src/quiz/server/loadDailyQuiz.ts) and [JSON repository](src/quiz/server/jsonQuizRepository.ts) |
| Game phases, actions and state types | [model.ts](src/quiz/model.ts) |
| State transitions | [state.ts](src/quiz/state.ts) |
| Timing, range and scoring | [rules.ts](src/quiz/rules.ts) and [useRoundTimer.ts](src/quiz/useRoundTimer.ts) |
| Sound cues and playback | [sounds.ts](src/quiz/sounds.ts) and [useSound.ts](src/quiz/useSound.ts) |
| Interaction and feedback | [play](src/components/play/) |
| Globe projection and rotation | [projection.ts](src/components/scene/projection.ts) and [useGlobeRotation.ts](src/components/scene/useGlobeRotation.ts) |
| Shared globe and screen layout | [Scene.tsx](src/components/scene/Scene.tsx) and [layout.css](src/styles/layout.css) |
| Tailwind theme and responsive styles | [globals.css](src/app/globals.css) and [styles](src/styles/) |
| Landscape and pixel art | [scene.css](src/styles/scene.css) and [public/art](public/art/) |

The Santa hat and snowman are a transparent [winter layer](public/art/snowman-and-hat.png) on the same 185 × 102 pixel grid as the outpost. To remove them, drop that layer from the outpost background in [scene.css](src/styles/scene.css) and update the [scene checks](tests/globe.spec.ts).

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

The globe uses [Natural Earth](https://www.naturalearthdata.com/) coastlines from [world-atlas](https://github.com/topojson/world-atlas) land data. The landscape, outpost and surveyor draw on the supplied pixel art references. Fontsource supplies Jersey 10, Space Grotesk and IBM Plex Mono locally.
