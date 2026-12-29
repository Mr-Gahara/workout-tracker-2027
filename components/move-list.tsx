"use client";

import { Motion } from "@/components/figure";
import { useT } from "@/components/lang";
import { doseText } from "@/lib/i18n";
import type { Move } from "@/lib/guide";

type Props = { title: string; duration: string; moves: Move[]; legend: string; children: React.ReactNode };

export function MoveList({ title, duration, moves, legend, children }: Props) {
  const t = useT();
  return (
    <details className="moves">
      <summary>{title} <span className="muted">{t("{time}, dengan gambar", { time: duration })}</span></summary>
      <p className="small muted">{legend}</p>
      <ol>
        {moves.map(({ name, dose, how }, i) => (
          <li key={name}>
            <Motion name={name} />
            <div>
              <strong>{i + 1}. {t(name)}</strong>
              <p>{doseText(dose, t)}</p>
              <p className="small muted">{t(how)}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="small">{children}</p>
    </details>
  );
}
