# FitForge

FitForge is a responsive fitness-planning MVP built with React 18, TypeScript, Vite, Tailwind CSS v3 and Zustand. It includes profile-based calorie estimates, meal planning, a muscle explorer, workout planning, PDF exports and an optional Gemini-powered recipe swap endpoint.

## Features

- Browser-only profile and plan persistence using Zustand persist/localStorage; no login or database.
- BMI, Mifflin–St Jeor BMR, estimated TDEE, goal calorie target, macros, water estimate and BMI reference weight range.
- Meal planner with 30 starter recipes, diet/allergy filtering, today and Monday–Sunday plans, local swaps, AI swaps and recipe details.
- Macro donut chart and PDF export for a day or full week.
- Interactive front/back SVG muscle explorer, exercise technique cues, equipment filter and add-to-workout library.
- Weekly training split, completion tracking, exercise swapping/removal, cardio estimates and PDF export.
- Responsive navigation, light/dark mode and toast notifications.

## Screenshots

Add screenshots after running the app:

- `docs/screenshots/dashboard.png`
- `docs/screenshots/meal-planner.png`
- `docs/screenshots/muscle-explorer.png`
- `docs/screenshots/workout-planner.png`

## Local setup

Requirements: Node.js 20 or newer and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, normally `http://localhost:5173`.

To run the Vercel serverless API locally, install the Vercel CLI and run:

```bash
npx vercel dev
```

Without `GEMINI_API_KEY`, AI Swap returns an error and the frontend automatically falls back to a local recipe swap. The rest of the app works without a key. For local AI testing, create `.env.local` and add `GEMINI_API_KEY=your_key` (never commit this file).

## Deploy on Vercel (free tier)

1. Create a GitHub repository and push this project (commands below).
2. Sign in to Vercel using GitHub and choose **Add New → Project**.
3. Import the FitForge repository.
4. Keep the detected Vite settings: build command `npm run build`, output directory `dist`.
5. Under **Settings → Environment Variables**, add `GEMINI_API_KEY` with a key created in Google AI Studio. Optionally add `GEMINI_MODEL` (defaults to `gemini-2.5-flash`). Apply to Production and Preview as needed.
6. Click **Deploy**. After deployment, test all four routes, refresh a nested route, generate a meal plan, and test AI Swap.
7. If you did not add a key, test AI Swap anyway: it should show the local fallback toast.

### Push to GitHub later

From the project directory:

```bash
git init
git add .
git commit -m "Build FitForge fitness app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/fitforge.git
git push -u origin main
```

Replace the remote URL with your own GitHub repository URL. `.env` and `.env.local` are ignored by Git. Never paste an API key into source code or commit it.

## AI design notes

- The browser calls `/api/ai-swap`; the Gemini key is read only by the Vercel function from `GEMINI_API_KEY`.
- Gemini is requested in JSON mode with a response schema. The endpoint validates recipe fields, calorie tolerance and ingredient-name allergen terms, and retries once if validation fails.
- The endpoint uses an in-memory, per-instance response cache keyed by the request body. Serverless instances can restart, so this is a best-effort cache rather than durable global caching.
- The frontend tracks five AI attempts per browser per local calendar day. The counter is stored in localStorage and is a client-side convenience limit, not abuse-proof server-side enforcement.
- On timeout, offline errors, missing key, quota, invalid JSON or server validation errors, the frontend uses a local rule-based alternative and displays a fallback toast.
- Nutrition targets are calculated in application code; AI only proposes a recipe.

## Known limitations

- No account sync or cloud database; browser data stays in localStorage on the current device/browser.
- The five-call daily limit is client-side and can be reset by clearing browser storage. Add server-side rate limiting if operating publicly at scale.
- The in-memory cache is not shared across serverless instances.
- Recipe nutrition values and ingredient/allergen matching are estimates. Ingredient aliases and cross-contamination cannot be guaranteed.
- Meal selection uses a small static recipe dataset. Some diet/allergy combinations may have fewer alternatives, and daily totals may not land exactly on the calorie target.
- Activity factors, calorie targets, water intake and cardio calorie estimates are rough estimates, not medical advice.
- The SVG body diagram is an educational illustration, not an anatomical atlas. Muscle boundaries are simplified.
- Workout templates are generic starting points. The generated split respects weekly training-day count but does not replace individual coaching or clinical assessment.
- AI recipe validation checks structure, calories and ingredient-name allergen terms; it cannot independently verify nutrition labels or safety.

## Safety

For informational purposes only; not medical advice. Consult a qualified healthcare professional before making significant dietary or training changes, especially if you have a medical condition, injury, pregnancy, or history of disordered eating. Stop exercise if you experience pain or concerning symptoms.
