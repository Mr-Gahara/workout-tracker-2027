// Kerangka orang-orangan: panjang badan, tangan, dan kaki selalu sama,
// siku dan lutut dihitung sendiri dari letak tangan dan kaki.

export type P = [number, number];
export type Work = "bisep" | "trisep" | "genggaman" | "dada" | "punggung" | "bahu" | "perut" | "pantat" | "paha" | "betis";

export type Frame = {
  /** Kosong untuk gambar yang hanya memperlihatkan tangan. */
  head?: P;
  /** Bahu ke pinggul. Titik tengah opsional membuat punggung melengkung. */
  torso: P[];
  /** Bagian yang dekat dengan mata. */
  near: P[][];
  /** Bagian yang lebih jauh, digambar lebih pudar. */
  far?: P[][];
  /** Garis dinding pada posisi x ini. */
  wall?: number;
  /** Bagian yang terasa tertarik. */
  stretch?: P[];
  /** Otot yang bekerja. */
  work?: P[][];
  /** Panah lengkung: mulai, titik kendali, akhir. */
  arrows?: [P, P, P][];
  /** Dilihat dari atas, jadi lantai tidak digambar. */
  top?: boolean;
  /** Kursi: kiri, kanan, tinggi dudukan. */
  chair?: [number, number, number];
  /** Meja: kiri, kanan, tinggi. */
  table?: [number, number, number];
  /** Titik tengah tas ransel. */
  bag?: P;
  /** Handuk. */
  towel?: P[];
};

const TORSO = 33;
const HEAD = 12;
const UPPER_ARM = 17;
const FOREARM = 16;
const LEG = 19;
const FOOT = 7;
const rad = (degree: number) => (degree * Math.PI) / 180;
const round = (value: number) => Math.round(value * 10) / 10;
const at = ([x, y]: P, length: number, dx: number, dy: number): P => [round(x + length * dx), round(y + length * dy)];

/** Cari siku atau lutut. bend 1 menekuk ke kanan saat anggota badan mengarah ke bawah. */
function joint(from: P, to: P, first: number, second: number, bend: number): [P, P] {
  const distance = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
  const [ux, uy] = [(to[0] - from[0]) / distance, (to[1] - from[1]) / distance];
  const full = first + second;
  // Hampir lurus dianggap lurus supaya sendinya tidak terlihat patah.
  const reach = distance > full * 0.985 ? full : Math.max(Math.abs(first - second) + 0.5, distance);
  const along = (first ** 2 - second ** 2 + reach ** 2) / (2 * reach);
  const side = Math.sqrt(Math.max(0, first ** 2 - along ** 2)) * bend;
  return [
    [round(from[0] + ux * along + uy * side), round(from[1] + uy * along - ux * side)],
    at(from, reach, ux, uy),
  ];
}

/** Ujung tangan atau kaki, atau [siku, tangan] kalau letaknya harus persis. */
export type Limb = P | [P, P];
const isPair = (limb: Limb): limb is [P, P] => Array.isArray(limb[0]);

type Options = Pick<Frame, "wall" | "arrows" | "top" | "chair" | "table" | "bag" | "towel"> & {
  /** Dilihat dari depan, jadi kedua sisi badan sama jelasnya. */
  front?: boolean;
  farHand?: Limb;
  farFoot?: Limb;
  elbow?: number;
  farElbow?: number;
  knee?: number;
  farKnee?: number;
  /** Arah ujung kaki dalam derajat. 0 ke kanan, 90 ke bawah. */
  toe?: number;
  farToe?: number;
  /** Kepala mendongak (minus) atau menunduk (plus). */
  nod?: number;
  work?: Work[];
};

/** lean 0 berarti tegak, 90 rebah menghadap lantai, -90 rebah menghadap atas. */
export function pose(hip: P, lean: number, hand: Limb, foot: Limb, options: Options = {}): Frame {
  const { farHand, farFoot, elbow = -1, farElbow = elbow, knee = 1, farKnee = knee, toe = 0, farToe = toe, nod = 0, work = [], front = false, ...rest } = options;
  const [dx, dy] = [Math.sin(rad(lean)), -Math.cos(rad(lean))];
  const shoulder = at(hip, TORSO, dx, dy);
  const arm = (limb: Limb, bend: number): P[] => [shoulder, ...(isPair(limb) ? limb : joint(shoulder, limb, UPPER_ARM, FOREARM, bend))];
  const leg = (limb: Limb, bend: number, angle: number): P[] => {
    const [kneeAt, ankle] = isPair(limb) ? limb : joint(hip, limb, LEG, LEG, bend);
    return [hip, kneeAt, ankle, at(ankle, FOOT, Math.cos(rad(angle)), Math.sin(rad(angle)))];
  };
  const near = [arm(hand, elbow), leg(foot, knee, toe)];
  const far = [...(farHand ? [arm(farHand, farElbow)] : []), ...(farFoot ? [leg(farFoot, farKnee, farToe)] : [])];

  // Otot digambar menempel di sisi depan atau belakang tulangnya.
  const strip = (a: P, b: P, from: number, to: number, side: number): P[] => {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [ux, uy] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
    const point = (part: number): P => [round(a[0] + ux * length * part + uy * side), round(a[1] + uy * length * part - ux * side)];
    return [point(from), point(to)];
  };
  const [upper, lower] = near;
  const faceOn = front || rest.top;
  const flat = faceOn ? 0 : 1;
  const strips: Record<Work, P[]> = {
    bisep: strip(shoulder, upper[1], 0.2, 0.9, 2.5),
    trisep: strip(shoulder, upper[1], 0.2, 0.9, -2.5),
    genggaman: strip(upper[1], upper[2], 0.1, 0.9, 0),
    dada: strip(shoulder, hip, 0.08, 0.4, 3 * flat),
    punggung: strip(shoulder, hip, 0.08, 0.55, -3 * flat),
    bahu: strip(shoulder, upper[1], 0, 0.4, 0),
    perut: strip(shoulder, hip, 0.5, 0.95, 2.5 * flat),
    pantat: strip(shoulder, hip, 0.85, 1.05, -3.5),
    paha: strip(hip, lower[1], 0.2, 0.95, 1.5),
    betis: strip(lower[1], lower[2], 0.1, 0.65, -2),
  };
  return {
    head: at(shoulder, HEAD, Math.sin(rad(lean + nod)), -Math.cos(rad(lean + nod))),
    torso: [shoulder, hip],
    near: faceOn ? [...near, ...far] : near,
    ...(!faceOn && far.length > 0 && { far }),
    ...(work.length > 0 && { work: work.map((name) => strips[name]) }),
    ...rest,
  };
}

/** Badan lurus dari tumit sampai bahu, miring sekian derajat dari lantai. */
export const plank = (ankle: P, angle: number, hand: Limb, options: Options = {}): Frame =>
  pose(at(ankle, 2 * LEG, Math.cos(rad(angle)), -Math.sin(rad(angle))), 90 - angle, hand, ankle, { toe: 80, ...options });

/** Seperti plank, tetapi bertumpu di lutut. */
export const kneePlank = (knee: P, angle: number, hand: Limb, options: Options = {}): Frame =>
  pose(at(knee, LEG, Math.cos(rad(angle)), -Math.sin(rad(angle))), 90 - angle, hand, [knee, [knee[0] - 17, knee[1] - 8]], { toe: 230, ...options });
