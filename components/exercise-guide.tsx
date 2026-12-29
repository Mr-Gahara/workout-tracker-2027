import { Figure, Motion, Thumb } from "@/components/figure";
import { EXERCISE_FIGURES, WORK_LABEL } from "@/lib/exercise-figures";
import { HOW_TO } from "@/lib/exercises";

/** Gambar tiap posisi, otot yang bekerja, dan pilihan yang lebih mudah atau sulit. */
export function ExerciseGuide({ name, motion = true }: { name: string; /** Mode terpandu sudah menampilkan animasinya sendiri. */ motion?: boolean }) {
  const { frames, captions, work } = EXERCISE_FIGURES[name];
  const { how, easier, harder } = HOW_TO[name];
  return (
    <div className="guide">
      {motion && <Motion name={name} />}
      <Figure frames={frames} captions={captions} />
      <p className="small"><strong>Yang bekerja:</strong> {work.map((item) => WORK_LABEL[item]).join(", ")}</p>
      <details>
        <summary className="small">Penjelasan lengkap</summary>
        <div className="small guide">
          <p>{how}</p>
          <p><strong>Lebih mudah:</strong> {easier}</p>
          <p><strong>Lebih sulit:</strong> {harder}</p>
        </div>
      </details>
    </div>
  );
}

/** Gambar kecil di samping nama gerakan. */
export function ExerciseThumb({ name }: { name: string }) {
  const { frames } = EXERCISE_FIGURES[name];
  return <Thumb frame={frames[Math.min(1, frames.length - 1)]} />;
}

export const FigureLegend = () => (
  <p className="small muted">Oranye: otot yang bekerja. Hijau: arah gerak. Biru: alat yang dipakai.</p>
);
