# Keep it simple

Write code a person can read top to bottom. Build the bare minimum that works, then stop.

## Code

- Build only what was asked for. No extra options, abstractions or handling for cases that can't happen.
- Prefer clear names and short functions over comments.
- No TODO comments, and no comments explaining why a choice was made.
- Add a dependency only when it replaces code that would be hard to write well.
- Values meant for tuning, such as weights, timings, sizes and slider stops, go in `src/settings.ts`. Internal values, such as storage keys and map geometry, stay with their code.

## Patterns

Follow the official docs and common online examples before inventing a structure.

- **Map:** follow https://www.react-simple-maps.io/docs/getting-started/. Nest `ComposableMap` > `ZoomableGroup` > `Geographies` > `Geography`, and serve the map file from `public/`.
- **Folders:** follow https://www.robinwieruch.de/react-folder-structure/.
  - Start with a few files directly in `src/`. Split a component out when it is reused or its file gets hard to read.
  - Quiz files go in `src/quiz/`. The map and camera files do not import from it.
  - Quiz styles go in `src/quiz/quiz.css`, not `src/index.css`.
  - Add `components/`, `hooks/` or `utils/` only when there is something to put in them. No `features/` folder until `components/` is crowded.
  - Name files in kebab-case, such as `side-panel.tsx`. Nest at most two levels deep.

## README

Keep it to four short parts: one sentence on what the app is, how to run it, where the data came from, and how to deploy it. No feature list.

Hosting will be Cloudflare, set up later. Leave out the deploy part until then, and make it one command, `npm run deploy`.

## Git

Only commit or push when the user tells you to. Approval covers that one time, not later changes.

Commit straight to `main`. No branches or pull requests.
