# Populous

[Populous](https://populous.fun) is a daily population quiz built with Next.js, TypeScript and Tailwind CSS. Estimate five counts about our world by filling a pixel globe. Each answer includes a related fact and a link to the source.

## Run locally

Use Node 24 as specified in `.nvmrc`.

```sh
nvm use
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000).

## How a game works

- Each quiz has one question from each of five topics. The next quiz starts at midnight in London (`Europe/London`, GMT in winter and BST in summer). Results count down to that same midnight.
- Starting a game asks the server for today's quiz. Once the quiz is complete, the home screen offers **View Results** until London midnight. Games in progress, results and shared scores keep their original date across midnight.
- Each guess gets 30 seconds. Lock it in early or let the timer submit your current guess. Leaving the controls untouched until time runs out, clearing the entry or exceeding the limit earns zero. You can deliberately submit a guess of zero.
- The slider moves in steps of 10 million. Tap a label to jump to a marked value, or type an exact number below the slider. Commas appear as you type. The globe fills by height.
- With a keyboard, Tab moves from the question to the slider, the shortcuts, manual entry and Lock In. On the shortcuts, use Left, Right, Home or End to move focus and Enter or Space to choose a value.
- Every round shows your guess, the answer, your points and a fact. Choose **Next Question** after the first four rounds and **Show Results** after the fifth.
- Share Results copies the quiz date, five squares in round order, the total score and a link to [Populous](https://populous.fun). Guesses and answers stay private. A green square means at least 900 points, yellow at least 700, orange at least 400 and red fewer than 400. White means no valid guess. If the browser blocks clipboard access, players can copy the selected text manually.
- The scale uses the [UN's 2026 world population projection](https://population.un.org/dataportal/data/indicators/49/locations/900/start/2026/end/2026/table) of 8,300,678,396, rounded to 8.3 billion. This baseline stays fixed. Each question uses the figure for its stated year from the linked publication.
- The globe turns once every 64 seconds. It samples the full-resolution map one row at a time and blends adjacent columns as it rotates. The lighting and fill line stay still. Reduced motion pauses the globe, flag and chimney smoke. With reduced motion enabled at startup, the static first frame replaces the rotating map download.
- The question mark opens **How to play** on the home screen. During the quiz, the toolbar shows only Sound and the theme toggle.
- Tap the moon beside Sound to switch to night or the sun to return to daylight. The browser saves the choice under `populous:theme`.
- At night, small city lights turn with the globe and fade towards the horizon. They stay the same at every score. The robot's pole light blinks every 2.8 seconds while its headlights and windows stay lit. Reduced motion keeps the beacon steady.
- A small [wolf](src/components/scene/HowlingWolf.tsx) howls towards Earth from the snowline at night. Its breath drifts upwards every six seconds. With reduced motion enabled, it holds a still pose.
- Each question is worth up to 1,000 points. The game divides the absolute error by the full population scale, subtracts that fraction from one and raises the result to the fourth power. It multiplies by 1,000 and rounds to the nearest point.
- **Resume Game** continues an unfinished quiz. The timer keeps the original deadline across reloads. A guess that expires while the page is closed is scored on resume.
- **Statistics** shows your average across completed quizzes, past scores and current and best streaks. The average includes zero scores and rounds to the nearest point. The fifth locked guess completes a day even if time ran out. A missed London day breaks the streak.

## Daily score comparison

The results chart groups scores in 250-point ranges. The gold bar marks your range. Your rank is one plus the number of higher totals, so ties share a rank. The average covers all scores in the chart. Returning to the tab refreshes the comparison.

From 26 December 2026 through 4 January 2027, each London quiz includes [5–10 simulated scores](data/simulated-scores.json) in the chart, rank and average. Each score was drawn once between 1,000 and 5,000 so every browser sees the same set for that date. The chart labels the simulated count. The API keeps real results in its original fields and supplies the combined comparison in `withSimulation` only for the listed dates. Simulated scores never enter D1, personal history or streaks.

After the last answer the browser submits the London quiz date, a random key saved with that day's play and the total points. Cloudflare D1 keeps the first score per daily key indefinitely. Each chart uses only its own quiz date and receives counts, rank and average.

D1 sets `created_at` to the UTC time of the first insert. Retries keep the original timestamp. The London quiz date stays in `day` even if a player finishes after midnight. Scores saved before timestamps were introduced receive the time of the upgrade because their original submission times are unknown.

The public API accepts today's and yesterday's quizzes so a game can finish across London midnight. This window leaves older scores intact. Quizzes played before launch contribute if their results are reopened while the quiz is active. Gameplay, local history and sharing still work if D1 is unavailable.

The scores are self-reported. The server validates the date, key and score range. A new browser or cleared storage can create another entry. Guesses never leave the browser.

### Cloudflare deployment

Cloudflare runs `npm run build` and then `npx wrangler deploy`. The build runs OpenNext, which calls `npm run build:next` and packages the Worker and its configuration in `.open-next/`. To test both stages locally without publishing, run `npm run build` followed by `npx opennextjs-cloudflare deploy --dry-run`.

`npm run dev` uses Wrangler's local D1 simulation under `.wrangler/`. The [Worker configuration](wrangler.jsonc) requests the `DAILY_SCORES` binding. [Wrangler provisions D1](https://developers.cloudflare.com/workers/wrangler/configuration/#automatic-provisioning) on first deployment. The [schema setup](src/quiz/server/scoreSchema.ts) creates or upgrades the score table on the first score request.

## Local saves

Populous saves progress in local storage under `populous:play:v1:YYYY-MM-DD`, keyed by the London quiz date. Each record includes guesses, round scores, timeouts and the current phase. The browser retrieves the day's questions from the server when reopening a quiz after a refresh. Open tabs on the same origin share progress.

History belongs to the current browser profile on this site. Clearing site data removes it. If storage is unavailable, the game works in memory and Statistics explains the limitation. Sound preferences last for the current session.

## Schedule a quiz

1. Copy [an existing daily file](data/quizzes/2026-12-23.json) to `data/quizzes/YYYY-MM-DD.json`. Set its `date` to the same London calendar date.
2. Put five entries in `questions` in the desired order. Choose five different [topics](src/quiz/questions.ts).
3. Run `npm test` to check the files, then rebuild and deploy. Next.js bundles the JSON files into the server code so Cloudflare Workers can load them without access to the project directory. Only the active quiz is sent to the player.

| Field | Meaning |
| --- | --- |
| `key` | Stable question identifier, unique within the day |
| `question` | Full text shown to the player, including the year |
| `answer` | Whole count in the question’s units, from 0 to 8,300,000,000, stored as a JSON number |
| `fact` | Short, self-contained fact supported by the linked source, shown after the answer |
| `label` | Short name for the results table |
| `topic` | Everyday life, Geography, Culture, Resources, Demographics, Travel or Nature |
| `source` | Object with a publisher name in `publisher` and an HTTPS link in `url` |

The first quiz is on 23 December 2026. Earlier dates have no quiz. An exact date takes priority. For unscheduled days after 29 December, the server uses the matching weekday from 23–29 December and rotates the question order. These seven files form the weekly fallback. An invalid file raises a validation error so a publishing mistake stays visible.

The seven bundled quizzes use 2025 and 2026 figures. Check the year that a source measures and distinguish estimates from recorded counts. For example, the 2026 OIF report estimates French speakers using 2025 data, and IATA counts a passenger once per flight segment. For rural and city populations, use the WORLD row in the Rural and Cities sheets of UN table F01 and multiply the figures in thousands by 1,000.

## Changing the data source

The [server action](src/app/actions.ts) chooses the [repository](src/quiz/server/quizRepository.ts). To switch to Supabase, store one row per quiz in `daily_quizzes` with `date date primary key` and `questions jsonb not null`. The JSON files already match this row shape.

Implement `findByDate(day)` on the server. Select the row for the requested date, validate it with [dailyQuizSchema](src/quiz/questions.ts) and return `null` only for a missing row. Pass that repository to `loadDailyQuiz` in the server action. Scheduling, UI and scoring stay unchanged. The current prototype scores in the browser, so players can inspect the active day's answers.

## Where to make changes

| Area | Files |
| --- | --- |
| Questions, answers and sources | [Daily files](data/quizzes/) and [validation](src/quiz/questions.ts) |
| Daily question selection | [London calendar](src/quiz/daily.ts), [schedule](src/quiz/server/loadDailyQuiz.ts) and [JSON repository](src/quiz/server/jsonQuizRepository.ts) |
| Game phases, actions and state types | [model.ts](src/quiz/model.ts) |
| State transitions | [state.ts](src/quiz/state.ts) and [useGameState.ts](src/quiz/useGameState.ts) |
| Local progress, history and streaks | [Session](src/quiz/gameSession.ts), [saved play](src/quiz/savedPlay.ts), [storage](src/quiz/playStorage.ts) and [statistics](src/quiz/history.ts) |
| Daily comparison | [Score endpoint](src/app/api/scores/route.ts), [comparison state](src/quiz/useScoreComparison.ts), [chart](src/components/results/) and [styles](src/styles/score-chart.css) |
| Timing, range and scoring | [rules.ts](src/quiz/rules.ts) and [useCountdown.ts](src/quiz/useCountdown.ts) |
| Sound cues and playback | [sounds.ts](src/quiz/sounds.ts) and [useSound.ts](src/quiz/useSound.ts) |
| Interaction and feedback | [play](src/components/play/) |
| Result sharing | [share.ts](src/quiz/share.ts), [useCopyResults.ts](src/quiz/useCopyResults.ts) and [ShareResults.tsx](src/components/ShareResults.tsx) |
| Link previews and icons | [Page metadata](src/app/metadata.ts), [preview images](public/share/), [preview renderer](scripts/renderSharePreviews.ts) and [icon renderer](scripts/renderIcons.ts) |
| Globe projection and rotation | [Map](src/components/scene/projection.ts), [city lights](src/components/scene/cityLightPath.ts) and [rotation](src/components/scene/useGlobeRotation.ts) |
| Day and night | [Theme selection](src/quiz/useTheme.ts), [lighting](src/components/scene/Moonlight.tsx) and [night styles](src/styles/night.css) |
| Shared globe and screen layout | [Scene.tsx](src/components/scene/Scene.tsx) and [layout.css](src/styles/layout.css) |
| Tailwind theme and responsive styles | [globals.css](src/app/globals.css) and [styles](src/styles/) |
| Landscape and pixel art | [scene.css](src/styles/scene.css) and [public/art](public/art/) |

The Santa hat and snowman are a transparent [winter layer](public/art/snowman-and-hat.png) on the same 185 × 102 pixel grid as the outpost. To remove them, drop that layer from the outpost background in [scene.css](src/styles/scene.css) and update the [scene checks](tests/globe.spec.ts).

After changing the artwork, run `npx tsx scripts/renderSharePreviews.ts` with the local site running on port 3000 and Playwright Chromium installed. Pass a different port as the last argument if needed. Review and commit the PNGs in `public/share`, the multi-size `src/app/favicon.ico` and the home screen icon in `src/app/apple-icon.png`. All use the same night scene.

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

### Local Lighthouse audit

```sh
npx playwright install chromium
npm run lighthouse
```

This builds the production app and runs Lighthouse on a temporary local server with mobile and desktop profiles. Each profile starts with an empty browser, loads the light homepage, switches to dark mode, then loads the homepage again with an empty HTTP cache and the saved dark preference. Both loads get full Lighthouse scores.

The audit measures each switch direction and six consecutive switches using browser taps or clicks. It reports Interaction to Next Paint (INP), blocking time, layout shift and bytes transferred during the switches. Accessibility snapshots check the page after each direction. For performance comparisons, repeat the audit and compare median timings.

Open `.lighthouse/mobile.themes.html` or `.lighthouse/desktop.themes.html` for the complete flow. Each run also writes JSON and keeps the standalone light homepage reports under `.lighthouse/*.report.*`.

## Credits

The globe uses [Natural Earth](https://www.naturalearthdata.com/) coastlines from [world-atlas](https://github.com/topojson/world-atlas) land data. The landscape, outpost and surveyor draw on the supplied pixel art references. Fontsource supplies Jersey 10, Space Grotesk and IBM Plex Mono locally.
