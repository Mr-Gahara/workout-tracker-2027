// Menghitung gambar di antara dua posisi, supaya tangan dan kaki mengayun tanpa memendek.

import type { Frame, P } from "./pose.ts";

const round = (value: number) => Math.round(value * 10) / 10;
const mix = (a: P, b: P, t: number): P => [round(a[0] + (b[0] - a[0]) * t), round(a[1] + (b[1] - a[1]) * t)];
const gap = (a: P, b: P) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const angle = (a: P, b: P) => Math.atan2(b[1] - a[1], b[0] - a[0]);

/** Ruas berputar dari arah a ke arah b lewat jalan terdekat. */
function turn(from: P, a: [P, P], b: [P, P], t: number): P {
  const [start, length] = [angle(...a), gap(...a) + (gap(...b) - gap(...a)) * t];
  let change = angle(...b) - start;
  if (change > Math.PI) change -= 2 * Math.PI;
  if (change < -Math.PI) change += 2 * Math.PI;
  // Ruas yang mengarah ke mata kita sangat pendek, jadi cukup digeser.
  if (Math.min(gap(...a), gap(...b)) < 5) {
    const [end, way] = [mix(a[1], b[1], t), mix(a[0], b[0], t)];
    return [round(from[0] + end[0] - way[0]), round(from[1] + end[1] - way[1])];
  }
  return [round(from[0] + length * Math.cos(start + change * t)), round(from[1] + length * Math.sin(start + change * t))];
}

const FLOOR = 94;

/** Garis tangan atau kaki. Ujung yang menapak tetap di tempatnya. */
function part(a: P[], b: P[], t: number, straight = false): P[] {
  if (straight || a.length < 3 || a.length !== b.length) return a.map((point, i) => mix(point, b[i] ?? point, t));
  const planted = gap(a[2], b[2]) < 1.5 || (a[2][1] > FLOOR && b[2][1] > FLOOR);
  if (planted) return a.map((point, i) => mix(point, b[i], t));
  const out: P[] = [mix(a[0], b[0], t)];
  for (let i = 1; i < a.length; i++) out.push(turn(out[i - 1], [a[i - 1], a[i]], [b[i - 1], b[i]], t));
  // Kaki yang melangkah tidak boleh menembus lantai.
  return out.map(([x, y]) => [x, Math.min(y, Math.max(101, a[a.length - 1][1], b[b.length - 1][1]))]);
}

export function tween(a: Frame, b: Frame, t: number): Frame {
  if (t <= 0 || b.cut) return a;
  if (t >= 1) return b;
  const points = (from?: P[], to?: P[]) => from && to && from.map((point, i) => mix(point, to[i] ?? point, t));
  const near = a.near.map((item, i) => part(item, b.near[i], t, b.toward));
  const far = a.far?.map((item, i) => part(item, b.far![i], t, b.toward));
  return {
    ...b, near, far,
    head: a.head && b.head && mix(a.head, b.head, t),
    torso: points(a.torso, b.torso)!,
    trunk: points(a.trunk, b.trunk),
    work: a.work?.map((item, i) => points(item, b.work![i])!),
    stretch: points(a.stretch, b.stretch),
    bag: a.bag && b.bag && mix(a.bag, b.bag, t),
    towel: points(a.towel, b.towel),
  };
}

/** Bentuk yang sama berarti gambarnya bisa bergerak mulus dari satu posisi ke posisi lain. */
const shape = ({ torso, trunk, near, far = [], bag, towel, top, head, stretch, work = [] }: Frame) =>
  JSON.stringify([torso.length, !!trunk, near.map((item) => item.length), far.map((item) => item.length), !!bag, !!towel, !!top, !!head, !!stretch, work.length]);

/** Posisi yang bisa dianimasikan bersama posisi pertama. */
export const sameShape = (frames: Frame[]) => frames.filter((frame) => shape(frame) === shape(frames[0]));

const HOLD = 0.5;
const MOVE = 0.9;
const STEPS = 5;
export type Timeline = { seconds: number; times: number[]; frames: Frame[] };

/** Urutan gambar untuk satu putaran. loop berarti berputar terus tanpa berhenti di tiap posisi. */
export function timeline(frames: Frame[], loop = false): Timeline {
  const keys: [number, Frame][] = [];
  let now = 0;
  frames.forEach((frame, i) => {
    const next = frames[(i + 1) % frames.length];
    if (loop) {
      keys.push([now, frame]);
      now += 2.4 / frames.length;
      return;
    }
    keys.push([now, frame], [now + HOLD, frame]);
    now += HOLD;
    if (next.cut) return;
    for (let step = 1; step < STEPS; step++) {
      const t = step / STEPS;
      keys.push([now + MOVE * t, tween(frame, next, t * t * (3 - 2 * t))]);
    }
    now += MOVE;
  });
  keys.push([now, frames[0]]);
  return { seconds: now, times: keys.map(([time]) => time / now), frames: keys.map(([, frame]) => frame) };
}
