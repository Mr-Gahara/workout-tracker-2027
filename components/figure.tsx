import { FIGURES, type Frame } from "@/lib/figures";

type P = [number, number];
const line = (points: P[]) => points.map((point) => point.join()).join(" ");
/** Tiga titik menjadi lengkungan yang melewati titik tengahnya. */
const spine = ([a, b, c]: P[]) =>
  c ? `M${a}Q${[2 * b[0] - (a[0] + c[0]) / 2, 2 * b[1] - (a[1] + c[1]) / 2]} ${c}` : `M${a}L${b}`;

function arrowHead([, control, end]: [P, P, P]) {
  const angle = Math.atan2(end[1] - control[1], end[0] - control[0]);
  const corner = (turn: number): P => [
    Math.round((end[0] - 7 * Math.cos(angle + turn)) * 10) / 10,
    Math.round((end[1] - 7 * Math.sin(angle + turn)) * 10) / 10,
  ];
  return line([corner(0.55), end, corner(-0.55)]);
}

function Drawing({ frame, step }: { frame: Frame; step?: number }) {
  return (
    <svg viewBox="0 0 120 110" aria-hidden="true">
      <path className="fig-floor" d="M4 103H116" />
      {frame.wall && <path className="fig-floor" d={`M${frame.wall + (frame.wall > 60 ? 2 : -2)} 4V103`} />}
      <g className="fig-far">{frame.far?.map((part, i) => <polyline key={i} points={line(part)} />)}</g>
      <g className="fig-near">
        <path d={spine(frame.torso)} />
        {frame.near.map((part, i) => <polyline key={i} points={line(part)} />)}
      </g>
      {frame.stretch && <path className="fig-stretch" d={frame.stretch.length > 2 ? spine(frame.stretch) : `M${frame.stretch[0]}L${frame.stretch[1]}`} />}
      <circle className="fig-head" cx={frame.head[0]} cy={frame.head[1]} r="8" />
      {frame.arrows?.map((arrow, i) => (
        <g className="fig-arrow" key={i}>
          <path d={`M${arrow[0]}Q${arrow[1]} ${arrow[2]}`} />
          <polyline points={arrowHead(arrow)} />
        </g>
      ))}
      {step && <text className="fig-step" x="4" y="14">{step}</text>}
    </svg>
  );
}

/** Dua gambar berarti gerakan berulang dari posisi 1 ke posisi 2. */
export function Figure({ name }: { name: string }) {
  const frames = FIGURES[name] ?? [];
  return (
    <div className="figure">
      {frames.map((frame, i) => <Drawing key={i} frame={frame} step={frames.length > 1 ? i + 1 : undefined} />)}
    </div>
  );
}
