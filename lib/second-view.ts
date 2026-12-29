// Sudut pandang kedua untuk setiap gerakan, tetap gambar datar.
// Tinggi tiap sendi diambil dari gambar samping, jadi cukup menulis seberapa lebar
// siku, tangan, lutut, dan kaki dari garis tengah badan.

import { EXERCISE_FIGURES } from "./exercise-figures.ts";
import { FIGURES } from "./figures.ts";
import { kneePlank, paint, plank, pose, type Frame, type P } from "./pose.ts";
import { sameShape } from "./tween.ts";

export type Angle =
  | "Dari samping" | "Dari depan" | "Dari belakang" | "Dari atas" | "Dari arah kaki" | "Dari arah kepala";
export type Clip = { angle: Angle; frames: Frame[]; loop?: boolean };

/** Satu angka untuk semua posisi, atau satu angka per posisi. */
type Wide = number | number[];
type Widths = {
  elbow?: Wide; hand?: Wide; knee?: Wide; foot?: Wide;
  /** Sisi seberang. Bawaannya sama dengan sisi dekat. */
  farElbow?: Wide; farHand?: Wide; farKnee?: Wide; farFoot?: Wide;
  /** Tangan seberang yang diam: letak siku dan tangan [lebar, turun dari bahu]. */
  rest?: [P, P];
  /** Badan bergeser ke samping. */
  shift?: Wide;
};

const pick = (value: Wide | undefined, i: number, other: number) => (Array.isArray(value) ? value[i] ?? other : value ?? other);
const CENTER = 60;

const isLying = ({ torso }: Frame) => Math.abs(torso[0][0] - torso[torso.length - 1][0]) > 22;
const isReaching = ({ torso, near }: Frame) => near[0][2][0] > torso[0][0] + 12;

function turnTo(side: Frame, angle: Angle, widths: Widths, i: number, all = [side]): Frame {
  const { torso, head, far = [] } = side;
  const [shoulder, hip] = [torso[0], torso[torso.length - 1]];
  const above = angle === "Dari atas";
  // Baring telentang digambar dengan kepala di kiri, tengkurap di kanan.
  const supine = shoulder[0] < hip[0];
  const height = ([x, y]: P) => (above ? (supine ? x + 2 : 116 - x) : y);
  const front = above ? supine : angle === "Dari depan";
  // Sisi dekat ada di kiri gambar kalau orangnya menghadap kita.
  const side0 = front || angle === "Dari arah kaki" ? -1 : 1;
  const shift = pick(widths.shift, i, 0);
  const at = (point: P, wide: number, sign: number): P => [Math.round((CENTER + wide * sign) * 10) / 10, Math.round(height(point) * 10) / 10];
  const isLeg = (part: P[]) => Math.hypot(part[0][0] - hip[0], part[0][1] - hip[1]) < 3;
  const arm = (part: P[], elbow: number, hand: number, sign: number): P[] =>
    [at(shoulder, 8, sign), at(part[1], elbow, sign), at(part[2], hand, sign)].map(([x, y], j): P => (j ? [x, y] : [x + shift, y + (above ? 1 : 1)]));
  const leg = (part: P[], knee: number, foot: number, sign: number): P[] => {
    const start = at(hip, 4, sign);
    const ankle = at(part[2], foot, sign);
    const toe = part[3] ? height(part[3]) - height(part[2]) : 0;
    return [[start[0] + shift, start[1]], at(part[1], knee, sign), ankle, [ankle[0] + sign * 1.5, ankle[1] + (above ? toe : Math.max(-6, Math.min(3, toe + 3)))]];
  };
  const farArm = far.find((part) => !isLeg(part));
  const farLeg = far.find(isLeg);
  const nearArm = side.near.find((part) => !isLeg(part)) ?? farArm!;
  const nearLeg = side.near.find(isLeg) ?? farLeg!;
  const elbow = pick(widths.elbow, i, 11);
  const hand = pick(widths.hand, i, 11);
  const knee = pick(widths.knee, i, 5);
  const foot = pick(widths.foot, i, 6);
  const { rest } = widths;
  const arms = [
    arm(nearArm, elbow, hand, side0),
    rest
      ? [at(shoulder, 8, -side0), [CENTER - side0 * rest[0][0], height(shoulder) + rest[0][1]] as P, [CENTER - side0 * rest[1][0], height(shoulder) + rest[1][1]] as P]
      : arm(farArm ?? nearArm, pick(widths.farElbow, i, elbow), pick(widths.farHand, i, hand), -side0),
  ];
  const legs = [
    leg(nearLeg, knee, foot, side0),
    leg(farLeg ?? nearLeg, pick(widths.farKnee, i, knee), pick(widths.farFoot, i, foot), -side0),
  ];
  // Bagian yang paling dekat dengan mata digambar terakhir.
  const lying = all.every(isLying);
  const headFirst = angle === "Dari depan" || angle === "Dari arah kepala";
  const reaching = angle === "Dari belakang" && all.every(isReaching);
  const behind = above ? [] : reaching || (lying && !headFirst) ? arms : lying ? legs : [];
  const [sy, hy] = [height(shoulder), height(hip)];
  const trunk: P[] = [[CENTER + shift - 7, sy + 1], [CENTER + shift + 7, sy + 1], [CENTER + shift + 4, hy], [CENTER + shift - 4, hy]];
  // Tas di satu tangan menggantung di sisi tangan itu.
  const bag = side.bag && ([hand > 8 ? CENTER + side0 * hand : CENTER, height(side.bag)] as P);
  return {
    head: head && [CENTER + shift, height(head)],
    face: front ? "depan" : "belakang",
    headBehind: lying && !above && !headFirst,
    torso: [[CENTER + shift, sy], [CENTER + shift, hy]],
    trunk,
    toward: true,
    near: [...arms, ...legs].filter((part) => !behind.includes(part)),
    far: behind,
    ...(bag && { bag }),
    ...(above && { top: true }),
  };
}

const LAIN: Record<string, { angle: Angle; widths: Widths; props?: Partial<Frame> }> = {};
const add = (names: string[], angle: Angle, widths: Widths = {}, props?: Partial<Frame>) =>
  names.forEach((name) => { LAIN[name] = { angle, widths, props }; });

const SEAT: Frame["chair"] = [44, 76, 81];
const BOARD: Partial<Frame> = { board: [22, 98] };
const HANG: [P, P] = [[11, 17], [11, 33]];

// Lengan
add(["Curl Handuk Kaki"], "Dari depan", { elbow: 11, hand: [7, 8], knee: 6, foot: 6, rest: [[12, 15], [8, 27]] }, { chair: SEAT });
add(["Curl Tas Ransel", "Tahan Curl Tas"], "Dari depan", { elbow: 11, hand: 5 });
add(["Curl Tas Satu Lengan"], "Dari depan", { elbow: 11, hand: 11, rest: HANG });
add(["Push-up Sempit Lutut"], "Dari depan", { elbow: [9, 14], hand: 9 });
add(["Push-up Diamond Lutut", "Push-up Diamond"], "Dari depan", { elbow: [9, 20], hand: 3 });
add(["Ekstensi Trisep Dinding"], "Dari belakang", { elbow: [10, 12], hand: 9 }, BOARD);
add(["Ekstensi Trisep Meja"], "Dari belakang", { elbow: [10, 12], hand: 9 }, { table: [28, 92, 77] });
add(["Dip Kursi"], "Dari depan", { elbow: [11, 14], hand: 12 }, { chair: SEAT });
// Dada
add(["Push-up Dinding", "Push-up dinding"], "Dari belakang", { elbow: [12, 20], hand: 14 }, BOARD);
add(["Push-up Miring"], "Dari belakang", { elbow: [12, 21], hand: 14 }, { chair: SEAT });
add(["Push-up Lutut", "Push-up Negatif", "Push-up", "Push-up Jeda", "Tahan Push-up Bawah"], "Dari depan", { elbow: [13, 24, 24], hand: 14 });
add(["Plank Tangan Lurus"], "Dari depan", { elbow: 11, hand: 12 });
add(["Push-up Lebar"], "Dari depan", { elbow: [21, 33], hand: 28 });
add(["Push-up Menurun"], "Dari depan", { elbow: [13, 24], hand: 14 }, { chair: SEAT });
// Kaki
add(["Squat", "Squat Jeda", "Squat pelan"], "Dari depan", { elbow: 9, hand: 8, knee: [7, 13], foot: 9 });
add(["Squat Lompat"], "Dari depan", { elbow: [12, 10, 11], hand: [11, 10, 10], knee: [11, 6, 11], foot: 8 });
add(["Squat Satu Kaki ke Kursi"], "Dari depan", { elbow: 9, hand: 8, knee: [5, 6], foot: 4, farFoot: 7 }, { chair: SEAT });
add(["Lunge Mundur", "Split Squat"], "Dari depan", { elbow: 13, hand: 6, knee: 6, foot: 6 });
add(["Bulgarian Split Squat"], "Dari depan", { elbow: 13, hand: 6, knee: 6, foot: 6 }, { chair: SEAT });
add(["Glute Bridge"], "Dari arah kaki", { elbow: 16, hand: 18, knee: 12, foot: 12 });
add(["Glute Bridge Satu Kaki"], "Dari arah kaki", { elbow: 16, hand: 18, knee: 12, foot: 12, farKnee: 9, farFoot: 8 });
add(["Geser Hamstring"], "Dari atas", { elbow: 13, hand: 14, knee: 8, foot: 7 });
add(["Calf Raise"], "Dari belakang");
add(["Calf Raise Satu Kaki"], "Dari belakang", { elbow: 11, hand: 12, farKnee: 6, farFoot: 7 }, BOARD);
add(["Wall Sit"], "Dari depan", { elbow: 12, hand: 8, knee: 8, foot: 8 }, BOARD);
// Punggung
add(["Row Tas Ransel", "Row Tas Genggam Bawah"], "Dari depan", { elbow: [11, 14], hand: 6 });
add(["Row Tas Satu Lengan"], "Dari belakang", { elbow: [11, 13], hand: 11, farElbow: 10, farHand: 9 }, { chair: SEAT });
add(["Superman", "Tahan Superman"], "Dari depan", { elbow: 13, hand: 14, foot: 7 });
add(["Bird Dog"], "Dari atas", { elbow: 9, hand: 9, knee: 6, foot: 6 });
add(["Geser Tarik Lantai"], "Dari atas", { elbow: [13, 24], hand: 13 });
// Bahu dan core
add(["Pike Push-up"], "Dari depan", { elbow: [12, 22], hand: 13 });
add(["Pike Push-up Kaki Naik"], "Dari depan", { elbow: [12, 22], hand: 13 }, { chair: SEAT });
add(["Press Tas Ransel"], "Dari depan", { elbow: [13, 11], hand: 6 });
add(["Tap Bahu"], "Dari depan", { elbow: [12, 13], hand: [13, -8], farElbow: 12, farHand: 13 });
add(["Jalan Dinding", "Tahan Handstand Dinding"], "Dari belakang", { elbow: 11, hand: 12, foot: 5 }, BOARD);
add(["Plank"], "Dari depan", { elbow: 9, hand: 7 });
add(["Dead Bug"], "Dari atas", { elbow: 9, hand: 9, knee: 6, foot: 6 });
add(["Reverse Crunch", "Angkat Kaki Baring", "Hollow Tekuk", "Hollow Hold"], "Dari atas", { elbow: 12, hand: 13, knee: 5, foot: 5 });
add(["Mountain Climber"], "Dari depan", { elbow: 12, hand: 13, knee: 5, foot: 5 });
add(["V-up"], "Dari atas", { elbow: 9, hand: 8, knee: 5, foot: 5 });
// Kardio
add(["Jalan Cepat", "Jalan-Jogging", "Jogging Santai"], "Dari depan", { elbow: 12, hand: 9, knee: 5, foot: 5 });
// Pemanasan dan pendinginan
add(["Jalan di tempat"], "Dari depan", { elbow: 12, hand: 9, knee: 5, foot: 5 });
add(["Lengkung punggung"], "Dari depan", { elbow: 9, hand: 9, knee: 5, foot: 5 });
add(["Bungkuk pinggul"], "Dari depan", { elbow: 11, hand: 11 });
add(["Tekuk siku tanpa beban"], "Dari depan", { elbow: 11, hand: [12, 10] });
add(["Ayun kaki"], "Dari depan", { elbow: 13, hand: 14, rest: HANG });
add(["Rapatkan tulang belikat"], "Dari belakang", { elbow: [9, 14], hand: 9 });
add(["Lengan bawah"], "Dari depan", { elbow: 10, hand: 4, farElbow: 12, farHand: 3 });
add(["Duduk bersujud"], "Dari atas", { elbow: 11, hand: 10, knee: 9, foot: 5 });
add(["Peluk lutut"], "Dari atas", { elbow: 13, hand: 5, knee: 6, foot: 6 });
add(["Perut tengkurap"], "Dari depan", { elbow: 10, hand: 10, foot: 7 });
add(["Paha depan"], "Dari belakang", { elbow: [11, 13], hand: [11, 6], knee: 5, foot: 5, farElbow: 10, farHand: 11 }, BOARD);
add(["Paha belakang"], "Dari atas", { elbow: 10, hand: 5, knee: 5, foot: 5, farKnee: 16, farFoot: 5 });
add(["Pantat"], "Dari atas", { elbow: 13, hand: 7, knee: 13, foot: -4, farKnee: 6, farFoot: 6 });
add(["Betis di dinding"], "Dari belakang", { elbow: 10, hand: 10 }, BOARD);
add(["Punggung atas"], "Dari depan", { elbow: [16, 13], hand: 3 });

const frontal = (rest: Partial<Frame> & { arms: P[][]; dx?: number; dy?: number; half?: number; legs?: P[][] }): Frame => {
  const { arms, dx = 0, dy = 0, half = 7, legs, ...other } = rest;
  const [x, y] = [60 + dx, 29 + dy];
  return {
    head: [x, y - 12], face: "depan", toward: true, torso: [[x, y], [60, 62]], trunk: [[x - half, y + 1], [x + half, y + 1], [64, 62], [56, 62]],
    near: [...arms, ...(legs ?? [[[56, 62], [55, 81], [54, 100], [52, 103]], [[64, 62], [65, 81], [66, 100], [68, 103]]])], ...other,
  };
};
const mirror = (part: P[]): P[] => part.map(([x, y]) => [120 - x, y]);
const both = (part: P[]) => [part, mirror(part)];
const circle = (count: number, make: (cos: number, sin: number) => Frame) =>
  Array.from({ length: count }, (_, i) => make(Math.cos((2 * Math.PI * i) / count), Math.sin((2 * Math.PI * i) / count)));
const upright = (hand: Parameters<typeof pose>[2], rest: Parameters<typeof pose>[4] = {}) => pose([60, 62], 0, hand, [60, 100], rest);
const PRONE = { toe: 180, farToe: 180 };
const prone = (hand: Parameters<typeof pose>[2], rest: Parameters<typeof pose>[4] = {}) => pose([48, 98], 84, hand, [10, 98], { ...PRONE, ...rest });
const supine = (hand: P, foot: Parameters<typeof pose>[3], rest: Parameters<typeof pose>[4] = {}) => pose([66, 97], -90, hand, foot, rest);

/** Posisi awal untuk gerakan yang ditahan, supaya cara masuknya terlihat. */
const START: Record<string, Frame> = {
  "Tahan Curl Tas": upright([66, 61], { bag: [69, 69], work: ["bisep"] }),
  "Tahan Push-up Bawah": plank([20, 95], 24, [85, 99], { work: ["dada", "trisep"] }),
  "Plank Tangan Lurus": kneePlank([36, 97], 38, [77, 99], { work: ["perut", "bahu"] }),
  "Wall Sit": pose([33, 64], 0, [47, 72], [[44, 82], [51, 100]], { wall: 26, work: ["paha"] }),
  "Tahan Superman": pose([48, 97], 90, [114, 98], [10, 98], { ...PRONE, nod: -20, work: ["punggung", "pantat"] }),
  "Tahan Handstand Dinding": plank([16, 14], -48, [66, 99], { wall: 10, toe: 230, work: ["bahu"] }),
  Plank: kneePlank([32, 97], 16, [[81, 98], [97, 99]], { work: ["perut"] }),
  "Plank Samping": pose([48, 96], 68, [[81, 98], [92, 100]], [12, 97], { farHand: [62, 84], toe: 10, face: "depan", work: ["perut"] }),
  "Hollow Tekuk": supine([66, 99], [[78, 80], [88, 98]], { work: ["perut"] }),
  "Hollow Hold": supine([66, 99], [[78, 80], [88, 98]], { work: ["perut"] }),
  "Lengan bawah": { ...FIGURES["Lengan bawah"][0], near: [[[60, 32], [65, 48], [78, 40], [80, 33]]], far: [[[60, 32], [63, 48], [76, 46]], FIGURES["Lengan bawah"][0].far![1]], stretch: [[65, 47], [77, 41]] },
  "Dada di kusen pintu": { ...FIGURES["Dada di kusen pintu"][0] },
  "Duduk bersujud": { head: [36, 38], torso: [[33, 50], [27, 66], [30, 83]], near: [[[33, 52], [38, 68], [48, 76]], [[30, 82], [52, 97], [22, 98]]], stretch: [[29, 56], [27, 66], [29, 78]] },
  "Peluk lutut": { head: [22, 92], torso: [[34, 95], [68, 96]], near: [[[36, 94], [52, 97], [68, 98]], [[68, 96], [82, 80], [92, 99], [99, 99]]], stretch: [[48, 96], [68, 96]] },
  "Perut tengkurap": { head: [94, 88], torso: [[82, 93], [66, 95], [48, 97]], near: [[[82, 94], [76, 98], [92, 98]], [[48, 97], [28, 97], [8, 98]]], stretch: [[78, 94], [66, 95], [50, 97]] },
  "Paha depan": { ...FIGURES["Paha depan"][0], near: [[[60, 32], [58, 48], [58, 64]], [[60, 62], [60, 81], [55, 99]]], stretch: [[60, 65], [60, 80]] },
  "Paha belakang": { ...FIGURES["Paha belakang"][0], head: [38, 46], torso: [[37, 58], [36, 92]], near: [[[37, 60], [46, 74], [58, 82]], [[36, 92], [64, 95], [94, 97], [96, 88]]], stretch: [[42, 93], [62, 95]] },
  Pantat: { ...FIGURES.Pantat[0], near: [[[32, 92], [48, 96], [64, 97]], [[64, 95], [84, 84], [74, 76]]], far: [[[64, 95], [78, 78], [88, 98], [95, 98]]], stretch: [[66, 94], [82, 85]] },
  "Betis di dinding": { ...FIGURES["Betis di dinding"][0], head: [58, 23], torso: [[56, 35], [52, 66]], near: [[[56, 37], [75, 40], [94, 38]], [[52, 66], [40, 82], [28, 100], [36, 100]]], far: [[[52, 66], [66, 81], [70, 100], [78, 100]]], stretch: [[40, 82], [30, 98]] },
  "Punggung atas": { ...FIGURES["Punggung atas"][0], head: [61, 17], torso: [[60, 29], [59, 45], [58, 62]], near: [[[60, 32], [66, 47], [77, 38]], [[58, 63], [59, 81], [59, 100], [66, 100]]], stretch: [[59, 32], [58, 44], [58, 56]] },
};

const wristFront = circle(8, (c, s) => frontal({ arms: [[[52, 31], [44, 46], [57 + 3 * c, 46 + 5 * s]], [[68, 31], [76, 46], [63 + 3 * c, 46 + 5 * s]]] }));
const kneeOut = (c: number, s: number): P[] => [[60, 62], [77, 70], [84, 86], [84 + 8 * c, 86 + 6 * s]];
const swingArms = (up: number): P[] => [[52, 31], [36, 32 - up / 2], [21, 33 - up]];
const door = (step: number, rest: Partial<Frame> = {}): Frame => ({
  head: [58 + step, 18], torso: [[55 + step, 30], [54 + step * 0.8, 63]],
  near: [[[55 + step, 32], [48 + step * 0.1, 33], [48, 14]], [[54 + step * 0.8, 63], [70, 80], [76, 100], [83, 100]]],
  far: [[[55 + step, 32], [58 + step, 47], [57 + step, 60]], [[54 + step * 0.8, 63], [48, 82], [40, 100], [47, 100]]],
  wall: 45, stretch: [[56 + step, 32], [50, 33]], ...rest,
});
const lungeFrom = pose([60, 62], 0, [64, 61], [68, 100], { farFoot: [56, 100], work: ["paha", "pantat"] });
const footStand: P[][] = [[[56, 62], [55, 81], [54, 100], [52, 103]], [[64, 62], [65, 81], [66, 100], [68, 103]]];
const kneeUp = (sign: number): Frame => frontal({
  arms: sign < 0 ? [[[52, 31], [46, 45], [52, 54]], [[68, 31], [76, 44], [70, 34]]] : [[[52, 31], [44, 44], [50, 34]], [[68, 31], [74, 45], [68, 54]]],
  legs: sign < 0 ? [[[56, 62], [53, 66], [54, 83], [53, 87]], footStand[1]] : [footStand[0], [[64, 62], [67, 66], [66, 83], [67, 87]]],
});
const stepOut = (sign: number): Frame => frontal({
  arms: both([[52, 31], [46, 46], [55, 40]]),
  legs: sign < 0 ? [[[56, 62], [47, 80], [38, 100], [35, 103]], footStand[1]] : [footStand[0], [[64, 62], [73, 80], [82, 100], [85, 103]]],
});
const punch = (sign: number): Frame => frontal({
  arms: sign < 0 ? [[[52, 31], [54, 33], [57, 30]], [[68, 31], [75, 44], [67, 34]]] : [[[52, 31], [45, 44], [53, 34]], [[68, 31], [66, 33], [63, 30]]],
});
const cut = (frame: Frame): Frame => ({ ...frame, cut: true });
const KNEE: [P, P] = [[78, 64], [77, 83]];
const GROUND: [P, P] = [[60, 81], [60, 100]];
const sideKnee = (near: boolean) => pose([60, 62], 0, near ? [[52, 44], [58, 54]] : [[70, 43], [79, 35]], near ? KNEE : GROUND, {
  farHand: near ? [[70, 43], [79, 35]] : [[52, 44], [58, 54]], farFoot: near ? GROUND : KNEE,
});

/** Animasi pengganti untuk sudut pertama kalau dua gambar diamnya belum cukup. */
const FIRST: Record<string, { angle?: Angle; frames: Frame[]; loop?: boolean }> = {
  "Lunge Mundur": { frames: [lungeFrom, EXERCISE_FIGURES["Lunge Mundur"].frames[1]] },
  "Remas Handuk": { angle: "Dari depan", frames: [4, 0].map((open) => frontal({ arms: both([[52, 31], [43, 45], [51 - open, 56]]), towel: [[40 - open, 56], [80 + open, 56]] })) },
  "Kardio di Tempat": {
    angle: "Dari depan",
    frames: [cut(kneeUp(-1)), kneeUp(1), kneeUp(-1), kneeUp(1), cut(stepOut(-1)), stepOut(1), stepOut(-1), stepOut(1), cut(punch(-1)), punch(1), punch(-1), punch(1)],
  },
  "Putar bahu dan lengan": { angle: "Dari depan", loop: true, frames: circle(8, (_, s) => frontal({ arms: both(swingArms(14 * s)) })) },
  "Putar pergelangan tangan": { angle: "Dari depan", loop: true, frames: wristFront },
  "Putar pinggul": {
    angle: "Dari depan", loop: true,
    frames: circle(8, (c, s): Frame => {
      const [x, y] = [60 + 9 * c, 61 + 1.5 * s];
      return {
        head: [60 - 2 * c, 17], face: "depan", torso: [[60 - c, 29], [x, y]], trunk: [[53 - c, 30], [67 - c, 30], [x + 4, y], [x - 4, y]],
        near: [[[52 - c, 31], [40 + 2 * c, 45], [x - 6, y - 4]], [[68 - c, 31], [80 + 2 * c, 45], [x + 6, y - 4]], [[x - 4, y], [51 + 4 * c, 81], [50, 100], [48, 103]], [[x + 4, y], [69 + 4 * c, 81], [70, 100], [72, 103]]],
      };
    }),
  },
  "Buka tutup dada": { angle: "Dari depan", frames: [frontal({ arms: both([[52, 31], [36, 32], [20, 31]]) }), frontal({ arms: [[[52, 31], [48, 41], [71, 40]], [[68, 31], [72, 38], [49, 44]]] })] },
  "Putar pergelangan kaki": { loop: true, frames: circle(8, (c, s) => ({ ...FIGURES["Putar pergelangan kaki"][0], arrows: undefined, near: [FIGURES["Putar pergelangan kaki"][0].near[0], kneeOut(c, s)] })) },
  "Bisep di dinding": {
    angle: "Dari depan",
    frames: [frontal({ arms: [[[52, 32], [38, 33], [24, 33]], [[68, 31], [70, 48], [70, 64]]], wall: 22, stretch: [[50, 32], [38, 33]] }),
      frontal({ dx: 3, half: 3, face: "samping", arms: [[[58, 32], [41, 33], [24, 33]], [[64, 31], [68, 48], [70, 64]]], wall: 22, stretch: [[56, 32], [41, 33]] })],
  },
  "Trisep di belakang kepala": {
    angle: "Dari belakang",
    frames: [frontal({ face: "belakang", arms: [[[52, 31], [46, 14], [58, 26]], [[68, 31], [72, 12], [50, 9]]], stretch: [[51, 28], [47, 16]] }),
      frontal({ face: "belakang", arms: [[[52, 31], [53, 12], [61, 29]], [[68, 31], [74, 14], [56, 8]]], stretch: [[52, 28], [53, 14]] })],
  },
  "Dada di kusen pintu": { frames: [door(0), door(10)] },
  "Bahu menyilang": {
    angle: "Dari depan",
    frames: [frontal({ arms: [[[52, 31], [38, 38], [25, 44]], [[68, 31], [74, 47], [72, 62]]], stretch: [[50, 32], [40, 37]] }),
      frontal({ arms: [[[52, 32], [68, 37], [84, 38]], [[68, 31], [80, 45], [66, 38]]], stretch: [[53, 32], [66, 36]] })],
  },
};

/** Sudut kedua yang digambar langsung. */
const SECOND: Record<string, Clip> = {
  "Angkat Samping Botol": { angle: "Dari samping", frames: [upright([[62, 46], [64, 62]], { bottles: true, work: ["bahu"] }), upright([[62, 31], [64, 31]], { bottles: true, work: ["bahu"] })] },
  "Remas Handuk": { angle: "Dari samping", frames: [upright([[62, 46], [78, 45]], { work: ["genggaman"] }), upright([[64, 46], [79, 50]], { work: ["genggaman"] })] },
  "Push-up Archer": {
    angle: "Dari depan",
    frames: [turnTo(plank([20, 95], 21, [85, 99]), "Dari depan", { elbow: 20, hand: 30 }, 0), turnTo(plank([20, 95], 10, [85, 99]), "Dari depan", { elbow: 34, hand: 30, farElbow: 14, farHand: 30, shift: -12 }, 0)],
  },
  "Cossack Squat": {
    angle: "Dari samping",
    frames: [pose([54, 73], 2, [[66, 56], [72, 48]], [[63, 86], [58, 100]], { work: ["paha", "pantat"] }), pose([44, 88], 24, [[72, 72], [78, 62]], [[64, 82], [58, 100]], { work: ["paha", "pantat"] })],
  },
  "Reverse Snow Angel": {
    angle: "Dari samping",
    frames: [prone([[64, 91], [48, 91]], { work: ["punggung"] }), prone([[80, 90], [80, 87]], { work: ["punggung"] }), prone([[97, 90], [113, 89]], { work: ["punggung"] })],
  },
  "Y-T-W": {
    angle: "Dari samping",
    frames: [prone([[95, 86], [109, 79]], { work: ["punggung"] }), prone([[81, 85], [82, 78]], { work: ["punggung"] }), prone([[70, 87], [80, 80]], { work: ["punggung"] })],
  },
  "Plank Samping": {
    angle: "Dari atas",
    frames: [-14, 0].map((back): Frame => ({
      head: [60, 16], torso: [[60, 30], [60 + back, 62]], trunk: [[57, 31], [63, 31], [63 + back, 62], [57 + back, 62]], top: true, face: "samping",
      near: [[[60, 31], [63, 36], [83, 36]], [[60 + back, 62], [60 + back / 2, 82], [60, 102], [66, 103]]], work: [[[60 + back * 0.4, 44], [60 + back * 0.8, 56]]],
    })),
  },
  "Kardio di Tempat": {
    angle: "Dari samping",
    frames: [
      cut(sideKnee(true)), sideKnee(false), sideKnee(true), sideKnee(false),
      ...[1, 0, 1, 0].map((near, i) => { const frame = upright([[70, 45], [78, 38]], { farHand: [[69, 45], [76, 37]], farFoot: near ? [58, 98] : [62, 100] }); return i ? frame : cut(frame); }),
      ...[1, 0, 1, 0].map((near, i) => {
        const [out, home]: [[P, P], [P, P]] = [[[76, 31], [92, 30]], [[62, 47], [73, 36]]];
        const frame = upright(near ? out : home, { farHand: near ? home : out, farFoot: [52, 100] });
        return i ? frame : cut(frame);
      }),
    ],
  },
  "Putar bahu dan lengan": { angle: "Dari samping", loop: true, frames: circle(8, (c, s) => upright([[60 + 7 * c, 33 - 7 * s], [60 + 14 * c, 33 - 14 * s]])) },
  "Putar pergelangan tangan": { angle: "Dari samping", loop: true, frames: circle(8, (c, s) => upright([[64, 46], [79 + 3 * c, 44 + 5 * s]])) },
  "Putar pinggul": { angle: "Dari samping", loop: true, frames: circle(8, (_, s) => pose([60 + 7 * s, 62], -11 * s, [[52 + 3 * s, 44], [60 + 6 * s, 56]], [60, 100], {})) },
  "Buka tutup dada": { angle: "Dari samping", frames: [upright([[57, 33], [56, 34]]), upright([[75, 38], [80, 41]])] },
  "Putar pergelangan kaki": {
    angle: "Dari depan", loop: true,
    frames: circle(8, (c, s) => frontal({ arms: both([[52, 31], [43, 44], [53, 58]]), legs: [[[56, 62], [54, 72], [53, 88], [53 + 7 * c, 90 + 6 * s]], footStand[1]] })),
  },
  "Bisep di dinding": {
    angle: "Dari samping",
    frames: [upright([[60, 32], [60, 32]], { farHand: [60, 63] }), upright([[53, 32], [50, 32]], { farHand: [66, 62] })],
  },
  "Trisep di belakang kepala": { angle: "Dari samping", frames: [upright([[72, 17], [57, 13]], { farHand: [[74, 24], [73, 15]] }), upright([[63, 12], [48, 27]], { farHand: [[69, 18], [62, 9]] })] },
  "Dada di kusen pintu": {
    angle: "Dari depan",
    frames: [frontal({ arms: [[[52, 32], [36, 33], [36, 14]], [[68, 31], [71, 47], [71, 63]]], wall: 34, stretch: [[56, 33], [40, 33]] }),
      frontal({ dx: 4, dy: 2, arms: [[[56, 34], [38, 33], [36, 14]], [[72, 33], [76, 48], [76, 64]]], wall: 34, stretch: [[60, 35], [42, 33]] })],
  },
  "Bahu menyilang": { angle: "Dari samping", frames: [upright([[70, 45], [82, 50]], { farHand: [62, 63] }), upright([[72, 37], [76, 38]], { farHand: [[72, 46], [77, 37]] })] },
};

/** Dua sudut pandang yang bergerak bersamaan. */
export function clipsFor(name: string): [Clip, Clip] {
  const exercise = EXERCISE_FIGURES[name];
  const base = exercise?.frames ?? FIGURES[name];
  const own = FIRST[name];
  const frames = own?.frames ?? (START[name] ? [START[name], base[0]] : sameShape(base));
  const angle = own?.angle ?? (base[0].top ? "Dari atas" : base[0].face === "depan" ? "Dari depan" : "Dari samping");
  const first: Clip = { angle, frames: exercise ? frames.map((frame) => paint(frame, exercise.work)) : frames, loop: own?.loop };
  const direct = SECOND[name];
  if (direct) return [first, { ...direct, frames: exercise ? direct.frames.map((frame) => (frame.trunk && !frame.work ? paint(frame, exercise.work) : frame)) : direct.frames }];
  const { angle: other, widths, props } = LAIN[name];
  return [first, {
    angle: other,
    frames: frames.map((frame, i) => {
      const view = { ...turnTo(frame, other, widths, i, frames), ...props, cut: frame.cut };
      return exercise ? paint(view, exercise.work) : view;
    }),
  }];
}
