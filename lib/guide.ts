import { isMuscle, type DayPlan } from "./plan.ts";

export type Move = { name: string; dose: string; how: string };
export type Guide = { warmup: Move[]; cooldown: Move[] };

const move = (name: string, dose: string, how: string): Move => ({ name, dose, how });

const JALAN = move("Jalan di tempat", "1 menit", "Angkat lutut dan ayunkan tangan sampai badan mulai hangat.");
const PUTAR_BAHU = move("Putar bahu dan lengan", "1 menit", "Mulai dari putaran kecil, makin lama makin besar. Setengah waktu ke depan, setengah ke belakang.");
const PUTAR_TANGAN = move("Putar pergelangan tangan", "30 detik", "Kaitkan jari kedua tangan, lalu putar pelan ke dua arah.");
const PUTAR_PINGGUL = move("Putar pinggul", "30 detik", "Tangan di pinggang, putar pinggul pelan ke dua arah.");
const PUSHUP_DINDING = move("Push-up dinding", "10 kali", "Tangan di dinding setinggi dada, badan lurus, tekuk siku lalu dorong.");
const KUCING_SAPI = move("Lengkung punggung", "10 kali", "Merangkak. Bulatkan punggung ke atas, lalu turunkan perut pelan-pelan.");
const BUNGKUK = move("Bungkuk pinggul", "10 kali", "Lutut sedikit ditekuk, dorong pinggul ke belakang dengan punggung lurus, lalu berdiri lagi.");
const SQUAT_PELAN = move("Squat pelan", "10 kali", "Turun pelan sedalam yang nyaman, tumit tetap menempel, lalu berdiri.");

const REGANG_BISEP = move("Bisep di dinding", "20–30 detik per sisi", "Telapak tangan di dinding setinggi bahu, lengan lurus. Putar badan pelan menjauh dari tangan.");
const REGANG_TRISEP = move("Trisep di belakang kepala", "20–30 detik per sisi", "Tekuk satu tangan ke belakang kepala, lalu dorong sikunya pelan dengan tangan lain.");
const REGANG_TANGAN = move("Lengan bawah", "20–30 detik per sisi", "Luruskan lengan ke depan, telapak ke atas. Tarik jari pelan ke arah badan.");
const REGANG_DADA = move("Dada di kusen pintu", "20–30 detik per sisi", "Lengan bawah menempel di kusen, siku setinggi bahu. Langkahkan kaki ke depan pelan-pelan.");
const REGANG_BAHU = move("Bahu menyilang", "20–30 detik per sisi", "Bawa satu lengan lurus menyilang dada, lalu tahan dengan tangan lain.");
const POSE_ANAK = move("Duduk bersujud", "20–30 detik", "Berlutut, duduk ke tumit, lalu julurkan kedua tangan jauh ke depan di lantai.");
const PELUK_LUTUT = move("Peluk lutut", "20–30 detik", "Baring telentang, tarik kedua lutut ke dada, punggung bawah rileks.");
const REGANG_PERUT = move("Perut tengkurap", "20–30 detik", "Tengkurap bertumpu di lengan bawah, angkat dada pelan. Pinggul tetap di lantai.");

const GUIDES: Record<string, Guide> = {
  lengan: {
    warmup: [
      JALAN, PUTAR_BAHU, PUTAR_TANGAN,
      move("Tekuk siku tanpa beban", "15 kali", "Siku menempel di badan, tekuk sampai tangan ke bahu, lalu luruskan penuh."),
      PUSHUP_DINDING,
    ],
    cooldown: [REGANG_BISEP, REGANG_TRISEP, REGANG_TANGAN],
  },
  dada: {
    warmup: [
      JALAN, PUTAR_BAHU,
      move("Buka tutup dada", "30 detik", "Ayunkan kedua tangan lurus ke samping, lalu silangkan di depan dada."),
      PUTAR_TANGAN, PUSHUP_DINDING,
    ],
    cooldown: [REGANG_DADA, REGANG_BAHU, REGANG_TRISEP],
  },
  kaki: {
    warmup: [
      JALAN, PUTAR_PINGGUL,
      move("Ayun kaki", "10 kali per sisi", "Pegang dinding, ayunkan satu kaki ke depan dan belakang dengan terkontrol."),
      move("Putar pergelangan kaki", "10 kali per sisi", "Angkat sedikit satu kaki, lalu putar pergelangannya ke dua arah."),
      SQUAT_PELAN,
    ],
    cooldown: [
      move("Paha depan", "20–30 detik per sisi", "Berdiri pegang dinding, tarik satu tumit ke arah pantat. Kedua lutut berdekatan."),
      move("Paha belakang", "20–30 detik per sisi", "Duduk, luruskan satu kaki, lalu condongkan badan ke arah jari kaki dengan punggung lurus."),
      move("Pantat", "20–30 detik per sisi", "Baring, taruh pergelangan kaki di lutut seberang, lalu tarik paha ke arah dada."),
      move("Betis di dinding", "20–30 detik per sisi", "Tangan di dinding, satu kaki lurus di belakang dengan tumit menempel, lalu condong ke depan."),
    ],
  },
  punggung: {
    warmup: [
      JALAN, PUTAR_BAHU, KUCING_SAPI,
      move("Rapatkan tulang belikat", "10 kali", "Tangan lurus ke depan, tarik siku ke belakang sambil merapatkan tulang belikat."),
      BUNGKUK,
    ],
    cooldown: [
      POSE_ANAK,
      move("Punggung atas", "20–30 detik", "Kaitkan jari di depan dada, dorong tangan menjauh sambil membulatkan punggung atas."),
      PELUK_LUTUT, REGANG_BISEP,
    ],
  },
  "bahu+core": {
    warmup: [JALAN, PUTAR_BAHU, PUTAR_TANGAN, KUCING_SAPI, PUSHUP_DINDING],
    cooldown: [REGANG_BAHU, REGANG_TRISEP, REGANG_PERUT, POSE_ANAK],
  },
  "punggung+bahu+core": {
    warmup: [JALAN, PUTAR_BAHU, PUTAR_TANGAN, KUCING_SAPI, BUNGKUK, PUSHUP_DINDING],
    cooldown: [POSE_ANAK, REGANG_BAHU, REGANG_BISEP, REGANG_PERUT],
  },
};

/** Tes awal siklus memakai seluruh badan, jadi pemanasannya campuran. */
export const TEST_WARMUP = [JALAN, PUTAR_BAHU, PUTAR_TANGAN, SQUAT_PELAN, PUSHUP_DINDING];

/** Panduan sesuai otot target. Rest day tidak punya panduan. */
export function guideFor(plan: DayPlan): Guide | null {
  return GUIDES[plan.items.filter(isMuscle).join("+")] ?? null;
}
