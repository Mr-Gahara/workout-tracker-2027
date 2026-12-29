import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { WorkoutPlayer } from "@/components/workout-player-loader";
import { requireLogin } from "@/lib/auth";
import { now } from "@/lib/clock";
import { guideFor } from "@/lib/guide";
import { isMuscle, planFor, todayWib } from "@/lib/plan";
import { buildSteps } from "@/lib/player";
import { workoutFor } from "@/lib/workout";

export const metadata: Metadata = { title: "Workout" };

export default async function WorkoutPage() {
  await requireLogin();
  const today = todayWib(now());
  const plan = planFor(today);
  const guide = plan && guideFor(plan);
  const workout = plan && workoutFor(plan);
  if (!guide || !workout) redirect("/");
  return <WorkoutPlayer key={today} date={today} steps={buildSteps(guide, workout)} muscles={plan.items.filter(isMuscle)} />;
}
