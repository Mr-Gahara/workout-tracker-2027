"use client";

import { saveTest } from "@/app/actions";
import { ExerciseGuide } from "@/components/exercise-guide";
import { useT } from "@/components/lang";
import { MoveList } from "@/components/move-list";
import { SaveForm } from "@/components/save-form";
import type { CycleTest } from "@/lib/db";
import { TEST_WARMUP } from "@/lib/guide";
import { TESTS } from "@/lib/review";

export function TestForm({ cycle, test, popup }: { cycle: number; test?: CycleTest; popup?: boolean }) {
  const t = useT();
  return (
    <SaveForm action={saveTest.bind(null, cycle)} button={t("Simpan hasil tes")}>
      {popup && <input type="hidden" name="popup" value="1" />}
      <div className="fields">
        {TESTS.map(({ name, label, unit }) => (
          <label className="field" key={name}>
            {t(label)} ({t(unit)})
            <input name={name} inputMode="numeric" pattern="[0-9]{1,4}" autoComplete="off" required defaultValue={test?.[name] ?? ""} />
          </label>
        ))}
      </div>
    </SaveForm>
  );
}

export function TestSteps() {
  const t = useT();
  return (
    <>
      <ol className="steps">
        <li>{t("Lakukan sesudah pemanasan dan sebelum latihan, satu kali untuk tiap gerakan.")}</li>
        <li>{t("Push-up lutut, push-up, dan squat: ulangi sebanyak mungkin tanpa berhenti. Selesai begitu gerakannya mulai tidak rapi.")}</li>
        <li>{t("Plank: tahan selama mungkin, selesai begitu pinggul turun. Hitung detiknya.")}</li>
        <li>{t("Istirahat 2–3 menit di antara gerakan.")}</li>
        <li>{t("Tulis angka terakhir yang masih rapi. Kalau belum sanggup push-up, isi 0.")}</li>
      </ol>
      <MoveList title={t("Pemanasan sebelum tes")} duration={t("{n} menit", { n: 5 })} moves={TEST_WARMUP} legend={t("Setiap gerakan terlihat dari dua sudut.")}>
        {t("Lakukan sebelum latihan, dengan gerakan pelan dan tanpa beban.")}
      </MoveList>
      <details>
        <summary>{t("Lihat gambar keempat gerakan tes")}</summary>
        {["Push-up Lutut", "Push-up", "Squat", "Plank"].map((name) => (
          <div key={name} className="guide test-move">
            <h4>{t(name)}</h4>
            <ExerciseGuide name={name} />
          </div>
        ))}
      </details>
    </>
  );
}
