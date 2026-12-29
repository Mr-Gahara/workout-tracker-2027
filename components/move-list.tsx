import type { Move } from "@/lib/guide";

type Props = { title: string; duration: string; moves: Move[]; children: React.ReactNode };

export function MoveList({ title, duration, moves, children }: Props) {
  return (
    <details className="moves">
      <summary>{title} <span className="muted">{duration}</span></summary>
      <ol className="steps">
        {moves.map(({ name, dose, how }) => (
          <li key={name}>
            <strong>{name}</strong>, {dose}
            <p className="small muted">{how}</p>
          </li>
        ))}
      </ol>
      <p className="small">{children}</p>
    </details>
  );
}
