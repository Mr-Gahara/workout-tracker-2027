import { ExerciseGuide, FigureLegend } from "@/components/exercise-guide";
import type { Workout } from "@/lib/workout";

/** Semua gerakan hari ini, langsung dengan gambarnya. */
export function WorkoutList({ title, workout }: { title: string; workout: Workout }) {
  const { exercises, cardio } = workout;
  return (
    <details className="moves" open>
      <summary>
        {title} <span className="muted">{exercises.length} gerakan{cardio && " dan kardio"}</span>
      </summary>
      <FigureLegend />
      <ol>
        {exercises.map(({ name, unit, sets, reps, rest }, i) => (
          <li key={name} className="wide">
            <div>
              <strong>{i + 1}. {name}</strong>
              <p>{sets} set × {reps} {unit}</p>
              <p className="small muted">Istirahat {rest} detik tiap set</p>
            </div>
            <ExerciseGuide name={name} />
          </li>
        ))}
        {cardio && (
          <li className="wide">
            <div>
              <strong>Kardio: {cardio.name.toLowerCase()}</strong>
              <p>{cardio.minutes} menit, santai</p>
            </div>
            <ExerciseGuide name={cardio.name} />
          </li>
        )}
      </ol>
    </details>
  );
}
