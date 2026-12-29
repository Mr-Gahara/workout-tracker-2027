// Isi latihan tiap fase dan cara melakukan gerakannya.

export type Exercise = {
  name: string;
  unit: string;
  /** Set dan repetisi di awal dan akhir fase. */
  from: [number, number];
  to: [number, number];
};
export type Session = {
  day: string;
  /** Minggu ke berapa di setiap siklus. */
  weeks: string;
  target: string;
  exercises: Exercise[];
  /** Nama, menit di awal fase, menit di akhir fase. */
  cardio?: [string, number, number];
};

/** Urutannya sama dengan PHASES. */
export const SESSIONS: Session[][] = [
  [
    {
      day: "Senin", weeks: "semua minggu", target: "Lengan",
      cardio: ["Jalan Cepat", 10, 15],
      exercises: [
        { name: "Curl Handuk Kaki", unit: "kali per sisi", from: [2, 8], to: [4, 12] },
        { name: "Push-up Sempit Lutut", unit: "kali", from: [2, 5], to: [4, 10] },
        { name: "Curl Tas Ransel", unit: "kali", from: [2, 8], to: [3, 15] },
        { name: "Ekstensi Trisep Dinding", unit: "kali", from: [2, 8], to: [3, 15] },
        { name: "Tahan Curl Tas", unit: "detik", from: [2, 15], to: [3, 25] },
      ],
    },
    {
      day: "Selasa", weeks: "semua minggu", target: "Dada",
      exercises: [
        { name: "Push-up Miring", unit: "kali", from: [2, 6], to: [4, 12] },
        { name: "Push-up Lutut", unit: "kali", from: [2, 5], to: [4, 12] },
        { name: "Push-up Negatif", unit: "kali", from: [2, 3], to: [3, 6] },
        { name: "Push-up Dinding", unit: "kali", from: [2, 10], to: [3, 20] },
        { name: "Plank Tangan Lurus", unit: "detik", from: [2, 15], to: [3, 30] },
      ],
    },
    {
      day: "Rabu", weeks: "semua minggu", target: "Kaki",
      exercises: [
        { name: "Squat", unit: "kali", from: [2, 10], to: [4, 20] },
        { name: "Lunge Mundur", unit: "kali per sisi", from: [2, 6], to: [4, 10] },
        { name: "Glute Bridge", unit: "kali", from: [2, 10], to: [3, 20] },
        { name: "Calf Raise", unit: "kali", from: [2, 12], to: [3, 20] },
        { name: "Wall Sit", unit: "detik", from: [2, 20], to: [3, 40] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 1 dan 3", target: "Punggung, bahu, core",
      cardio: ["Kardio di Tempat", 8, 12],
      exercises: [
        { name: "Row Tas Ransel", unit: "kali", from: [2, 8], to: [4, 14] },
        { name: "Row Meja Lutut Tekuk", unit: "kali", from: [2, 4], to: [4, 8] },
        { name: "Superman", unit: "kali", from: [2, 8], to: [3, 14] },
        { name: "Pike Push-up di Kursi", unit: "kali", from: [2, 4], to: [3, 8] },
        { name: "Press Tas Ransel", unit: "kali", from: [2, 8], to: [3, 12] },
        { name: "Plank", unit: "detik", from: [2, 20], to: [3, 40] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 2 dan 4", target: "Punggung",
      cardio: ["Kardio di Tempat", 8, 12],
      exercises: [
        { name: "Row Tas Ransel", unit: "kali", from: [3, 9], to: [4, 15] },
        { name: "Row Meja Lutut Tekuk", unit: "kali", from: [3, 4], to: [4, 8] },
        { name: "Superman", unit: "kali", from: [3, 9], to: [3, 15] },
        { name: "Reverse Snow Angel", unit: "kali", from: [3, 7], to: [3, 12] },
        { name: "Bird Dog", unit: "kali per sisi", from: [3, 8], to: [3, 12] },
      ],
    },
    {
      day: "Sabtu", weeks: "minggu 2 dan 4", target: "Bahu, core",
      cardio: ["Jalan Cepat", 10, 15],
      exercises: [
        { name: "Pike Push-up di Kursi", unit: "kali", from: [3, 4], to: [4, 8] },
        { name: "Press Tas Ransel", unit: "kali", from: [3, 8], to: [4, 12] },
        { name: "Tap Bahu", unit: "kali per sisi", from: [3, 5], to: [3, 10] },
        { name: "Plank", unit: "detik", from: [3, 20], to: [3, 40] },
        { name: "Dead Bug", unit: "kali per sisi", from: [3, 6], to: [3, 10] },
        { name: "Reverse Crunch", unit: "kali", from: [3, 8], to: [3, 12] },
      ],
    },
  ],
  [
    {
      day: "Senin", weeks: "semua minggu", target: "Lengan",
      cardio: ["Jalan Cepat", 15, 20],
      exercises: [
        { name: "Curl Handuk Kaki", unit: "kali per sisi", from: [2, 10], to: [4, 15] },
        { name: "Push-up Diamond Lutut", unit: "kali", from: [2, 5], to: [4, 10] },
        { name: "Curl Tas Ransel", unit: "kali", from: [2, 10], to: [3, 15] },
        { name: "Dip Kursi", unit: "kali", from: [2, 6], to: [3, 12] },
        { name: "Remas Handuk", unit: "detik", from: [2, 20], to: [3, 40] },
      ],
    },
    {
      day: "Selasa", weeks: "semua minggu", target: "Dada",
      exercises: [
        { name: "Push-up", unit: "kali", from: [2, 4], to: [4, 10] },
        { name: "Push-up Miring", unit: "kali", from: [2, 10], to: [4, 15] },
        { name: "Push-up Lebar", unit: "kali", from: [2, 4], to: [3, 8] },
        { name: "Push-up Negatif", unit: "kali", from: [2, 4], to: [3, 6] },
        { name: "Tahan Push-up Bawah", unit: "detik", from: [2, 10], to: [3, 15] },
      ],
    },
    {
      day: "Rabu", weeks: "semua minggu", target: "Kaki",
      exercises: [
        { name: "Split Squat", unit: "kali per sisi", from: [2, 8], to: [4, 12] },
        { name: "Squat Jeda", unit: "kali", from: [2, 10], to: [4, 15] },
        { name: "Glute Bridge Satu Kaki", unit: "kali per sisi", from: [2, 6], to: [3, 12] },
        { name: "Calf Raise Satu Kaki", unit: "kali per sisi", from: [2, 8], to: [3, 15] },
        { name: "Wall Sit", unit: "detik", from: [2, 35], to: [3, 60] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 1 dan 3", target: "Punggung, bahu, core",
      cardio: ["Kardio di Tempat", 10, 15],
      exercises: [
        { name: "Row Meja Lutut Tekuk", unit: "kali", from: [2, 6], to: [4, 11] },
        { name: "Row Tas Satu Lengan", unit: "kali per sisi", from: [2, 10], to: [4, 15] },
        { name: "Y-T-W", unit: "kali", from: [2, 5], to: [3, 8] },
        { name: "Pike Push-up", unit: "kali", from: [2, 4], to: [3, 8] },
        { name: "Press Tas Ransel", unit: "kali", from: [2, 10], to: [3, 15] },
        { name: "Plank Samping", unit: "detik per sisi", from: [2, 15], to: [3, 30] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 2 dan 4", target: "Punggung",
      cardio: ["Kardio di Tempat", 10, 15],
      exercises: [
        { name: "Row Meja Lutut Tekuk", unit: "kali", from: [3, 7], to: [4, 12] },
        { name: "Row Tas Satu Lengan", unit: "kali per sisi", from: [3, 10], to: [4, 15] },
        { name: "Y-T-W", unit: "kali", from: [3, 5], to: [3, 8] },
        { name: "Reverse Snow Angel", unit: "kali", from: [3, 10], to: [3, 15] },
        { name: "Tahan Superman", unit: "detik", from: [3, 15], to: [3, 30] },
      ],
    },
    {
      day: "Sabtu", weeks: "minggu 2 dan 4", target: "Bahu, core",
      cardio: ["Jalan Cepat", 15, 20],
      exercises: [
        { name: "Pike Push-up", unit: "kali", from: [3, 4], to: [4, 8] },
        { name: "Press Tas Ransel", unit: "kali", from: [3, 10], to: [4, 15] },
        { name: "Tap Bahu", unit: "kali per sisi", from: [3, 9], to: [3, 14] },
        { name: "Plank Samping", unit: "detik per sisi", from: [3, 15], to: [3, 30] },
        { name: "Angkat Kaki Baring", unit: "kali", from: [3, 8], to: [3, 12] },
        { name: "Hollow Tekuk", unit: "detik", from: [3, 15], to: [3, 25] },
      ],
    },
  ],
  [
    {
      day: "Senin", weeks: "semua minggu", target: "Lengan",
      cardio: ["Jalan-Jogging", 15, 20],
      exercises: [
        { name: "Row Meja Genggam Bawah", unit: "kali", from: [2, 5], to: [4, 10] },
        { name: "Push-up Diamond", unit: "kali", from: [2, 4], to: [4, 10] },
        { name: "Curl Tas Satu Lengan", unit: "kali per sisi", from: [2, 8], to: [3, 12] },
        { name: "Dip Kursi", unit: "kali", from: [2, 8], to: [3, 14] },
        { name: "Remas Handuk", unit: "detik", from: [2, 30], to: [3, 45] },
      ],
    },
    {
      day: "Selasa", weeks: "semua minggu", target: "Dada",
      exercises: [
        { name: "Push-up Menurun", unit: "kali", from: [2, 5], to: [4, 10] },
        { name: "Push-up", unit: "kali", from: [2, 8], to: [4, 15] },
        { name: "Push-up Lebar", unit: "kali", from: [2, 6], to: [3, 12] },
        { name: "Push-up Jeda", unit: "kali", from: [2, 5], to: [3, 8] },
        { name: "Tahan Push-up Bawah", unit: "detik", from: [2, 15], to: [3, 25] },
      ],
    },
    {
      day: "Rabu", weeks: "semua minggu", target: "Kaki",
      exercises: [
        { name: "Bulgarian Split Squat", unit: "kali per sisi", from: [2, 6], to: [4, 12] },
        { name: "Cossack Squat", unit: "kali per sisi", from: [2, 5], to: [4, 8] },
        { name: "Geser Hamstring", unit: "kali", from: [2, 5], to: [3, 10] },
        { name: "Squat Lompat", unit: "kali", from: [2, 6], to: [3, 10] },
        { name: "Calf Raise Satu Kaki", unit: "kali per sisi", from: [2, 12], to: [3, 20] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 1 dan 3", target: "Punggung, bahu, core",
      cardio: ["Kardio di Tempat", 12, 16],
      exercises: [
        { name: "Row Meja Kaki Lurus", unit: "kali", from: [2, 5], to: [4, 10] },
        { name: "Row Tas Satu Lengan", unit: "kali per sisi", from: [2, 12], to: [4, 17] },
        { name: "Geser Tarik Lantai", unit: "kali", from: [2, 5], to: [3, 10] },
        { name: "Pike Push-up Kaki Naik", unit: "kali", from: [2, 4], to: [3, 8] },
        { name: "Pike Push-up", unit: "kali", from: [2, 6], to: [3, 11] },
        { name: "Hollow Hold", unit: "detik", from: [2, 15], to: [3, 30] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 2 dan 4", target: "Punggung",
      cardio: ["Kardio di Tempat", 12, 16],
      exercises: [
        { name: "Row Meja Kaki Lurus", unit: "kali", from: [3, 5], to: [4, 10] },
        { name: "Row Tas Satu Lengan", unit: "kali per sisi", from: [3, 13], to: [4, 18] },
        { name: "Geser Tarik Lantai", unit: "kali", from: [3, 5], to: [3, 10] },
        { name: "Y-T-W", unit: "kali", from: [3, 6], to: [3, 10] },
        { name: "Tahan Superman", unit: "detik", from: [3, 25], to: [3, 40] },
      ],
    },
    {
      day: "Sabtu", weeks: "minggu 2 dan 4", target: "Bahu, core",
      cardio: ["Jalan-Jogging", 15, 20],
      exercises: [
        { name: "Pike Push-up Kaki Naik", unit: "kali", from: [3, 4], to: [4, 8] },
        { name: "Pike Push-up", unit: "kali", from: [3, 7], to: [4, 12] },
        { name: "Jalan Dinding", unit: "kali", from: [3, 2], to: [3, 4] },
        { name: "Hollow Hold", unit: "detik", from: [3, 15], to: [3, 30] },
        { name: "Angkat Kaki Baring", unit: "kali", from: [3, 10], to: [3, 15] },
        { name: "Mountain Climber", unit: "kali per sisi", from: [3, 11], to: [3, 20] },
      ],
    },
  ],
  [
    {
      day: "Senin", weeks: "semua minggu", target: "Lengan",
      cardio: ["Jogging Santai", 15, 20],
      exercises: [
        { name: "Row Meja Genggam Bawah", unit: "kali", from: [2, 8], to: [4, 14] },
        { name: "Push-up Diamond", unit: "kali", from: [2, 8], to: [4, 15] },
        { name: "Curl Tas Satu Lengan", unit: "kali per sisi", from: [2, 10], to: [3, 15] },
        { name: "Ekstensi Trisep Meja", unit: "kali", from: [2, 5], to: [3, 10] },
        { name: "Remas Handuk", unit: "detik", from: [2, 35], to: [3, 50] },
      ],
    },
    {
      day: "Selasa", weeks: "semua minggu", target: "Dada",
      exercises: [
        { name: "Push-up Archer", unit: "kali per sisi", from: [2, 3], to: [4, 8] },
        { name: "Push-up Menurun", unit: "kali", from: [2, 8], to: [4, 15] },
        { name: "Push-up Jeda", unit: "kali", from: [2, 6], to: [3, 10] },
        { name: "Push-up Lebar", unit: "kali", from: [2, 10], to: [3, 15] },
        { name: "Push-up", unit: "kali", from: [2, 12], to: [3, 20] },
      ],
    },
    {
      day: "Rabu", weeks: "semua minggu", target: "Kaki",
      exercises: [
        { name: "Squat Satu Kaki ke Kursi", unit: "kali per sisi", from: [2, 4], to: [4, 8] },
        { name: "Bulgarian Split Squat", unit: "kali per sisi", from: [2, 10], to: [4, 15] },
        { name: "Geser Hamstring", unit: "kali", from: [2, 8], to: [3, 12] },
        { name: "Squat Lompat", unit: "kali", from: [2, 8], to: [3, 12] },
        { name: "Calf Raise Satu Kaki", unit: "kali per sisi", from: [2, 15], to: [3, 25] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 1 dan 3", target: "Punggung, bahu, core",
      cardio: ["Kardio di Tempat", 15, 18],
      exercises: [
        { name: "Row Meja Kaki di Kursi", unit: "kali", from: [2, 5], to: [4, 10] },
        { name: "Geser Tarik Lantai", unit: "kali", from: [2, 8], to: [4, 12] },
        { name: "Row Meja Kaki Lurus", unit: "kali", from: [2, 8], to: [3, 12] },
        { name: "Tahan Handstand Dinding", unit: "detik", from: [2, 10], to: [3, 30] },
        { name: "Pike Push-up Kaki Naik", unit: "kali", from: [2, 6], to: [3, 12] },
        { name: "Hollow Hold", unit: "detik", from: [2, 25], to: [3, 45] },
      ],
    },
    {
      day: "Jumat", weeks: "minggu 2 dan 4", target: "Punggung",
      cardio: ["Kardio di Tempat", 15, 18],
      exercises: [
        { name: "Row Meja Kaki di Kursi", unit: "kali", from: [3, 5], to: [4, 10] },
        { name: "Geser Tarik Lantai", unit: "kali", from: [3, 8], to: [4, 12] },
        { name: "Row Meja Kaki Lurus", unit: "kali", from: [3, 8], to: [3, 12] },
        { name: "Y-T-W", unit: "kali", from: [3, 8], to: [3, 12] },
        { name: "Tahan Superman", unit: "detik", from: [3, 35], to: [3, 50] },
      ],
    },
    {
      day: "Sabtu", weeks: "minggu 2 dan 4", target: "Bahu, core",
      cardio: ["Jogging Santai", 15, 20],
      exercises: [
        { name: "Tahan Handstand Dinding", unit: "detik", from: [3, 10], to: [4, 30] },
        { name: "Pike Push-up Kaki Naik", unit: "kali", from: [3, 6], to: [4, 12] },
        { name: "Jalan Dinding", unit: "kali", from: [3, 3], to: [3, 5] },
        { name: "Hollow Hold", unit: "detik", from: [3, 25], to: [3, 45] },
        { name: "V-up", unit: "kali", from: [3, 6], to: [3, 12] },
        { name: "Plank Samping", unit: "detik per sisi", from: [3, 30], to: [3, 45] },
      ],
    },
  ],
];

export const HOW_TO: Record<string, { how: string; easier: string; harder: string }> = {
  "Curl Handuk Kaki": {
    how: "Duduk di kursi. Lilitkan handuk di bawah satu telapak kaki, pegang ujungnya dengan satu tangan. Tekuk siku menarik handuk ke bahu sambil kaki menahan. Naik 2 detik, turun 3 detik.",
    easier: "kaki menahan lebih ringan",
    harder: "kaki menahan lebih kuat",
  },
  "Curl Tas Ransel": {
    how: "Berdiri, pegang tas berisi buku atau botol air dengan dua tangan. Tekuk siku sampai tas dekat dada, siku menempel di badan, lalu turun pelan.",
    easier: "kurangi isi tas",
    harder: "tambah isi tas",
  },
  "Curl Tas Satu Lengan": {
    how: "Sama seperti Curl Tas Ransel, tapi pegang tali atas tas dengan satu tangan.",
    easier: "pakai dua tangan",
    harder: "tambah isi tas",
  },
  "Tahan Curl Tas": {
    how: "Pegang tas dengan siku ditekuk 90 derajat, lalu tahan diam. Punggung tetap tegak.",
    easier: "kurangi isi tas",
    harder: "tambah isi tas",
  },
  "Push-up Sempit Lutut": {
    how: "Push-up dengan lutut di lantai, tangan selebar bahu, siku dekat badan.",
    easier: "tangan di dinding",
    harder: "Push-up Diamond Lutut",
  },
  "Push-up Diamond Lutut": {
    how: "Lutut di lantai, tangan rapat di bawah dada, telunjuk dan jempol membentuk segitiga. Siku dekat badan.",
    easier: "Push-up Sempit Lutut",
    harder: "Push-up Diamond",
  },
  "Push-up Diamond": {
    how: "Posisi push-up penuh, tangan rapat membentuk segitiga di bawah dada. Badan lurus.",
    easier: "Push-up Diamond Lutut",
    harder: "turun 3 detik",
  },
  "Ekstensi Trisep Dinding": {
    how: "Berdiri menghadap dinding, telapak tangan di dinding setinggi wajah. Tekuk siku sampai lengan bawah dekat dinding, lalu dorong lurus. Hanya siku yang bergerak.",
    easier: "berdiri lebih dekat",
    harder: "berdiri lebih jauh",
  },
  "Ekstensi Trisep Meja": {
    how: "Seperti Ekstensi Trisep Dinding, tapi tangan di tepi meja kokoh yang menempel ke dinding. Badan lurus, kepala turun ke arah tangan, lalu dorong.",
    easier: "Ekstensi Trisep Dinding",
    harder: "mundurkan kaki",
  },
  "Dip Kursi": {
    how: "Kursi menempel ke dinding. Tangan di tepi kursi, pantat di depan kursi, lutut ditekuk. Turun sampai siku paling jauh 90 derajat, lalu dorong. Berhenti kalau bahu depan sakit.",
    easier: "turun setengah saja",
    harder: "luruskan kaki",
  },
  "Remas Handuk": {
    how: "Gulung handuk tebal, lalu remas sekuat mungkin dengan dua tangan dan tahan.",
    easier: "remas lebih ringan",
    harder: "handuk lebih tebal",
  },
  "Row Meja Genggam Bawah": {
    how: "Seperti Row Meja Lutut Tekuk, tapi telapak tangan menghadap ke wajah supaya bisep lebih bekerja.",
    easier: "kaki lebih tertekuk",
    harder: "luruskan kaki",
  },
  "Push-up Dinding": {
    how: "Tangan di dinding setinggi dada, badan lurus. Tekuk siku sampai dada dekat dinding, lalu dorong.",
    easier: "berdiri lebih dekat",
    harder: "berdiri lebih jauh",
  },
  "Push-up Miring": {
    how: "Tangan di tepi meja atau kursi kokoh yang menempel ke dinding. Badan lurus, turunkan dada ke tepi, lalu dorong.",
    easier: "pakai tempat lebih tinggi",
    harder: "pakai tempat lebih rendah",
  },
  "Push-up Lutut": {
    how: "Lutut di lantai, tangan sedikit lebih lebar dari bahu. Badan lurus dari kepala ke lutut.",
    easier: "Push-up Miring",
    harder: "Push-up",
  },
  "Push-up Negatif": {
    how: "Mulai dari posisi push-up atas. Turun pelan 3-5 detik sampai dada ke lantai, taruh lutut, lalu naik.",
    easier: "turun 2 detik",
    harder: "turun 6 detik",
  },
  "Push-up": {
    how: "Badan lurus, tangan sedikit lebih lebar dari bahu, siku serong 45 derajat. Turun sampai dada hampir menyentuh lantai.",
    easier: "Push-up Lutut",
    harder: "Push-up Jeda",
  },
  "Push-up Lebar": {
    how: "Push-up dengan tangan lebih lebar dari biasanya.",
    easier: "lutut di lantai",
    harder: "turun 3 detik",
  },
  "Push-up Jeda": {
    how: "Push-up biasa, tapi diam 2 detik di posisi bawah sebelum mendorong.",
    easier: "jeda 1 detik",
    harder: "jeda 3 detik",
  },
  "Push-up Menurun": {
    how: "Kaki di kursi yang menempel ke dinding, tangan di lantai. Badan tetap lurus.",
    easier: "Push-up biasa",
    harder: "kaki lebih tinggi",
  },
  "Push-up Archer": {
    how: "Tangan sangat lebar. Turun ke satu sisi sementara lengan lain lurus, lalu ganti sisi.",
    easier: "lutut di lantai",
    harder: "turun 3 detik",
  },
  "Tahan Push-up Bawah": {
    how: "Tahan posisi bawah push-up, dada sedikit di atas lantai.",
    easier: "lutut di lantai",
    harder: "tambah 5 detik",
  },
  "Plank Tangan Lurus": {
    how: "Tahan posisi atas push-up. Perut dan pantat kencang.",
    easier: "lutut di lantai",
    harder: "tambah 10 detik",
  },
  "Squat": {
    how: "Kaki selebar bahu. Duduk ke belakang sampai paha sejajar lantai, tumit tetap menempel, lalu berdiri.",
    easier: "duduk ke kursi",
    harder: "Squat Jeda",
  },
  "Squat Jeda": {
    how: "Squat biasa, tapi diam 2 detik di posisi bawah.",
    easier: "jeda 1 detik",
    harder: "pakai tas ransel",
  },
  "Squat Lompat": {
    how: "Squat setengah, lompat, lalu mendarat pelan dengan lutut ditekuk.",
    easier: "squat cepat tanpa lompat",
    harder: "lompat lebih tinggi",
  },
  "Squat Satu Kaki ke Kursi": {
    how: "Berdiri membelakangi kursi yang menempel ke dinding. Angkat satu kaki, duduk pelan ke kursi, lalu berdiri dengan satu kaki.",
    easier: "bantu dengan kaki lain",
    harder: "kursi lebih rendah",
  },
  "Lunge Mundur": {
    how: "Langkahkan satu kaki ke belakang, turunkan lutut sampai hampir menyentuh lantai, lalu kembali.",
    easier: "pegang dinding",
    harder: "pakai tas ransel",
  },
  "Split Squat": {
    how: "Satu kaki di depan, satu di belakang. Turun lurus ke bawah tanpa memindahkan kaki, lalu naik.",
    easier: "pegang dinding",
    harder: "pakai tas ransel",
  },
  "Bulgarian Split Squat": {
    how: "Punggung kaki belakang di kursi. Turun dengan kaki depan, lutut searah jari kaki.",
    easier: "Split Squat",
    harder: "pakai tas ransel",
  },
  "Cossack Squat": {
    how: "Kaki sangat lebar. Turun ke satu sisi, kaki lain tetap lurus, lalu ganti sisi.",
    easier: "turun setengah",
    harder: "turun lebih dalam",
  },
  "Glute Bridge": {
    how: "Baring, lutut ditekuk. Angkat pinggul sampai badan lurus, kencangkan pantat 1 detik, lalu turun.",
    easier: "angkat lebih rendah",
    harder: "Glute Bridge Satu Kaki",
  },
  "Glute Bridge Satu Kaki": {
    how: "Seperti Glute Bridge, tapi satu kaki diangkat.",
    easier: "Glute Bridge",
    harder: "tahan 2 detik di atas",
  },
  "Geser Hamstring": {
    how: "Baring di lantai licin, tumit di atas handuk. Angkat pinggul, geser tumit menjauh, lalu tarik kembali.",
    easier: "hanya geser menjauh",
    harder: "satu kaki",
  },
  "Calf Raise": {
    how: "Berdiri, angkat tumit setinggi mungkin, tahan 1 detik, turun pelan.",
    easier: "pegang dinding",
    harder: "Calf Raise Satu Kaki",
  },
  "Calf Raise Satu Kaki": {
    how: "Sama seperti Calf Raise, tapi satu kaki. Pegang dinding.",
    easier: "dua kaki",
    harder: "pakai tas ransel",
  },
  "Wall Sit": {
    how: "Punggung menempel dinding, lutut 90 derajat seperti duduk. Tahan.",
    easier: "duduk lebih tinggi",
    harder: "pakai tas ransel",
  },
  "Row Tas Ransel": {
    how: "Badan condong ke depan, punggung lurus. Tarik tas ke perut, rapatkan tulang belikat, lalu turun pelan.",
    easier: "kurangi isi tas",
    harder: "tambah isi tas",
  },
  "Row Tas Satu Lengan": {
    how: "Satu tangan bertumpu di kursi, tangan lain menarik tas ke pinggang.",
    easier: "kurangi isi tas",
    harder: "tambah isi tas",
  },
  "Row Meja Lutut Tekuk": {
    how: "Baring di bawah meja kokoh dan pegang tepinya. Lutut ditekuk. Tarik dada ke tepi meja, turun pelan. Cek dulu keamanan mejanya.",
    easier: "Row Tas Ransel",
    harder: "Row Meja Kaki Lurus",
  },
  "Row Meja Kaki Lurus": {
    how: "Sama, tapi kaki lurus dan hanya tumit yang menyentuh lantai.",
    easier: "Row Meja Lutut Tekuk",
    harder: "Row Meja Kaki di Kursi",
  },
  "Row Meja Kaki di Kursi": {
    how: "Sama, tapi tumit diletakkan di kursi.",
    easier: "Row Meja Kaki Lurus",
    harder: "tahan 2 detik di atas",
  },
  "Superman": {
    how: "Tengkurap. Angkat tangan, dada, dan kaki bersamaan, lalu turun pelan.",
    easier: "angkat dada saja",
    harder: "Tahan Superman",
  },
  "Tahan Superman": {
    how: "Tahan posisi atas Superman. Pandangan ke lantai.",
    easier: "tangan di samping badan",
    harder: "tambah 10 detik",
  },
  "Reverse Snow Angel": {
    how: "Tengkurap, dada sedikit terangkat. Gerakkan tangan lurus dari samping paha ke atas kepala, lalu kembali.",
    easier: "tangan sampai bahu saja",
    harder: "gerak lebih pelan",
  },
  "Y-T-W": {
    how: "Tengkurap. Angkat tangan membentuk huruf Y, lalu T, lalu W. Tiga huruf dihitung 1 kali.",
    easier: "kerjakan T dan W saja",
    harder: "tahan 2 detik per huruf",
  },
  "Bird Dog": {
    how: "Merangkak. Luruskan tangan kanan dan kaki kiri, tahan 2 detik, lalu ganti sisi.",
    easier: "kaki saja",
    harder: "tahan 4 detik",
  },
  "Geser Tarik Lantai": {
    how: "Tengkurap di lantai licin, handuk di bawah dada. Tangan di depan, tarik badan maju ke arah tangan, lalu dorong balik.",
    easier: "bantu dengan kaki",
    harder: "gerak lebih pelan",
  },
  "Pike Push-up di Kursi": {
    how: "Tangan di kursi yang menempel ke dinding, pinggul tinggi, badan seperti huruf V terbalik. Turunkan kepala ke arah kursi, lalu dorong.",
    easier: "turun setengah",
    harder: "Pike Push-up",
  },
  "Pike Push-up": {
    how: "Tangan dan kaki di lantai, pinggul tinggi. Turunkan kepala pelan ke lantai di depan tangan, lalu dorong.",
    easier: "Pike Push-up di Kursi",
    harder: "Pike Push-up Kaki Naik",
  },
  "Pike Push-up Kaki Naik": {
    how: "Pike Push-up dengan kaki di kursi yang menempel ke dinding.",
    easier: "Pike Push-up",
    harder: "turun 3 detik",
  },
  "Press Tas Ransel": {
    how: "Berdiri, dorong tas dari depan bahu ke atas kepala. Perut kencang, pinggang tidak melengkung.",
    easier: "kurangi isi tas",
    harder: "tambah isi tas",
  },
  "Tap Bahu": {
    how: "Posisi atas push-up. Sentuh bahu kiri dengan tangan kanan, lalu bergantian. Pinggul tidak goyang.",
    easier: "lutut di lantai",
    harder: "kaki lebih rapat",
  },
  "Jalan Dinding": {
    how: "Mulai dari posisi push-up, kaki di dinding. Kaki naik pelan sementara tangan mendekat ke dinding, lalu turun lagi.",
    easier: "naik setengah",
    harder: "dada lebih dekat dinding",
  },
  "Tahan Handstand Dinding": {
    how: "Naik dengan Jalan Dinding, lalu tahan dengan lengan lurus. Turun sebelum benar-benar lelah.",
    easier: "Jalan Dinding setengah",
    harder: "tambah 5 detik",
  },
  "Plank": {
    how: "Bertumpu di lengan bawah dan ujung kaki. Badan lurus, perut kencang.",
    easier: "lutut di lantai",
    harder: "tambah 10 detik",
  },
  "Plank Samping": {
    how: "Miring, bertumpu di satu lengan bawah. Pinggul terangkat, badan lurus.",
    easier: "lutut di lantai",
    harder: "angkat kaki atas",
  },
  "Dead Bug": {
    how: "Baring, tangan dan lutut ke atas. Turunkan tangan kanan dan kaki kiri, kembali, ganti sisi. Pinggang tetap menempel lantai.",
    easier: "kaki saja",
    harder: "gerak lebih pelan",
  },
  "Reverse Crunch": {
    how: "Baring, lutut ditekuk. Tarik lutut ke dada sampai pinggul sedikit terangkat, lalu turun pelan.",
    easier: "tanpa angkat pinggul",
    harder: "Angkat Kaki Baring",
  },
  "Angkat Kaki Baring": {
    how: "Baring, kaki lurus. Angkat kaki sampai tegak, turun pelan. Pinggang tetap menempel lantai.",
    easier: "tekuk lutut",
    harder: "turun 4 detik",
  },
  "Hollow Tekuk": {
    how: "Baring, angkat bahu, lutut ditekuk di atas pinggul. Pinggang menempel lantai. Tahan.",
    easier: "bahu tetap di lantai",
    harder: "Hollow Hold",
  },
  "Hollow Hold": {
    how: "Baring, angkat bahu dan kaki lurus sedikit dari lantai. Pinggang menempel lantai. Tahan.",
    easier: "Hollow Tekuk",
    harder: "kaki lebih rendah",
  },
  "Mountain Climber": {
    how: "Posisi atas push-up. Tarik lutut ke dada bergantian dengan cepat dan terkontrol.",
    easier: "gerak pelan",
    harder: "gerak lebih cepat",
  },
  "V-up": {
    how: "Baring lurus. Angkat tangan dan kaki bersamaan sampai bertemu di atas, lalu turun pelan.",
    easier: "tekuk lutut",
    harder: "turun 3 detik",
  },
  "Jalan Cepat": {
    how: "Jalan lebih cepat dari biasanya di luar rumah. Napas naik, tapi masih bisa ngobrol.",
    easier: "jalan biasa",
    harder: "pilih rute menanjak",
  },
  "Kardio di Tempat": {
    how: "Di dalam rumah: 30 detik bergerak, 30 detik jalan di tempat. Bergiliran: angkat lutut, langkah samping, tinju udara. Tidak perlu melompat.",
    easier: "20 detik gerak, 40 detik jalan di tempat",
    harder: "ganti langkah samping dengan jumping jack",
  },
  "Jalan-Jogging": {
    how: "1 menit jogging pelan, 2 menit jalan. Ulangi sampai waktunya habis.",
    easier: "jalan cepat saja",
    harder: "2 menit jogging, 1 menit jalan",
  },
  "Jogging Santai": {
    how: "Lari pelan dengan napas yang masih bisa dipakai ngobrol. Boleh diselingi jalan.",
    easier: "Jalan-Jogging",
    harder: "tambah 5 menit",
  },
};
