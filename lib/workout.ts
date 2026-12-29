import { SESSIONS, type Session } from "./exercises.ts";
import { PHASES, dayName, type DayPlan } from "./plan.ts";

export type WorkoutMove = { name: string; unit: string; sets: number; reps: number; rest: number };
export type Workout = { exercises: WorkoutMove[]; cardio: { name: string; minutes: number } | null };

export const LIGHT_CYCLES = [1, 4, 7, 10, 13];
export const HEAVY_CYCLES = [3, 6, 9, 13];

/** Minggu ringan 2 set. Di siklus berat, gerakan nomor 1 dan 2 jadi 4 set. */
export function setsFor(cycle: number, week: number, index: number) {
  if (week === 1 && LIGHT_CYCLES.includes(cycle)) return 2;
  return index < 2 && HEAVY_CYCLES.includes(cycle) ? 4 : 3;
}
export const restFor = (index: number) => (index < 2 ? 90 : 60);

/** Berapa kali sesi ini sudah muncul sebelumnya di fasenya. */
const occurrence = ({ weeks }: Session, cycleInPhase: number, week: number) =>
  weeks === "semua minggu" ? cycleInPhase * 4 + week - 1 : cycleInPhase * 2 + (week > 2 ? 1 : 0);

/** Latihan persis untuk tanggal ini. Rest day tidak punya latihan. */
export function workoutFor(plan: DayPlan): Workout | null {
  const { cycle, week } = plan;
  if (plan.rest || !cycle || !week) return null;
  const phase = PHASES.find(({ cycles }) => cycles.some(({ number }) => number === cycle))!;
  const parity = week % 2 === 1 ? "minggu 1 dan 3" : "minggu 2 dan 4";
  const session = SESSIONS[phase.number - 1].find(
    ({ day, weeks }) => day === dayName(plan.date) && (weeks === "semua minggu" || weeks === parity),
  )!;
  const index = occurrence(session, cycle - phase.cycles[0].number, week);
  return {
    exercises: session.exercises.map(({ name, unit, reps }, i) => ({
      name, unit, reps: reps[index], sets: setsFor(cycle, week, i), rest: restFor(i),
    })),
    cardio: session.cardio ? { name: session.cardio.name, minutes: session.cardio.minutes[index] } : null,
  };
}

/** Set dan jumlah di awal dan akhir fase, untuk halaman detail fase. */
export function progression(phaseNumber: number, session: Session, index: number) {
  const { cycles } = PHASES[phaseNumber - 1];
  const { reps } = session.exercises[index];
  const late = session.weeks === "minggu 1 dan 3" ? 3 : 4;
  const early = session.weeks === "minggu 2 dan 4" ? 2 : 1;
  return {
    from: { sets: setsFor(cycles[0].number, early, index), reps: reps[0] },
    to: { sets: setsFor(cycles[cycles.length - 1].number, late, index), reps: reps[reps.length - 1] },
  };
}
