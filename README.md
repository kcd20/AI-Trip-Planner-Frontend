# AI Japan Trip Planner: Frontend

I built and maintain this React + TypeScript app on my own. It plans a day-by-day trip around Japan with Google Gemini. The user picks prefectures and answers a few questions, then gets an itinerary they can edit, partly regenerate with AI, save and download as a PDF.

- **Live site:** [ai-trip-planner-frontend.vercel.app](https://ai-trip-planner-frontend.vercel.app)
- **Backend (also mine):** [kcd20/AI-Trip-Planner-Backend](https://github.com/kcd20/AI-Trip-Planner-Backend), built with Express, Gemini, Clerk and MongoDB

![The trip planner's first step: pick prefectures from a list or the tile map](docs/screenshots/wizard-where.png)

## At a glance

- **Stack:** React 19, TypeScript, Vite, MUI, react-hook-form + zod, jotai, TanStack Query, React Router, Clerk, @react-pdf/renderer, deployed on Vercel
- **Testing:** 242 unit and component tests (Vitest + Testing Library) and Playwright end-to-end tests on desktop Chrome and a Pixel 5
- **Scope:** the UI, state, API layer, auth flow, PDF export, accessibility and tests. I also designed the JSON format the backend asks Gemini to return.

## What a user can do

| | |
| --- | --- |
| **Plan** | A seven-step wizard. Only Where and When are required; who's going, interests, transport and flights are optional. |
| **Read** | Days split into morning, afternoon and evening. Each part gives an area, how to get there by train, and places with a note and the nearest station. Day trips are labelled, and the trip ends with travel tips. |
| **Edit** | Add, edit, move or remove places, with undo. **Change with AI** rewrites one day or part of a day ("more food", "rainy-day options") and keeps the places the user added. |
| **Keep** | Save to an account, reopen or delete saved trips, and download a PDF. |
| **Explore** | A guide to all 47 prefectures, with search, interest filters and a map. "Add to my trip" fills in the planner. |

<p>
  <img src="docs/screenshots/itinerary.png" alt="A generated itinerary on desktop" width="66%">
  <img src="docs/screenshots/itinerary-mobile.png" alt="The same itinerary on a phone, with day tabs and a bottom action bar" width="26%">
</p>

## Engineering decisions worth a look

### 1. Structured AI output instead of markdown

The first version showed Gemini's markdown as it came back. That made the itinerary impossible to edit reliably, and the places it named were often vague. I moved to a typed JSON format: days, then slots, then items, each item with a station. The frontend now:

- renders and edits the itinerary as data ([src/types/TripItinerary.ts](src/types/TripItinerary.ts));
- still opens trips saved in the old markdown format, through a separate rendering path ([splitItinerary](src/utils/splitItinerary)), so existing users didn't lose anything.

### 2. Editing with undo and unsaved-changes protection

- Every edit is a pure function on the itinerary ([src/utils/editItinerary](src/utils/editItinerary)), applied through one hook ([useItineraryEditor](src/hooks/useItineraryEditor)). The hook records each edit's before and after, which gives undo with a description ("Undo remove Osaka Castle") without a separate undo system.
- A "clean" copy of the itinerary is kept from when it was generated, opened or saved. Comparing it with the one on screen is the only way the app knows about unsaved changes. Leaving the page, opening another trip and starting over all ask first, through one shared confirmation hook.

### 3. Regenerating part of a trip, not all of it

To change one day, the frontend sends the backend:

- the trip profile;
- the current itinerary, so Gemini doesn't repeat places from other days;
- which day, or which part of it, to change;
- the user's request.

Gemini keeps the places the user added and returns only the new day. The frontend swaps that day in through the same edit path as manual changes ([useRefineDay](src/hooks/useRefineDay)), so one click undoes it. The request can be cancelled while it runs. This is faster than regenerating the whole trip and keeps the user's other edits.

### 4. A wizard that doesn't lose answers

- Each step validates only its own fields (react-hook-form + zod).
- Skipping an optional step clears its answers.
- Answers are saved to `localStorage` as the user types, so a refresh, or a trip to the Explore page, keeps them.
- Before sending, the answers are reduced to a compact profile that leaves out anything skipped ([buildTripProfile](src/utils/buildTripProfile)). The prompt then only mentions what the user actually told us.

### 5. Saving before logging in, exactly once

A user can generate a trip without an account and choose **Log in to save**:

1. The trip is kept in `sessionStorage`.
2. Clerk's login redirects to Saved trips.
3. [useSavePendingTrip](src/hooks/useSavePendingTrip) saves it.

An early version could save the same trip twice, because of re-renders and React StrictMode. The fix takes the trip out of storage before posting and turns off retries. If the save fails, the trip is put back so it isn't lost.

### 6. Accessibility and mobile

- The map of Japan is a grid of real buttons ([TileMapComponent](src/components/TileMapComponent)), so it works with a keyboard and a screen reader. Each prefecture shows a tooltip saying what it's known for.
- Toggle buttons use `aria-pressed`. Tap targets are at least 44px, with visible focus rings, set once in the theme ([src/config/theme.ts](src/config/theme.ts)).
- On phones, days become tabs and the main actions move to a bottom bar.
- The end-to-end test checks that the page is never wider than the screen. That check caught a real bug: a visually hidden element made the page 476px wide on a 393px phone.

### 7. Tests that don't depend on the AI

- Components are tested by role and label, the way a user finds them.
- The end-to-end test ([tests/TripPlanner.spec.ts](tests/TripPlanner.spec.ts)) goes through the whole flow:
  - answer the wizard and generate;
  - check stations and day trips;
  - edit and undo;
  - change a day with AI;
  - hit the unsaved-changes warning;
  - download the PDF.

  Gemini's responses are canned fixtures, so the test is fast, free and repeatable.
- The prefecture guide's content has its own test. It checks all 47 prefectures are covered, the text stays within its length limits, and the interest tags match the wizard's options.

![Changing a day with AI in edit mode](docs/screenshots/edit-with-ai.png)

## Code tour

To read a few files, start here:

| File | Why |
| --- | --- |
| [src/store/atoms.ts](src/store/atoms.ts) | All shared state in one place, including how unsaved changes are detected |
| [src/hooks/useItineraryEditor](src/hooks/useItineraryEditor) and [src/utils/editItinerary](src/utils/editItinerary) | Editing and undo |
| [src/config/wizard/steps.ts](src/config/wizard/steps.ts) | The wizard, defined as data |
| [src/hooks/useSavePendingTrip](src/hooks/useSavePendingTrip) | The save-after-login flow |
| [src/components/TileMapComponent](src/components/TileMapComponent) | The accessible map |
| [tests/TripPlanner.spec.ts](tests/TripPlanner.spec.ts) | The end-to-end test |

### How the code is organised

```text
src/
  api/          one file per backend call (axios)
  components/   UI, each in its own folder with its test
  config/       theme, form schema, wizard steps, prefecture data
  fields/       form fields used by the wizard
  hooks/        each component's logic, kept out of the JSX
  pages/        one per route, lazy-loaded
  store/        jotai atoms
  types/        shared types, including the itinerary format
  utils/        pure helpers: building the profile, editing, filtering, dates
tests/          Playwright end-to-end tests and fixtures
```

Each component has a matching `use…Logic` hook, so the component file stays mostly layout, and the logic can be tested on its own.

### How the frontend talks to the backend

```text
Wizard ── POST /generate ─────────────► Gemini returns the itinerary as JSON
Edit   ── POST /generate/refine ──────► Gemini rewrites one day
Save   ── POST /trip/create, PUT /trip/:id ─┐
List   ── GET /trip/saved, /trip/get/:id ───┼─► MongoDB (Clerk session token)
Delete ── DELETE /trip/:id ─────────────────┘
PDF    ── built in the browser with @react-pdf/renderer
```

TanStack Query handles caching, loading and errors for these calls.

## More screenshots

![The review step lists every answer with an Edit link](docs/screenshots/wizard-review.png)

![The Explore prefectures page with a map tooltip](docs/screenshots/explore-prefectures.png)

## Running it locally

You need Node 20 or later, Yarn and a running copy of the [backend](https://github.com/kcd20/AI-Trip-Planner-Backend).

1. Create a `.env` file. Use the same Clerk publishable key as the backend.

   ```bash
   VITE_API_URL=http://localhost:3000
   VITE_CLERK_PUBLISHABLE_KEY=pk_test_...
   ```

2. Install and start. The app runs at <http://localhost:5173>.

   ```bash
   yarn
   yarn start
   ```

| Command | What it does |
| --- | --- |
| `yarn test` | Unit and component tests |
| `yarn test:e2e` | End-to-end tests, desktop and mobile |
| `yarn typecheck` | TypeScript only |
| `yarn build` | Type-check and build for production |
| `yarn storybook` | Component stories |
