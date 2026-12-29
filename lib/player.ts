import { HOW_TO } from "./exercises.ts";
import type { Guide } from "./guide.ts";
import type { Muscle } from "./plan.ts";
import type { Workout } from "./workout.ts";

export type StepKind = "pemanasan" | "latihan" | "kardio" | "pendinginan";
export type Step = {
  kind: StepKind;
  name: string;
  /** Takaran satu set, misalnya "8 kali" atau "30 detik per sisi". */
  dose: string;
  sets: number;
  /** Istirahat sesudah tiap set, dalam detik. */
  rest: number;
  /** Lama satu set. null berarti dihitung dengan jumlah ulangan. */
  seconds: number | null;
  /** 2 kalau waktunya berlaku untuk tiap sisi. */
  sides: 1 | 2;
  how: string;
};

/** "20–30 detik per sisi" menjadi 30 detik, dua sisi. */
export function parseDose(dose: string): { seconds: number | null; sides: 1 | 2 } {
  const match = dose.match(/(\d+) (detik|menit)/);
  const seconds = match ? Number(match[1]) * (match[2] === "menit" ? 60 : 1) : null;
  return { seconds, sides: seconds !== null && dose.includes("per sisi") ? 2 : 1 };
}

export function buildSteps(guide: Guide, workout: Workout): Step[] {
  const stretch = (kind: StepKind) => ({ name, dose, how }: Guide["warmup"][number]): Step => ({
    kind, name, dose, how, sets: 1, rest: 0, ...parseDose(dose),
  });
  const { cardio } = workout;
  return [
    ...guide.warmup.map(stretch("pemanasan")),
    ...workout.exercises.map(({ name, unit, reps, sets, rest }): Step => {
      const dose = `${reps} ${unit}`;
      return { kind: "latihan", name, dose, sets, rest, how: HOW_TO[name].how, ...parseDose(dose) };
    }),
    ...(cardio
      ? [{ kind: "kardio" as const, name: cardio.name, dose: `${cardio.minutes} menit`, sets: 1, rest: 0, seconds: cardio.minutes * 60, sides: 1 as const, how: HOW_TO[cardio.name].how }]
      : []),
    ...guide.cooldown.map(stretch("pendinginan")),
  ];
}

/** siap: menunggu tombol mulai. jalan: set berlangsung. istirahat: hitung mundur istirahat. */
export type Mode = "siap" | "jalan" | "istirahat" | "selesai";
export type Player = {
  step: number;
  set: number;
  side: 1 | 2;
  mode: Mode;
  /** Kapan timer terakhir dijalankan. null berarti sedang dijeda. */
  since: number | null;
  /** Milidetik yang sudah lewat sebelum `since`. */
  elapsed: number;
  /** Lama hitung mundur dalam detik. null berarti timernya menghitung naik. */
  length: number | null;
  startedAt: number | null;
  finishedAt: number | null;
  /** Urutan langkah yang diselesaikan, bukan dilewati. */
  done: number[];
  /** Bertambah tiap hitung mundur habis, untuk membunyikan tanda. */
  bells: number;
};

export type Action =
  | { type: "mulai" | "jeda" | "lanjut" | "selesai-set" | "tik"; now: number }
  | { type: "tambah-istirahat" | "lewati-istirahat" | "ulangi" }
  | { type: "pindah"; step: number; now: number }
  | { type: "awal" };

export const INITIAL: Player = {
  step: 0, set: 1, side: 1, mode: "siap", since: null, elapsed: 0, length: null,
  startedAt: null, finishedAt: null, done: [], bells: 0,
};

const STOPPED = { since: null, elapsed: 0, length: null } as const;

export const elapsedMs = ({ since, elapsed }: Player, now: number) => elapsed + (since === null ? 0 : Math.max(0, now - since));
/** Detik yang ditampilkan: sisa waktu, atau waktu berjalan kalau tidak ada batasnya. */
export function shownSeconds(state: Player, now: number) {
  const passed = elapsedMs(state, now) / 1000;
  return state.length === null ? Math.floor(passed) : Math.max(0, Math.ceil(state.length - passed));
}

/** Otot yang semua gerakannya sudah dikerjakan. Yang dilewati sebagian tidak ikut. */
export function trainedMuscles(steps: Step[], done: number[], muscles: Muscle[]): Muscle[] {
  return muscles.filter((muscle) =>
    // Di hari satu otot, gerakan bantu dari kelompok lain tetap milik otot itu.
    steps.every(({ kind, name }, i) => kind !== "latihan" || done.includes(i) || (muscles.length > 1 && HOW_TO[name].muscle !== muscle)),
  );
}

function moveTo(state: Player, steps: Step[], step: number, now: number): Player {
  if (step >= steps.length) return { ...state, ...STOPPED, step: steps.length - 1, mode: "selesai", finishedAt: now };
  return { ...state, ...STOPPED, step: Math.max(0, step), set: 1, side: 1, mode: "siap", finishedAt: null };
}

function finishSet(state: Player, steps: Step[], now: number): Player {
  const step = steps[state.step];
  if (state.side < step.sides) return { ...state, ...STOPPED, side: 2, mode: "siap" };

  const last = state.set >= step.sets;
  const next = last
    ? moveTo({ ...state, done: [...new Set([...state.done, state.step])] }, steps, state.step + 1, now)
    : { ...state, ...STOPPED, set: state.set + 1, side: 1 as const };
  if (next.mode === "selesai") return next;
  // Sesudah gerakan terakhir tidak perlu menunggu istirahat.
  const resting = step.rest > 0 && steps[next.step].kind === "latihan";
  return resting ? { ...next, mode: "istirahat", since: now, elapsed: 0, length: step.rest } : { ...next, mode: "siap" };
}

/** Semua perpindahan mode latihan. Set berikutnya tidak pernah mulai sendiri. */
export function advance(state: Player, action: Action, steps: Step[]): Player {
  switch (action.type) {
    case "mulai":
      if (state.mode !== "siap") return state;
      return {
        ...state, mode: "jalan", since: action.now, elapsed: 0, length: steps[state.step].seconds,
        startedAt: state.startedAt ?? action.now,
      };
    case "jeda":
      return state.mode === "jalan" ? { ...state, elapsed: elapsedMs(state, action.now), since: null } : state;
    case "lanjut":
      return state.mode === "jalan" && state.since === null ? { ...state, since: action.now } : state;
    case "selesai-set":
      return state.mode === "jalan" ? finishSet(state, steps, action.now) : state;
    case "tik": {
      if (state.since === null || state.length === null) return state;
      if (elapsedMs(state, action.now) < state.length * 1000) return state;
      const rung = { ...state, bells: state.bells + 1 };
      return state.mode === "istirahat" ? { ...rung, ...STOPPED, mode: "siap" } : finishSet(rung, steps, action.now);
    }
    case "tambah-istirahat":
      return state.mode === "istirahat" ? { ...state, length: (state.length ?? 0) + 15 } : state;
    case "lewati-istirahat":
      return state.mode === "istirahat" ? { ...state, ...STOPPED, mode: "siap" } : state;
    case "ulangi":
      return state.mode === "jalan" ? { ...state, ...STOPPED, mode: "siap" } : state;
    case "pindah":
      return moveTo(state, steps, action.step, action.now);
    case "awal":
      return INITIAL;
  }
}
