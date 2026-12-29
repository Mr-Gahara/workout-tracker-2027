import { kneePlank, plank, pose, type Frame, type Limb, type P, type Work } from "./pose.ts";

export type ExerciseFigure = {
  work: Work[];
  frames: Frame[];
  /** Satu keterangan untuk tiap gambar. */
  captions: string[];
  /** Butuh ruang lebih di atas kepala. */
  tall?: boolean;
};

export const WORK_LABEL: Record<Work, string> = {
  bisep: "lengan atas depan (bisep)",
  trisep: "lengan atas belakang (trisep)",
  genggaman: "lengan bawah",
  dada: "dada",
  punggung: "punggung",
  bahu: "bahu",
  perut: "perut",
  pantat: "pantat",
  paha: "paha",
  betis: "betis",
};

const go = (from: P, to: P): [P, P, P] => [from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2], to];
const CHAIR_LEFT: [number, number, number] = [6, 34, 81];

// Posisi yang dipakai beberapa gerakan.
type Extra = Parameters<typeof pose>[4];
const stand = (hand: Limb, extra: Extra = {}) => pose([60, 62], 0, hand, [60, 100], extra);
const pushTop = (extra: Extra = {}, hand: Limb = [85, 99]) => plank([20, 95], 24, hand, extra);
const pushLow = (extra: Extra = {}) => plank([20, 95], 9, [85, 99], extra);
const kneeTop = (extra: Extra = {}) => kneePlank([36, 97], 38, [77, 99], extra);
const kneeLow = (extra: Extra = {}) => kneePlank([36, 97], 14, [77, 99], extra);
const squatLow = (extra: Extra = {}) => pose([40, 80], 37, [93, 53], [58, 100], extra);
const lunge = (hipY: number, extra: Extra = {}) =>
  pose([56, hipY], 0, [64, hipY + 1], [72, 100], { farFoot: hipY > 74 ? [[44, 93], [26, 96]] : [30, 97], farToe: 70, ...extra });
const TABLE: [number, number, number] = [40, 116, 58];
const rowLow = (foot: P, extra: Extra = {}) => pose([71, 94], -88, [41, 60], foot, { table: TABLE, nod: 12, elbow: 1, ...extra });
/** Dilihat dari atas, tengkurap. */
const above = (hands: [Limb, Limb], extra: Extra = {}) =>
  pose([60, 70], 0, hands[0], [56, 108], { farHand: hands[1], farFoot: [64, 108], toe: 90, top: true, ...extra });
const PRONE: Extra = { toe: 180, farToe: 180 };
const supine = (hand: P, foot: Parameters<typeof pose>[3], extra: Extra = {}) => pose([66, 97], -90, hand, foot, extra);

const figure = (work: Work[], frames: Frame[], captions: string[], tall = false): ExerciseFigure => ({ work, frames, captions, tall });

/** Dua telapak tangan dilihat dari atas, telunjuk dan jempol bertemu. */
const HANDS: Frame = {
  torso: [],
  top: true,
  near: [
    [[8, 104], [34, 72], [58, 38]], [[34, 72], [57, 72]], [[34, 72], [46, 30]], [[34, 72], [34, 30]], [[34, 72], [22, 38]],
    [[112, 104], [86, 72], [62, 38]], [[86, 72], [63, 72]], [[86, 72], [74, 30]], [[86, 72], [86, 30]], [[86, 72], [98, 38]],
  ],
  work: [[[36, 71], [57, 40]], [[38, 72], [56, 72]], [[84, 71], [63, 40]], [[82, 72], [64, 72]]],
};

export const EXERCISE_FIGURES: Record<string, ExerciseFigure> = {
  "Curl Handuk Kaki": figure(["bisep"], [
    pose([42, 76], 4, [64, 69], [[60, 82], [74, 92]], { farFoot: [[61, 77], [60, 100]], toe: -40, farToe: 0, chair: [28, 54, 81], towel: [[64, 69], [80, 92]], work: ["bisep"] }),
    pose([42, 76], 0, [57, 50], [[60, 70], [76, 60]], { farFoot: [[61, 77], [60, 100]], toe: -50, farToe: 0, chair: [28, 54, 81], towel: [[57, 50], [82, 60]], work: ["bisep"], arrows: [go([92, 86], [92, 66])] }),
  ], ["Handuk di bawah telapak kaki, lengan hampir lurus", "Tekuk siku, tarik handuk ke bahu. Kaki menahan"]),
  "Curl Tas Ransel": figure(["bisep"], [
    stand([66, 61], { bag: [69, 69], work: ["bisep"] }),
    stand([74, 37], { bag: [79, 43], work: ["bisep"], arrows: [[[88, 72], [100, 60], [94, 46]]] }),
  ], ["Lengan lurus, siku menempel di badan", "Tekuk siku sampai tas dekat dada, lalu turun pelan"]),
  "Curl Tas Satu Lengan": figure(["bisep"], [
    stand([66, 61], { bag: [67, 70], farHand: [52, 60], work: ["bisep"] }),
    stand([74, 37], { bag: [77, 45], farHand: [52, 60], work: ["bisep"], arrows: [[[88, 74], [100, 62], [92, 48]]] }),
  ], ["Pegang tali atas tas dengan satu tangan", "Tekuk siku ke bahu, lalu turun pelan. Ganti sisi"]),
  "Tahan Curl Tas": figure(["bisep"], [
    stand([[61, 46], [77, 46]], { bag: [81, 53], work: ["bisep"] }),
  ], ["Siku 90 derajat. Tahan diam, punggung tegak"]),
  "Push-up Sempit Lutut": figure(["trisep", "dada"], [
    kneeTop({ work: ["trisep", "dada"] }),
    kneeLow({ work: ["trisep", "dada"], arrows: [go([98, 48], [98, 64])] }),
  ], ["Lutut di lantai, tangan selebar bahu", "Turun dengan siku dekat badan, lalu dorong"]),
  "Push-up Diamond Lutut": figure(["trisep", "dada"], [
    kneeTop({ work: ["trisep", "dada"] }),
    kneeLow({ work: ["trisep", "dada"], arrows: [go([98, 48], [98, 64])] }),
    HANDS,
  ], ["Lutut di lantai, tangan rapat di bawah dada", "Turun dengan siku dekat badan, lalu dorong", "Kedua tangan dari atas: telunjuk dan jempol membentuk segitiga"]),
  "Push-up Diamond": figure(["trisep", "dada"], [
    pushTop({ work: ["trisep", "dada"] }),
    pushLow({ work: ["trisep", "dada"], arrows: [go([102, 48], [102, 64])] }),
    HANDS,
  ], ["Badan lurus, tangan rapat di bawah dada", "Turun dengan siku dekat badan, lalu dorong", "Kedua tangan dari atas: telunjuk dan jempol membentuk segitiga"]),
  "Ekstensi Trisep Dinding": figure(["trisep"], [
    plank([40, 100], 75, [91, 27], { toe: 0, wall: 93, work: ["trisep"] }),
    plank([40, 100], 65, [91, 27], { toe: 0, wall: 93, elbow: -1, work: ["trisep"], arrows: [go([50, 20], [60, 23])] }),
  ], ["Telapak di dinding setinggi wajah, lengan lurus", "Tekuk siku sampai lengan bawah dekat dinding, lalu dorong"]),
  "Ekstensi Trisep Meja": figure(["trisep"], [
    plank([20, 100], 49, [86, 74], { toe: 0, table: [84, 114, 77], work: ["trisep"] }),
    plank([20, 100], 36, [86, 74], { toe: 0, table: [84, 114, 77], work: ["trisep"], arrows: [go([84, 30], [92, 42])] }),
  ], ["Tangan di tepi meja, badan dan lengan lurus", "Tekuk siku, kepala turun ke arah tangan, lalu dorong"]),
  "Dip Kursi": figure(["trisep", "dada"], [
    pose([48, 77], -4, [34, 78], [78, 100], { chair: CHAIR_LEFT, work: ["trisep"] }),
    pose([52, 92], -4, [34, 78], [78, 100], { chair: CHAIR_LEFT, work: ["trisep"], arrows: [go([70, 56], [70, 72])] }),
  ], ["Tangan di tepi kursi, pantat di depan kursi", "Turun sampai siku paling jauh 90 derajat, lalu dorong"]),
  "Remas Handuk": figure(["genggaman"], [
    pose([60, 62], 0, [[44, 44], [50, 57]], [52, 100], { farHand: [[76, 44], [70, 57]], farFoot: [68, 100], toe: 90, front: true, towel: [[42, 57], [78, 57]], work: ["genggaman"], arrows: [[[36, 66], [44, 74], [54, 68]], [[84, 66], [76, 74], [66, 68]]] }),
  ], ["Remas handuk sekuat mungkin dengan dua tangan, lalu tahan"]),
  "Row Meja Genggam Bawah": figure(["bisep", "punggung"], [
    rowLow([94, 100], { work: ["bisep", "punggung"] }),
    pose([69, 84], -70, [41, 60], [94, 100], { table: TABLE, elbow: -1, work: ["bisep", "punggung"], arrows: [go([18, 92], [18, 76])] }),
  ], ["Baring di bawah meja, telapak tangan menghadap wajah", "Tarik dada ke tepi meja, lalu turun pelan"]),

  "Push-up Dinding": figure(["dada", "trisep"], [
    plank([26, 100], 65, [90, 38], { toe: 0, wall: 92, work: ["dada"] }),
    plank([26, 100], 51, [90, 38], { toe: 0, wall: 92, work: ["dada"], arrows: [go([54, 22], [64, 28])] }),
  ], ["Tangan di dinding setinggi dada, badan lurus", "Tekuk siku sampai dada dekat dinding, lalu dorong"]),
  "Push-up Miring": figure(["dada", "trisep"], [
    plank([18, 100], 47, [82, 77], { toe: 20, table: [78, 112, 80], work: ["dada"] }),
    plank([18, 100], 30, [82, 77], { toe: 20, table: [78, 112, 80], work: ["dada"], arrows: [go([84, 32], [92, 46])] }),
  ], ["Tangan di tepi meja atau kursi kokoh, badan lurus", "Turunkan dada ke tepi, lalu dorong"]),
  "Push-up Lutut": figure(["dada", "trisep"], [
    kneeTop({ work: ["dada"] }),
    kneeLow({ work: ["dada"], arrows: [go([98, 48], [98, 64])] }),
  ], ["Lutut di lantai, badan lurus dari kepala ke lutut", "Turunkan dada sampai dekat lantai, lalu dorong"]),
  "Push-up Negatif": figure(["dada", "trisep"], [
    pushTop({ work: ["dada"] }),
    pushLow({ work: ["dada"], arrows: [go([102, 40], [102, 64])] }),
    kneeLow({ work: ["dada"] }),
  ], ["Mulai dari posisi atas", "Turun pelan 3–5 detik sampai dada ke lantai", "Taruh lutut, lalu naik lagi"]),
  "Push-up": figure(["dada", "trisep"], [
    pushTop({ work: ["dada"] }),
    pushLow({ work: ["dada"], arrows: [go([102, 48], [102, 64])] }),
  ], ["Badan lurus, tangan sedikit lebih lebar dari bahu", "Turun sampai dada hampir menyentuh lantai, lalu dorong"]),
  "Push-up Lebar": figure(["dada"], [
    pushTop({ work: ["dada"] }),
    pushLow({ work: ["dada"], arrows: [go([102, 48], [102, 64])] }),
    above([[31, 33], [89, 33]], { elbow: -1, farElbow: 1, work: ["dada"], arrows: [go([46, 22], [30, 22]), go([74, 22], [90, 22])] }),
  ], ["Badan lurus", "Turun sampai dada hampir menyentuh lantai, lalu dorong", "Dari atas: tangan jauh lebih lebar dari bahu"]),
  "Push-up Jeda": figure(["dada", "trisep"], [
    pushTop({ work: ["dada"] }),
    pushLow({ work: ["dada"] }),
  ], ["Badan lurus, turun seperti push-up biasa", "Diam 2 detik di bawah, baru dorong"]),
  "Push-up Menurun": figure(["dada", "bahu"], [
    plank([18, 77], 10, [88, 99], { toe: 90, chair: [2, 26, 86], work: ["dada", "bahu"] }),
    plank([18, 77], -6, [88, 99], { toe: 90, chair: [2, 26, 86], work: ["dada", "bahu"], arrows: [go([104, 52], [104, 68])] }),
  ], ["Kaki di kursi, tangan di lantai, badan lurus", "Turun sampai dada hampir menyentuh lantai, lalu dorong"]),
  "Push-up Archer": figure(["dada", "trisep"], [
    above([[30, 30], [90, 30]], { elbow: -1, farElbow: 1, work: ["dada"] }),
    pose([44, 70], 0, [30, 30], [56, 107], { farHand: [77, 30], farFoot: [64, 106], elbow: 1, farElbow: 1, toe: 90, top: true, work: ["dada"], arrows: [go([68, 52], [56, 52])] }),
  ], ["Dari atas: tangan sangat lebar", "Turun ke satu sisi, lengan lain tetap lurus. Ganti sisi"]),
  "Tahan Push-up Bawah": figure(["dada", "trisep"], [
    pushLow({ work: ["dada", "trisep"] }),
  ], ["Tahan dada sedikit di atas lantai, badan lurus"]),
  "Plank Tangan Lurus": figure(["perut", "bahu"], [
    pushTop({ work: ["perut", "bahu"] }),
  ], ["Tahan badan lurus. Perut dan pantat kencang"]),

  Squat: figure(["paha", "pantat"], [
    stand([93, 30], { work: ["paha", "pantat"] }),
    squatLow({ work: ["paha", "pantat"], arrows: [go([24, 56], [24, 74])] }),
  ], ["Kaki selebar bahu, tangan ke depan", "Duduk ke belakang sampai paha sejajar lantai. Tumit menempel"]),
  "Squat Jeda": figure(["paha", "pantat"], [
    stand([93, 30], { work: ["paha", "pantat"] }),
    squatLow({ work: ["paha", "pantat"] }),
  ], ["Kaki selebar bahu, tangan ke depan", "Diam 2 detik di bawah, baru berdiri"]),
  "Squat Lompat": figure(["paha", "pantat", "betis"], [
    pose([48, 74], 30, [44, 70], [58, 100], { work: ["paha", "pantat"] }),
    pose([60, 48], 4, [68, -10], [58, 86], { toe: 60, work: ["paha", "betis"], arrows: [go([86, 70], [86, 48])] }),
    pose([48, 74], 30, [84, 62], [58, 100], { work: ["paha", "pantat"] }),
  ], ["Turun setengah squat", "Lompat", "Mendarat pelan dengan lutut ditekuk"], true),
  "Squat Satu Kaki ke Kursi": figure(["paha", "pantat"], [
    pose([52, 62], 0, [82, 36], [52, 100], { farFoot: [80, 86], farToe: -20, chair: [10, 36, 81], work: ["paha", "pantat"] }),
    pose([32, 77], 28, [80, 54], [52, 100], { farFoot: [70, 80], farToe: -20, chair: [10, 36, 81], work: ["paha", "pantat"], arrows: [go([18, 48], [18, 66])] }),
  ], ["Membelakangi kursi, angkat satu kaki", "Duduk pelan ke kursi, lalu berdiri dengan satu kaki. Ganti sisi"]),
  "Lunge Mundur": figure(["paha", "pantat"], [
    pose([68, 62], 0, [70, 60], [70, 100], { work: ["paha", "pantat"] }),
    lunge(78, { work: ["paha", "pantat"], arrows: [go([36, 78], [20, 78])] }),
  ], ["Berdiri tegak", "Langkah ke belakang, lutut hampir menyentuh lantai, lalu kembali. Ganti sisi"]),
  "Split Squat": figure(["paha", "pantat"], [
    lunge(68, { work: ["paha", "pantat"] }),
    lunge(79, { work: ["paha", "pantat"], arrows: [go([86, 56], [86, 72])] }),
  ], ["Satu kaki di depan, satu di belakang", "Turun lurus ke bawah tanpa memindahkan kaki, lalu naik"]),
  "Bulgarian Split Squat": figure(["paha", "pantat"], [
    pose([56, 66], 4, [66, 66], [70, 100], { farFoot: [[46, 82], [28, 76]], farToe: 180, chair: [4, 32, 81], work: ["paha", "pantat"] }),
    pose([54, 79], 8, [68, 78], [70, 100], { farFoot: [[43, 94], [29, 77]], farToe: 180, chair: [4, 32, 81], work: ["paha", "pantat"], arrows: [go([92, 56], [92, 72])] }),
  ], ["Punggung kaki belakang di kursi", "Turun dengan kaki depan, lutut searah jari kaki. Ganti sisi"]),
  "Cossack Squat": figure(["paha", "pantat"], [
    pose([60, 73], 0, [[48, 50], [57, 46]], [32, 100], { farHand: [[72, 50], [63, 46]], farFoot: [88, 100], toe: 180, farToe: 0, front: true, work: ["paha"] }),
    pose([46, 88], 8, [[40, 66], [52, 62]], [30, 100], { farHand: [[62, 68], [55, 62]], farFoot: [83, 100], knee: -1, farKnee: 1, toe: 180, farToe: -60, front: true, work: ["paha"], arrows: [go([78, 28], [58, 28])] }),
  ], ["Dari depan: kaki dibuka sangat lebar", "Turun ke satu sisi, kaki lain tetap lurus. Ganti sisi"]),
  "Glute Bridge": figure(["pantat", "paha"], [
    pose([58, 97], -90, [58, 99], [82, 100], { work: ["pantat"] }),
    pose([55, 82], -114, [58, 99], [82, 100], { nod: 24, work: ["pantat"], arrows: [go([56, 70], [56, 56])] }),
  ], ["Baring, lutut ditekuk, telapak kaki menapak", "Angkat pinggul sampai badan lurus, tahan 1 detik, turun"]),
  "Glute Bridge Satu Kaki": figure(["pantat", "paha"], [
    pose([58, 97], -90, [58, 99], [82, 100], { farFoot: [92, 78], farToe: -60, work: ["pantat"] }),
    pose([55, 82], -114, [58, 99], [82, 100], { nod: 24, farFoot: [90, 66], farToe: -60, work: ["pantat"], arrows: [go([54, 70], [54, 56])] }),
  ], ["Baring, satu kaki diangkat", "Angkat pinggul dengan satu kaki, lalu turun. Ganti sisi"]),
  "Geser Hamstring": figure(["paha", "pantat"], [
    pose([55, 82], -114, [58, 99], [78, 98], { nod: 24, toe: -60, towel: [[70, 102], [88, 102]], work: ["pantat"] }),
    pose([57, 91], -100, [57, 99], [94, 98], { nod: 10, toe: -70, towel: [[86, 102], [104, 102]], work: ["pantat"], arrows: [go([80, 78], [98, 78])] }),
  ], ["Tumit di atas handuk, pinggul terangkat", "Geser tumit menjauh pelan, lalu tarik kembali"]),
  "Calf Raise": figure(["betis"], [
    stand([60, 62], { work: ["betis"] }),
    pose([60, 56], 0, [60, 56], [60, 94], { toe: 55, work: ["betis"], arrows: [go([44, 98], [44, 84])] }),
  ], ["Berdiri tegak", "Angkat tumit setinggi mungkin, tahan 1 detik, turun pelan"]),
  "Calf Raise Satu Kaki": figure(["betis"], [
    stand([90, 40], { wall: 92, farFoot: [[64, 80], [46, 86]], farToe: 100, work: ["betis"] }),
    pose([60, 56], 0, [90, 36], [60, 94], { toe: 55, wall: 92, farFoot: [[64, 74], [46, 80]], farToe: 100, work: ["betis"], arrows: [go([78, 98], [78, 84])] }),
  ], ["Pegang dinding, satu kaki diangkat", "Angkat tumit setinggi mungkin, turun pelan. Ganti sisi"]),
  "Wall Sit": figure(["paha"], [
    pose([32, 81], 0, [48, 78], [[51, 81], [51, 100]], { wall: 26, work: ["paha"] }),
  ], ["Punggung menempel dinding, lutut 90 derajat. Tahan"]),

  "Row Tas Ransel": figure(["punggung", "bisep"], [
    pose([42, 64], 62, [74, 81], [50, 100], { bag: [75, 89], work: ["punggung"] }),
    pose([42, 64], 62, [62, 66], [50, 100], { bag: [63, 74], work: ["punggung"], arrows: [go([92, 86], [92, 70])] }),
  ], ["Badan condong, punggung lurus, tas menggantung", "Tarik tas ke perut, rapatkan tulang belikat, turun pelan"]),
  "Row Tas Satu Lengan": figure(["punggung", "bisep"], [
    pose([40, 65], 66, [68, 84], [46, 100], { farHand: [90, 77], chair: [82, 110, 81], bag: [68, 91], work: ["punggung"] }),
    pose([40, 65], 66, [54, 65], [46, 100], { farHand: [90, 77], chair: [82, 110, 81], bag: [55, 73], work: ["punggung"], arrows: [go([30, 92], [30, 76])] }),
  ], ["Satu tangan bertumpu di kursi", "Tarik tas ke pinggang, lalu turun pelan. Ganti sisi"]),
  "Row Meja Lutut Tekuk": figure(["punggung", "bisep"], [
    rowLow([94, 100], { work: ["punggung"] }),
    pose([69, 84], -70, [41, 60], [94, 100], { table: TABLE, elbow: -1, work: ["punggung"], arrows: [go([18, 92], [18, 76])] }),
  ], ["Baring di bawah meja, pegang tepinya, lutut ditekuk", "Tarik dada ke tepi meja, lalu turun pelan"]),
  "Row Meja Kaki Lurus": figure(["punggung", "bisep"], [
    rowLow([109, 98], { toe: -70, work: ["punggung"] }),
    pose([72, 86], -70, [41, 60], [109, 98], { table: TABLE, toe: -70, elbow: -1, work: ["punggung"], arrows: [go([20, 92], [20, 76])] }),
  ], ["Kaki lurus, hanya tumit yang menyentuh lantai", "Tarik dada ke tepi meja, badan tetap lurus"]),
  "Row Meja Kaki di Kursi": figure(["punggung", "bisep"], [
    pose([68, 87], -100, [41, 60], [104, 78], { table: [40, 92, 58], chair: [96, 118, 82], toe: -70, elbow: 1, work: ["punggung"], nod: 20 }),
    pose([68, 76], -84, [41, 60], [104, 78], { table: [40, 92, 58], chair: [96, 118, 82], toe: -70, elbow: -1, work: ["punggung"], arrows: [go([12, 94], [12, 78])] }),
  ], ["Tumit di kursi, badan lurus", "Tarik dada ke tepi meja, lalu turun pelan"]),
  Superman: figure(["punggung", "pantat"], [
    pose([48, 97], 90, [114, 98], [10, 98], { ...PRONE, nod: -20, work: ["punggung", "pantat"] }),
    pose([48, 98], 76, [111, 78], [12, 86], { ...PRONE, toe: 200, work: ["punggung", "pantat"], arrows: [go([98, 68], [98, 54]), go([14, 74], [14, 60])] }),
  ], ["Tengkurap, tangan lurus ke depan", "Angkat tangan, dada, dan kaki bersamaan, turun pelan"]),
  "Tahan Superman": figure(["punggung", "pantat"], [
    pose([48, 98], 76, [111, 78], [12, 86], { toe: 200, work: ["punggung", "pantat"] }),
  ], ["Tahan tangan, dada, dan kaki tetap terangkat. Pandangan ke lantai"]),
  "Reverse Snow Angel": figure(["punggung", "bahu"], [
    above([[46, 67], [74, 67]], { work: ["punggung"] }),
    above([[27, 44], [93, 44]], { work: ["punggung"] }),
    above([[48, 6], [72, 6]], { work: ["punggung"], arrows: [[[24, 40], [22, 20], [36, 10]], [[96, 40], [98, 20], [84, 10]]] }),
  ], ["Dari atas: tengkurap, tangan di samping paha", "Ayunkan tangan lurus ke samping", "Sampai di atas kepala, lalu kembali"]),
  "Y-T-W": figure(["punggung", "bahu"], [
    above([[36, 14], [84, 14]], { work: ["punggung"] }),
    above([[27, 37], [93, 37]], { work: ["punggung"] }),
    above([[[45, 45], [33, 34]], [[75, 45], [87, 34]]], { work: ["punggung"] }),
  ], ["Dari atas: tangan membentuk Y", "Lalu T", "Lalu W. Tiga huruf dihitung 1 kali"]),
  "Bird Dog": figure(["punggung", "perut", "pantat"], [
    pose([42, 78], 70, [73, 99], [[42, 97], [24, 98]], { farHand: [77, 99], farFoot: [[46, 97], [28, 98]], toe: 180, work: ["punggung", "pantat"] }),
    pose([42, 78], 72, [105, 58], [[42, 97], [24, 98]], { farHand: [77, 99], farFoot: [4, 70], toe: 180, work: ["punggung", "pantat"], arrows: [go([98, 88], [98, 74]), go([14, 92], [14, 80])] }),
  ], ["Merangkak, punggung rata", "Luruskan satu tangan dan kaki seberangnya, tahan 2 detik. Ganti sisi"]),
  "Geser Tarik Lantai": figure(["punggung", "bisep"], [
    pose([44, 96], 88, [110, 99], [6, 97], { ...PRONE, towel: [[60, 102], [82, 102]], nod: -20, work: ["punggung"] }),
    pose([60, 96], 88, [110, 99], [22, 97], { ...PRONE, towel: [[76, 102], [98, 102]], nod: -20, elbow: 1, work: ["punggung"], arrows: [go([44, 78], [62, 78])] }),
  ], ["Tengkurap, handuk di bawah dada, tangan di depan", "Tarik badan maju ke arah tangan, lalu dorong balik"]),

  "Pike Push-up di Kursi": figure(["bahu", "trisep"], [
    pose([32, 64], 94, [96, 78], [22, 100], { chair: [90, 116, 81], work: ["bahu"] }),
    pose([38, 66], 108, [95, 78], [22, 100], { chair: [90, 116, 81], elbow: 1, work: ["bahu"], arrows: [go([84, 44], [84, 58])] }),
  ], ["Tangan di kursi, pinggul tinggi seperti huruf V terbalik", "Turunkan kepala ke arah kursi, lalu dorong"]),
  "Pike Push-up": figure(["bahu", "trisep"], [
    pose([42, 63], 121, [98, 98], [24, 97], { toe: 40, work: ["bahu"] }),
    pose([48, 64], 124, [98, 98], [24, 97], { toe: 60, elbow: 1, work: ["bahu"], arrows: [go([92, 52], [96, 68])] }),
  ], ["Tangan dan kaki di lantai, pinggul tinggi", "Turunkan kepala ke lantai di depan tangan, lalu dorong"]),
  "Pike Push-up Kaki Naik": figure(["bahu", "trisep"], [
    pose([48, 49], 142, [88, 100], [16, 73], { toe: 60, chair: [4, 26, 81], work: ["bahu"] }),
    pose([52, 57], 142, [88, 100], [16, 73], { toe: 60, chair: [4, 26, 81], elbow: 1, work: ["bahu"], arrows: [go([92, 52], [92, 68])] }),
  ], ["Kaki di kursi, pinggul tinggi", "Turunkan kepala pelan ke lantai, lalu dorong"]),
  "Press Tas Ransel": figure(["bahu", "trisep"], [
    stand([72, 28], { bag: [79, 25], work: ["bahu"] }),
    stand([63, -4], { bag: [63, -9], work: ["bahu"], arrows: [go([88, 18], [88, 0])] }),
  ], ["Tas di depan bahu, perut kencang", "Dorong tas ke atas kepala, lalu turun pelan"], true),
  "Tap Bahu": figure(["perut", "bahu"], [
    pushTop({ farHand: [89, 99], work: ["perut"] }),
    pushTop({ farHand: [89, 99], work: ["perut"], arrows: [[[70, 96], [66, 84], [74, 76]]] }, [[77, 81], [88, 71]]),
  ], ["Posisi atas push-up", "Sentuh bahu seberang dengan satu tangan, lalu bergantian. Pinggul tidak goyang"]),
  "Jalan Dinding": figure(["bahu", "perut"], [
    plank([14, 95], 23, [79, 99], { wall: 10, toe: 180, work: ["bahu"] }),
    plank([15, 40], -21, [80, 99], { wall: 10, toe: 200, work: ["bahu"], arrows: [go([26, 82], [26, 62])] }),
    plank([16, 6], -56, [57, 99], { wall: 10, toe: 230, work: ["bahu"], arrows: [go([92, 88], [76, 88])] }),
  ], ["Mulai dari posisi push-up, kaki di dinding", "Kaki naik pelan", "Tangan mendekat ke dinding, lalu turun lagi"], true),
  "Tahan Handstand Dinding": figure(["bahu", "perut"], [
    pose([40, 33], 174, [46, 99], [32, -4], { wall: 26, toe: 250, work: ["bahu"] }),
  ], ["Lengan lurus, perut kencang. Turun sebelum benar-benar lelah"], true),

  Plank: figure(["perut"], [
    plank([12, 95], 11, [[81, 98], [97, 99]], { work: ["perut"] }),
  ], ["Bertumpu di lengan bawah, badan lurus, perut kencang. Tahan"]),
  "Plank Samping": figure(["perut"], [
    plank([12, 97], 12, [[81, 98], [92, 100]], { farHand: [82, 50], toe: 10, work: ["perut"] }),
  ], ["Badan miring bertumpu di satu lengan bawah, pinggul terangkat. Tahan, lalu ganti sisi"]),
  "Dead Bug": figure(["perut"], [
    supine([32, 64], [[68, 78], [87, 78]], { farHand: [36, 64], farFoot: [[70, 78], [89, 78]], toe: -60, work: ["perut"] }),
    supine([1, 86], [[68, 78], [87, 78]], { farHand: [36, 64], farFoot: [103, 90], toe: -60, work: ["perut"], arrows: [[[24, 58], [10, 60], [4, 72]], go([106, 66], [108, 80])] }),
  ], ["Baring, tangan dan lutut ke atas", "Turunkan satu tangan dan kaki seberangnya, kembali, ganti sisi. Pinggang menempel lantai"]),
  "Reverse Crunch": figure(["perut"], [
    supine([66, 99], [[80, 84], [92, 98]], { work: ["perut"] }),
    pose([64, 90], -102, [66, 99], [[56, 73], [74, 68]], { nod: 12, toe: -60, work: ["perut"], arrows: [[[94, 82], [92, 66], [82, 58]]] }),
  ], ["Baring, lutut ditekuk", "Tarik lutut ke dada sampai pinggul sedikit terangkat, turun pelan"]),
  "Angkat Kaki Baring": figure(["perut"], [
    supine([66, 99], [104, 97], { toe: -80, work: ["perut"] }),
    supine([66, 99], [69, 59], { toe: 180, work: ["perut"], arrows: [[[104, 84], [100, 66], [84, 58]]] }),
  ], ["Baring, kaki lurus", "Angkat kaki sampai tegak, turun pelan. Pinggang menempel lantai"]),
  "Hollow Tekuk": figure(["perut"], [
    pose([62, 97], -72, [63, 80], [[65, 78], [84, 78]], { toe: -60, work: ["perut"] }),
  ], ["Angkat bahu, lutut di atas pinggul, pinggang menempel lantai. Tahan"]),
  "Hollow Hold": figure(["perut"], [
    pose([62, 97], -74, [63, 81], [99, 87], { toe: -40, work: ["perut"] }),
  ], ["Bahu dan kaki lurus sedikit terangkat, pinggang menempel lantai. Tahan"]),
  "Mountain Climber": figure(["perut", "paha"], [
    pushTop({ farFoot: [[70, 84], [54, 90]], farToe: 90, work: ["perut"] }),
    pose([55, 80], 66, [85, 99], [[70, 86], [54, 92]], { farFoot: [20, 95], toe: 90, farToe: 80, work: ["perut"], arrows: [[[34, 100], [44, 104], [54, 101]]] }),
  ], ["Posisi atas push-up, satu lutut ke dada", "Ganti lutut dengan cepat dan terkontrol"]),
  "V-up": figure(["perut"], [
    pose([68, 97], -90, [2, 97], [106, 97], { elbow: 1, toe: -60, work: ["perut"] }),
    pose([62, 96], -38, [70, 58], [88, 68], { elbow: 1, toe: -30, work: ["perut"], arrows: [[[14, 78], [18, 60], [32, 48]], [[108, 82], [106, 66], [100, 56]]] }),
  ], ["Baring lurus, tangan di atas kepala", "Angkat tangan dan kaki bersamaan sampai bertemu, turun pelan"]),

  "Jalan Cepat": figure(["paha", "betis"], [
    pose([60, 63], 4, [[53, 45], [65, 52]], [76, 97], { farHand: [[70, 44], [80, 36]], farFoot: [44, 96], toe: -15, farToe: 50 }),
    pose([60, 63], 4, [[70, 44], [80, 36]], [44, 96], { farHand: [[53, 45], [65, 52]], farFoot: [76, 97], toe: 50, farToe: -15 }),
  ], ["Langkah lebih cepat dari biasanya, siku ditekuk", "Napas naik, tapi masih bisa mengobrol"]),
  "Kardio di Tempat": figure(["paha", "bahu"], [
    stand([[70, 43], [79, 35]], { farHand: [[52, 44], [58, 54]], farFoot: [[78, 64], [77, 83]] }),
    pose([60, 63], 0, [[46, 42], [52, 54]], [44, 98], { farHand: [[74, 42], [68, 54]], farFoot: [76, 98], toe: 180, farToe: 0, front: true, arrows: [go([90, 90], [108, 90])] }),
    stand([92, 28], { farHand: [[54, 43], [66, 36]], farFoot: [50, 100] }),
  ], ["Angkat lutut", "Langkah samping", "Tinju udara. Tiap gerakan 30 detik, diselingi jalan di tempat 30 detik"]),
  "Jalan-Jogging": figure(["paha", "betis"], [
    pose([60, 60], 10, [[56, 41], [68, 48]], [[76, 70], [68, 86]], { farHand: [[76, 40], [84, 30]], farFoot: [[50, 78], [36, 88]], toe: 10, farToe: 70 }),
    pose([60, 63], 4, [[70, 44], [80, 36]], [44, 96], { farHand: [[53, 45], [65, 52]], farFoot: [76, 97], toe: 50, farToe: -15 }),
  ], ["1 menit jogging pelan", "2 menit jalan. Ulangi sampai waktunya habis"]),
  "Jogging Santai": figure(["paha", "betis"], [
    pose([60, 60], 10, [[56, 41], [68, 48]], [[76, 70], [68, 86]], { farHand: [[76, 40], [84, 30]], farFoot: [[50, 78], [36, 88]], toe: 10, farToe: 70 }),
    pose([60, 60], 10, [[76, 40], [84, 30]], [[50, 78], [36, 88]], { farHand: [[56, 41], [68, 48]], farFoot: [[76, 70], [68, 86]], toe: 70, farToe: 10 }),
  ], ["Lari pelan, langkah pendek dan ringan", "Napas masih bisa dipakai mengobrol. Boleh diselingi jalan"]),
};
