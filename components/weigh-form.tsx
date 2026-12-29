import { saveWeight } from "@/app/actions";
import { SaveForm } from "@/components/save-form";

export function WeighForm({ date, kg }: { date: string; kg?: number }) {
  return (
    <SaveForm action={saveWeight.bind(null, date)} button="Simpan berat">
      <label className="field">
        Berat badan (kg)
        <input
          name="kg"
          inputMode="decimal"
          placeholder="contoh: 60,5"
          autoComplete="off"
          required
          defaultValue={kg === undefined ? "" : String(kg).replace(".", ",")}
        />
      </label>
    </SaveForm>
  );
}

export function WeighSteps() {
  return (
    <ol className="steps">
      <li>Timbang pagi setelah bangun dan buang air, sebelum makan, minum, atau latihan.</li>
      <li>Taruh timbangan di lantai keras dan rata, bukan di karpet. Pastikan angkanya 0 sebelum dinaiki.</li>
      <li>Lepas sepatu, kosongkan kantong, dan pakai baju tipis yang sama setiap kali.</li>
      <li>Berdiri tegak dan diam, berat terbagi rata di dua kaki, sampai angkanya berhenti.</li>
      <li>Turun, lalu timbang sekali lagi. Kalau angkanya beda jauh, pindahkan timbangan ke tempat yang lebih rata.</li>
      <li>Selalu pakai timbangan yang sama.</li>
    </ol>
  );
}
