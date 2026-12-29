"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import { useT } from "@/components/lang";
import type { Frame, P } from "@/lib/pose";
import { clipsFor, type Clip } from "@/lib/second-view";
import { timeline } from "@/lib/tween";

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

/** Ujung hidung di gambar samping. Arahnya mengikuti arah badan. */
function nose({ head, torso: [shoulder] }: Frame): P {
  const length = Math.hypot(head![0] - shoulder[0], head![1] - shoulder[1]) || 1;
  const [x, y] = [(head![0] - shoulder[0]) / length, (head![1] - shoulder[1]) / length];
  return [Math.round((head![0] - y * 9.5) * 10) / 10, Math.round((head![1] + x * 9.5) * 10) / 10];
}

type Box = { left: number; top: number; width: number; height: number };

/** Bingkai sedekat mungkin dengan orangnya, dengan bentuk yang sama untuk gambar yang berdampingan. */
function boxesFor(groups: Frame[][]): Box[] {
  const bounds = groups.map((frames) => {
    const points = frames.flatMap((frame) => [
      ...frame.near.flat(), ...(frame.far ?? []).flat(), ...(frame.arrows ?? []).flat(), ...(frame.towel ?? []),
      ...(frame.head ? [[frame.head[0] - 8, frame.head[1] - 8], [frame.head[0] + 8, frame.head[1]]] : []),
      ...(frame.bag ? [[frame.bag[0], frame.bag[1] - 5]] : []),
      ...(frame.chair ? [[frame.chair[0], 81], [frame.chair[1], 81]] : []),
      ...(frame.table ? [[frame.table[0], 77], [frame.table[1], 77]] : []),
    ]);
    const [xs, ys] = [points.map(([x]) => x), points.map(([, y]) => y)];
    const [left, right, top] = [Math.min(...xs) - 6, Math.max(...xs) + 6, Math.min(...ys) - 6];
    const bottom = frames[0].top ? Math.max(...ys) + 6 : 107;
    return { x: (left + right) / 2, bottom, wide: Math.max(74, right - left), high: bottom - top };
  });
  const ratio = Math.min(1, Math.max(0.55, ...bounds.map(({ wide, high }) => high / wide)));
  return bounds.map(({ x, bottom, wide, high }) => {
    const width = Math.max(wide, high / ratio);
    return { left: x - width / 2, top: bottom - width * ratio, width, height: width * ratio };
  });
}

type Props = { frame: Frame; box: Box; step?: number; clip?: Clip };

function Drawing({ frame, box, step, clip }: Props) {
  const motion = clip && timeline(clip.frames, clip.loop);
  const animate = (attribute: string, value: (item: Frame) => string | number) => {
    if (!motion) return null;
    const values = motion.frames.map(value);
    if (values.every((item) => item === values[0])) return null;
    return (
      <animate
        attributeName={attribute}
        dur={`${motion.seconds}s`}
        repeatCount="indefinite"
        calcMode="linear"
        keyTimes={motion.times.map((time) => Math.round(time * 1e4) / 1e4).join(";")}
        values={values.join(";")}
      />
    );
  };
  const { wall, board, chair, table, bag, towel, head, trunk, bottles } = frame;
  const { face = "samping" } = frame;
  const { left, top, width, height } = box;
  const face0 = head && (
    <>
      <circle className="fig-head" cx={head[0]} cy={head[1]} r="8">
        {animate("cx", (item) => item.head![0])}
        {animate("cy", (item) => item.head![1])}
      </circle>
      {face === "samping" && (
        <polyline className="fig-nose" points={line([head, nose(frame)])}>{animate("points", (item) => line([item.head!, nose(item)]))}</polyline>
      )}
      {face === "depan" && [-3, 3].map((x) => (
        <circle key={x} className="fig-eye" cx={head[0] + x} cy={head[1] - 1} r="1.3">
          {animate("cx", (item) => item.head![0] + x)}
          {animate("cy", (item) => item.head![1] - 1)}
        </circle>
      ))}
    </>
  );
  return (
    <svg viewBox={[left, top, width, height].map((value) => Math.round(value * 10) / 10).join(" ")} aria-hidden="true">
      {board && <rect className="fig-board" x={board[0]} y={top} width={board[1] - board[0]} height={103 - top} />}
      {frame.top && head && <rect className="fig-mat" x="33" y={top + 2} width="54" height={height - 4} rx="5" />}
      {!frame.top && <path className="fig-floor" d={`M${left + 2} 103H${left + width - 2}`} />}
      {wall && <path className="fig-floor" d={`M${wall + (wall > 60 ? 2 : -2)} ${top}V103`} />}
      {chair && <path className="fig-prop" d={`M${chair[0]} ${chair[2]}H${chair[1]}M${chair[0] + 2} ${chair[2]}V102M${chair[1] - 2} ${chair[2]}V102`} />}
      {table && <path className="fig-prop" d={`M${table[0]} ${table[2]}H${table[1]}M${table[1] - 4} ${table[2]}V102${board || trunk ? `M${table[0] + 4} ${table[2]}V102` : ""}`} />}
      {frame.headBehind && face0}
      <g className="fig-far">
        {frame.far?.map((part, i) => <polyline key={i} points={line(part)}>{animate("points", (item) => line(item.far![i]))}</polyline>)}
      </g>
      <g className="fig-near">
        {trunk
          ? <polygon className="fig-trunk" points={line(trunk)}>{animate("points", (item) => line(item.trunk!))}</polygon>
          : frame.torso.length > 0 && <path className="fig-torso" d={spine(frame.torso)}>{animate("d", (item) => spine(item.torso))}</path>}
        {frame.near.map((part, i) => (
          <Fragment key={i}>
            {trunk && part.length === 3 && (
              <polyline className="fig-halo" points={line(part.slice(1))}>{animate("points", (item) => line(item.near[i].slice(1)))}</polyline>
            )}
            <polyline points={line(part)}>{animate("points", (item) => line(item.near[i]))}</polyline>
          </Fragment>
        ))}
      </g>
      {frame.stretch && (
        <path className="fig-stretch" d={frame.stretch.length > 2 ? spine(frame.stretch) : `M${frame.stretch[0]}L${frame.stretch[1]}`}>
          {animate("d", ({ stretch }) => (stretch!.length > 2 ? spine(stretch!) : `M${stretch![0]}L${stretch![1]}`))}
        </path>
      )}
      {frame.work?.map((part, i) => (
        <polyline className="fig-stretch" key={i} points={line(part)}>{animate("points", (item) => line(item.work![i] ?? part))}</polyline>
      ))}
      {bag && (
        <rect className="fig-bag" x={bag[0] - 7} y={bag[1] - 7} width="14" height="15" rx="4">
          {animate("x", (item) => item.bag![0] - 7)}
          {animate("y", (item) => item.bag![1] - 7)}
        </rect>
      )}
      {bottles && frame.near.filter((part) => part.length === 3).map((_, i) => {
        const bottle = (item: Frame) => {
          const [x, y] = item.near.filter((part) => part.length === 3)[i][2];
          return line([[x, y - 3], [x, y + 8]]);
        };
        return <polyline key={i} className="fig-bottle" points={bottle(frame)}>{animate("points", bottle)}</polyline>;
      })}
      {towel && <polyline className="fig-prop" points={line(towel)}>{animate("points", (item) => line(item.towel!))}</polyline>}
      {!frame.headBehind && face0}
      {!clip && frame.arrows?.map((arrow, i) => (
        <g className="fig-arrow" key={i}>
          <path d={`M${arrow[0]}Q${arrow[1]} ${arrow[2]}`} />
          <polyline points={arrowHead(arrow)} />
        </g>
      ))}
      {step && <text className="fig-step" x={left + 3} y={top + 13}>{step}</text>}
    </svg>
  );
}

/** Gerakan yang sama dari dua sudut, bergerak bersamaan selama terlihat di layar. */
export function Motion({ name }: { name: string }) {
  const t = useT();
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: "100px" });
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);
  const clips = clipsFor(name);
  const boxes = boxesFor(clips.map(({ frames }) => frames));
  return (
    <div className="motion" ref={box}>
      {clips.map((clip, i) => (
        <figure key={clip.angle}>
          <Drawing frame={clip.frames[visible ? 0 : Math.min(1, clip.frames.length - 1)]} box={boxes[i]} clip={visible ? clip : undefined} />
          <figcaption className="small muted">{t(clip.angle)}</figcaption>
        </figure>
      ))}
    </div>
  );
}

type FigureProps = { frames: Frame[]; captions: string[] };

/** Gambar diam bernomor untuk setiap posisi. */
export function Figure({ frames, captions }: FigureProps) {
  // Ukuran orangnya sama di setiap posisi. Gambar dari atas punya bingkai sendiri.
  const groups = [frames.filter(({ top }) => !top), frames.filter(({ top }) => top)].filter((group) => group.length > 0);
  const boxes = boxesFor(groups);
  const boxOf = (frame: Frame) => boxes[groups.findIndex((group) => group.includes(frame))];
  return (
    <ol className="figure">
      {frames.map((frame, i) => (
        <li key={i}>
          <Drawing frame={frame} box={boxOf(frame)} step={frames.length > 1 ? i + 1 : undefined} />
          <p className="small">{captions[i]}</p>
        </li>
      ))}
    </ol>
  );
}

/** Gambar kecil di samping nama gerakan. */
export function Thumb({ frame }: { frame: Frame }) {
  const plain = { ...frame, arrows: undefined };
  return <span className="thumb"><Drawing frame={plain} box={boxesFor([[plain]])[0]} /></span>;
}
