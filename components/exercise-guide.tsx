"use client";

import { Figure, Motion, Thumb } from "@/components/figure";
import { useT } from "@/components/lang";
import { EXERCISE_FIGURES, WORK_LABEL } from "@/lib/exercise-figures";
import { HOW_TO } from "@/lib/exercises";

/** Gambar tiap posisi, otot yang bekerja, dan pilihan yang lebih mudah atau sulit. */
export function ExerciseGuide({ name, motion = true }: { name: string; /** Mode terpandu sudah menampilkan animasinya sendiri. */ motion?: boolean }) {
  const t = useT();
  const { frames, captions, work } = EXERCISE_FIGURES[name];
  const { how, easier, harder } = HOW_TO[name];
  return (
    <div className="guide">
      {motion && <Motion name={name} />}
      <Figure frames={frames} captions={captions.map((text) => t(text))} />
      <p className="small"><strong>{t("Yang bekerja:")}</strong> {work.map((item) => t(WORK_LABEL[item])).join(", ")}</p>
      <details>
        <summary className="small">{t("Penjelasan lengkap")}</summary>
        <div className="small guide">
          <p>{t(how)}</p>
          <p><strong>{t("Lebih mudah:")}</strong> {t(easier)}</p>
          <p><strong>{t("Lebih sulit:")}</strong> {t(harder)}</p>
        </div>
      </details>
    </div>
  );
}

/** Satu baris gerakan dengan gambar kecil. Diketuk untuk melihat caranya. */
export function ExerciseRow({ name, title, detail }: { name: string; title: string; detail: string }) {
  const { frames } = EXERCISE_FIGURES[name];
  return (
    <details className="exercise">
      <summary>
        <Thumb frame={frames[Math.min(1, frames.length - 1)]} />
        <span>
          {title}
          <span className="small muted">{detail}</span>
        </span>
      </summary>
      <ExerciseGuide name={name} />
    </details>
  );
}

export function FigureLegend() {
  const t = useT();
  return <p className="small muted">{t("Oranye: otot yang bekerja. Hijau: arah gerak. Biru: alat yang dipakai.")}</p>;
}
