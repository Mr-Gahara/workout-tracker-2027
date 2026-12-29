"use client";

import { ExerciseGuide, FigureLegend } from "@/components/exercise-guide";
import { useT } from "@/components/lang";
import type { Workout } from "@/lib/workout";

/** Semua gerakan hari ini, langsung dengan gambarnya. */
export function WorkoutList({ title, workout }: { title: string; workout: Workout }) {
  const t = useT();
  const { exercises, cardio } = workout;
  return (
    <details className="moves" open>
      <summary>
        {title} <span className="muted">{t(cardio ? "{n} gerakan dan kardio" : "{n} gerakan", { n: exercises.length })}</span>
      </summary>
      <FigureLegend />
      <ol>
        {exercises.map(({ name, unit, sets, reps, rest }, i) => (
          <li key={name} className="wide">
            <div>
              <strong>{i + 1}. {t(name)}</strong>
              <p>{sets} set{t.lang === "en" && "s"} × {reps} {t(unit)}</p>
              <p className="small muted">{t("Istirahat {rest} detik tiap set", { rest })}</p>
            </div>
            <ExerciseGuide name={name} />
          </li>
        ))}
        {cardio && (
          <li className="wide">
            <div>
              <strong>{t("Kardio")}: {t(cardio.name).toLowerCase()}</strong>
              <p>{t("{n} menit, santai", { n: cardio.minutes })}</p>
            </div>
            <ExerciseGuide name={cardio.name} />
          </li>
        )}
      </ol>
    </details>
  );
}
