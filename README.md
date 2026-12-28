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
