import { equivalents } from "@/lib/food";
import type { Target } from "@/lib/input";

export function FoodGuide({ target }: { target: Target }) {
  return (
    <details>
      <summary>Target ini setara berapa nasi, ayam, telur, atau tempe?</summary>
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
    </details>
  );
}
