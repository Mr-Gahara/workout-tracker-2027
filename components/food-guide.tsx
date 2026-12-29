import { equivalents, sampleDay } from "@/lib/food";
import type { Target } from "@/lib/input";

export function FoodGuide({ target }: { target: Target }) {
  const day = sampleDay(target);
  return (
    <>
      <h3>Setara berapa makanan?</h3>
      <p className="muted">Ini jumlahnya kalau dipenuhi dari satu makanan saja. Pilih salah satu, bukan semuanya.</p>
      <ul className="foods">
        {equivalents(target).map(({ label, amount, equals, note }) => (
          <li key={label}>
            <p><strong>{label} {amount}</strong></p>
            <p>= {equals.join(", atau ")}</p>
            <p className="small muted">{note}</p>
          </li>
        ))}
      </ul>

      <h3>Contoh makan sehari</h3>
      <p className="muted">Gabungan ini mendekati target kalori, protein, karbo, dan lemak hari ini. Bagi jadi 4–5 kali makan.</p>
      <table className="menu">
        <tbody>
          {day.items.map(({ name, amount }) => (
            <tr key={name}><th scope="row">{name}</th><td>{amount}</td></tr>
          ))}
        </tbody>
      </table>
      <p className="small">
        Totalnya sekitar {Math.round(day.kcal / 10) * 10} kkal, protein {Math.round(day.protein)} g, karbo {Math.round(day.carbs)} g,
        dan lemak {Math.round(day.fat)} g. Seratnya masih kurang, jadi tambah sayur, buah, atau kacang hijau.
      </p>
      <p className="small muted">
        Tukar sesukamu: 1 potong ayam = 1 butir telur = ⅓ ekor kembung atau lele. 2 potong tempe = 2 potong tahu.
        Angkanya perkiraan dari tabel Pedoman Gizi Seimbang (Permenkes No. 41 Tahun 2014), kecuali serat dan ukuran piring.
        Meleset 100 kkal atau 10 g protein tidak masalah.
      </p>
    </>
  );
}
