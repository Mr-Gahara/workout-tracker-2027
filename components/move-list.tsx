import { Figure } from "@/components/figure";
import { FIGURES } from "@/lib/figures";
import type { Move } from "@/lib/guide";

type Props = { title: string; duration: string; moves: Move[]; legend: string; children: React.ReactNode };

export function MoveList({ title, duration, moves, legend, children }: Props) {
  return (
    <details className="moves">
      <summary>{title} <span className="muted">{duration}, dengan gambar</span></summary>
      <p className="small muted">{legend}</p>
      <ol>
        {moves.map(({ name, dose, how }, i) => (
          <li key={name}>
            <Figure frames={FIGURES[name] ?? []} />
            <div>
              <strong>{i + 1}. {name}</strong>
              <p>{dose}</p>
              <p className="small muted">{how}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="small">{children}</p>
    </details>
  );
}
