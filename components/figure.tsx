import type { Frame, P } from "@/lib/pose";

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

/** Bentuk yang sama berarti gambarnya bisa bergerak mulus dari satu posisi ke posisi lain. */
const shape = ({ torso, near, far = [], bag, towel, top, head }: Frame) =>
  JSON.stringify([torso.length, near.map((part) => part.length), far.map((part) => part.length), !!bag, !!towel, !!top, !!head]);

/** Posisi yang bisa dianimasikan, dimulai dari posisi pertama. */
export function motionFrames(frames: Frame[]): Frame[] {
  const same = frames.filter((frame) => shape(frame) === shape(frames[0]));
  return same.length > 1 ? same : [];
}

type Props = { frame: Frame; step?: number; tall?: boolean; motion?: Frame[] };

export function Drawing({ frame, step, tall, motion }: Props) {
  // Dari posisi 1 ke posisi terakhir, lalu kembali ke 1, dengan jeda di tiap posisi.
  const poses = motion && [...motion, motion[0]];
  const animate = (attribute: string, value: (item: Frame) => string | number) => {
    if (!poses) return null;
    const parts = poses.length - 1;
    const times = poses.flatMap((_, i) => (i === parts ? [1] : [i / parts, (i + 0.35) / parts]));
    return (
      <animate
        attributeName={attribute}
        dur={`${parts * 1.4}s`}
        repeatCount="indefinite"
        calcMode="linear"
        keyTimes={times.map((time) => time.toFixed(3)).join(";")}
        values={poses.flatMap((item, i) => (i === parts ? [value(item)] : [value(item), value(item)])).join(";")}
      />
    );
  };
  const { wall, chair, table, bag, towel, head } = frame;
  const top = tall ? -14 : 4;
  return (
    <svg viewBox={frame.top ? "-5 -1 130 119" : tall ? "-9 -19 138 126" : "0 0 120 110"} aria-hidden="true">
      {!frame.top && <path className="fig-floor" d="M4 103H116" />}
      {wall && <path className="fig-floor" d={`M${wall + (wall > 60 ? 2 : -2)} ${top}V103`} />}
      {chair && <path className="fig-prop" d={`M${chair[0]} ${chair[2]}H${chair[1]}M${chair[0] + 2} ${chair[2]}V102M${chair[1] - 2} ${chair[2]}V102`} />}
      {table && <path className="fig-prop" d={`M${table[0]} ${table[2]}H${table[1]}M${table[1] - 4} ${table[2]}V102`} />}
      <g className="fig-far">
        {frame.far?.map((part, i) => <polyline key={i} points={line(part)}>{animate("points", (item) => line(item.far![i]))}</polyline>)}
      </g>
      <g className="fig-near">
        {frame.torso.length > 0 && <path d={spine(frame.torso)}>{animate("d", (item) => spine(item.torso))}</path>}
        {frame.near.map((part, i) => <polyline key={i} points={line(part)}>{animate("points", (item) => line(item.near[i]))}</polyline>)}
      </g>
      {frame.stretch && <path className="fig-stretch" d={frame.stretch.length > 2 ? spine(frame.stretch) : `M${frame.stretch[0]}L${frame.stretch[1]}`} />}
      {frame.work?.map((part, i) => (
        <polyline className="fig-stretch" key={i} points={line(part)}>{animate("points", (item) => line(item.work![i] ?? part))}</polyline>
      ))}
      {bag && (
        <rect className="fig-bag" x={bag[0] - 7} y={bag[1] - 7} width="14" height="15" rx="4">
          {animate("x", (item) => item.bag![0] - 7)}
          {animate("y", (item) => item.bag![1] - 7)}
        </rect>
      )}
      {towel && <polyline className="fig-prop" points={line(towel)}>{animate("points", (item) => line(item.towel!))}</polyline>}
      {head && (
        <circle className="fig-head" cx={head[0]} cy={head[1]} r="8">
          {animate("cx", (item) => item.head![0])}
          {animate("cy", (item) => item.head![1])}
        </circle>
      )}
      {!motion && frame.arrows?.map((arrow, i) => (
        <g className="fig-arrow" key={i}>
          <path d={`M${arrow[0]}Q${arrow[1]} ${arrow[2]}`} />
          <polyline points={arrowHead(arrow)} />
        </g>
      ))}
      {step && <text className="fig-step" x={frame.top ? -1 : 4} y={tall ? -6 : 14}>{step}</text>}
    </svg>
  );
}

type FigureProps = { frames: Frame[]; captions?: string[]; tall?: boolean };

/** Dua gambar atau lebih berarti gerakan berurutan dari posisi 1. */
export function Figure({ frames, captions, tall }: FigureProps) {
  return (
    <ol className="figure">
      {frames.map((frame, i) => (
        <li key={i}>
          <Drawing frame={frame} tall={tall} step={frames.length > 1 ? i + 1 : undefined} />
          {captions && <p className="small">{captions[i]}</p>}
        </li>
      ))}
    </ol>
  );
}
