
import { useEffect } from 'react';
import { useStore } from '../store/useStore';
import {
  generateWorkouts,
  swapWorkoutExercise,
} from '../lib/workoutPlanner';
import { exportWorkoutPdf } from '../lib/pdf';
import {
  Download,
  RefreshCw,
  Trash2,
  CheckCircle2,
  Plus,
} from 'lucide-react';

export default function WorkoutPlanner() {
  const profile = useStore((s) => s.profile);
  const workouts = useStore((s) => s.workouts);
  const setWorkouts = useStore((s) => s.setWorkouts);
  const update = useStore((s) => s.updateWorkout);
  const custom = useStore((s) => s.customExercises);
  const toast = useStore((s) => s.addToast);

  // Generate workouts only when a profile exists.
  useEffect(() => {
    if (!profile || workouts.length > 0) return;

    setWorkouts(generateWorkouts(profile!));
  }, [profile, workouts.length, setWorkouts]);

  // Prevent the planner from rendering without a profile.
  if (!profile) {
    return (
      <div className="rounded-2xl border bg-white p-6 dark:border-slate-800 dark:bg-slate-950">
        <h1 className="mb-4 text-2xl font-extrabold">
          Workout Planner
        </h1>

        <p className="mb-4 text-sm text-slate-500">
          Create a profile before generating your training split.
        </p>

        <a
          href="/"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm text-white"
        >
          Go to dashboard
        </a>
      </div>
    );
  }

  const active = workouts.filter(
    (w) => w.exercises.length > 0
  ).length;

  const done = workouts.filter(
    (w) => w.completed && w.exercises.length > 0
  ).length;

  function regenerate() {
    setWorkouts(generateWorkouts(profile!));
    toast('Weekly workout split regenerated.', 'success');
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">
            Training workspace
          </p>

          <h1 className="text-3xl font-extrabold">
            Workout Planner
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            A weekly split based on your goal, experience and equipment.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={regenerate}
            className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold"
          >
            <RefreshCw size={16} />
            Regenerate
          </button>

          <button
            onClick={() => exportWorkoutPdf(workouts)}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white"
          >
            <Download size={16} />
            Download PDF
          </button>
        </div>
      </header>

      <div className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex justify-between text-sm">
          <span className="font-semibold">Weekly completion</span>
          <b>
            {done}/{active} sessions
          </b>
        </div>

        <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-emerald-500"
            style={{
              width: `${active ? (done / active) * 100 : 0}%`,
            }}
          />
        </div>
      </div>

      {custom.length > 0 && (
        <div className="rounded-2xl border bg-indigo-50 p-4 text-sm dark:border-indigo-900 dark:bg-indigo-950/30">
          <b>Saved from Muscle Explorer:</b>{' '}
          {custom.map((x) => x.name).join(', ')}. Use the Add buttons
          inside a training day to include them.
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        {workouts.map((day) => (
          <article
            key={day.day}
            className="rounded-2xl border bg-white p-5 dark:border-slate-800 dark:bg-slate-950"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
                  {day.day}
                </p>

                <h2 className="mt-1 text-xl font-extrabold">
                  {day.focus}
                </h2>
              </div>

              {day.exercises.length > 0 ? (
                <label className="flex items-center gap-2 text-xs font-semibold">
                  <input
                    type="checkbox"
                    checked={day.completed}
                    onChange={(e) =>
                      update(day.day, (d) => ({
                        ...d,
                        completed: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-indigo-600"
                  />
                  Completed
                </label>
              ) : (
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-500 dark:bg-slate-800">
                  Recovery
                </span>
              )}
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold uppercase text-slate-400">
                Warm-up
              </p>

              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {day.warmup.join(' · ')}
              </p>
            </div>

            {day.exercises.length > 0 && (
              <div className="mt-4 space-y-2">
                {day.exercises.map((exercise, i) => (
                  <div
                    key={`${exercise.id}-${i}`}
                    className="flex items-center gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-900"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">
                        {exercise.name}
                      </p>

                      <p className="text-xs text-slate-400">
                        {exercise.muscle} · {exercise.sets} ×{' '}
                        {exercise.reps} · {exercise.rest}s rest
                      </p>
                    </div>

                    <button
                      aria-label={`Swap ${exercise.name}`}
                      onClick={() =>
                        update(day.day, (d) => ({
                          ...d,
                          exercises: d.exercises.map((x, j) =>
                            j === i
                              ? swapWorkoutExercise(x, profile!)
                              : x
                          ),
                        }))
                      }
                      className="rounded-lg border p-2"
                    >
                      <RefreshCw size={14} />
                    </button>

                    <button
                      aria-label={`Remove ${exercise.name}`}
                      onClick={() =>
                        update(day.day, (d) => ({
                          ...d,
                          exercises: d.exercises.filter(
                            (_, j) => j !== i
                          ),
                        }))
                      }
                      className="rounded-lg border p-2 text-red-500"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {day.exercises.length > 0 && custom.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {custom.map((exercise) => (
                  <button
                    key={exercise.id}
                    onClick={() =>
                      update(day.day, (d) => ({
                        ...d,
                        exercises: [
                          ...d.exercises,
                          {
                            id: exercise.id,
                            name: exercise.name,
                            muscle: exercise.muscle,
                            sets: 3,
                            reps: '8–12',
                            rest: 90,
                            equipment: exercise.equipment,
                          },
                        ],
                      }))
                    }
                    className="inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-xs"
                  >
                    <Plus size={12} />
                    {exercise.name}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-4">
              <p className="text-xs font-bold uppercase text-slate-400">
                Cardio suggestion
              </p>

              <p className="mt-1 text-sm">
                {day.cardio} · approximately {day.cardioCalories} kcal
              </p>
            </div>

            <div className="mt-4">
              <p className="text-xs font-bold uppercase text-slate-400">
                Cool-down
              </p>

              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                {day.cooldown.join(' · ')}
              </p>
            </div>

            {day.completed && (
              <p className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
                <CheckCircle2 size={14} />
                Session complete
              </p>
            )}
          </article>
        ))}
      </div>

      <p className="text-xs text-slate-400">
        Training templates are general examples. Adjust loads and exercise
        selection to your ability; stop if you experience pain.
      </p>
    </div>
  );
}
