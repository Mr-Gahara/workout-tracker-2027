"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/components/lang";
import { decimal, weightText } from "@/lib/i18n";
import { END, START, addDays, daysBetween, formatShort } from "@/lib/plan";

type Point = { date: string; kg: number };
type Props = { weights: (Point & { target: number | null })[]; estimate: Point[] | null; today: string };

const HEIGHT = 260;
const PAD = { top: 26, right: 16, bottom: 28, left: 40 };

function interpolate(points: Point[], date: string) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]];
    if (date >= a.date && date <= b.date) {
      return a.kg + ((b.kg - a.kg) * daysBetween(a.date, date)) / daysBetween(a.date, b.date);
    }
  }
  return null;
}

export function WeightChart({ weights, estimate, today }: Props) {
  const t = useT();
  const kg = (value: number) => decimal(value.toFixed(1), t);
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  // Tampilkan sampai 8 minggu ke depan supaya arah garis perkiraan terlihat.
  const ahead = addDays(today, 56);
  const end = ahead < END ? ahead : END;
  const from = weights[0].date < START ? weights[0].date : START;

  let line: Point[] = [];
  if (estimate) {
    line = estimate.filter((point) => point.date <= end);
    const last = interpolate(estimate, end);
    if (last !== null) line.push({ date: end, kg: last });
  }

  const values = [...weights, ...line].map((point) => point.kg);
  let low = Math.floor(Math.min(...values) - 0.5);
  let high = Math.ceil(Math.max(...values) + 0.5);
  const step = Math.max(1, Math.ceil((high - low) / 5));
  low = Math.floor(low / step) * step;
  high = Math.ceil(high / step) * step;
  const ticks = Array.from({ length: (high - low) / step + 1 }, (_, i) => low + i * step);

  const span = daysBetween(from, end);
  const x = (date: string) => PAD.left + (daysBetween(from, date) / span) * (width - PAD.left - PAD.right);
  const y = (value: number) => PAD.top + ((high - value) / (high - low)) * (HEIGHT - PAD.top - PAD.bottom);
  const path = (points: Point[]) => points.map((p, i) => `${i ? "L" : "M"}${x(p.date)},${y(p.kg)}`).join("");

  const last = weights[weights.length - 1];
  const picked = active === null ? null : weights[active];

  function pick(clientX: number) {
    const left = box.current!.getBoundingClientRect().left;
    const distance = weights.map((point) => Math.abs(x(point.date) - (clientX - left)));
    setActive(distance.indexOf(Math.min(...distance)));
  }

  return (
    <div>
      {line.length > 0 && (
        <ul className="legend">
          <li><svg width="24" height="8" aria-hidden="true"><path d="M0 4H24" stroke="var(--chart)" strokeWidth="2" /></svg>{t("Beratmu")}</li>
          <li><svg width="24" height="8" aria-hidden="true"><path d="M0 4H24" stroke="var(--ink-2)" strokeWidth="1.5" strokeDasharray="6 4" /></svg>{t("Perkiraan plan")}</li>
        </ul>
      )}
      <div className="chart" ref={box} style={{ minHeight: HEIGHT }}>
        {width > 0 && (
          <svg
            height={HEIGHT}
            role="img"
            aria-label={t("Grafik berat badan. Terakhir {kg} kg. Angka lengkap ada di tabel di bawah.", { kg: weightText(last.kg, t) })}
            tabIndex={0}
            onPointerMove={(event) => pick(event.clientX)}
            onPointerDown={(event) => pick(event.clientX)}
            onPointerLeave={() => setActive(null)}
            onFocus={() => setActive((current) => current ?? weights.length - 1)}
            onBlur={() => setActive(null)}
            onKeyDown={(event) => {
              const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
              if (move) setActive((i) => Math.min(weights.length - 1, Math.max(0, (i ?? weights.length - 1) + move)));
            }}
          >
            {ticks.map((tick) => (
              <g key={tick}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--grid)" />
                <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end">{tick}</text>
              </g>
            ))}
            <text x={PAD.left} y={14}>kg</text>
            <text x={PAD.left} y={HEIGHT - 6}>{formatShort(from, t)}</text>
            <text x={width - PAD.right} y={HEIGHT - 6} textAnchor="end">{formatShort(end, t)}</text>
            {picked && <line x1={x(picked.date)} x2={x(picked.date)} y1={PAD.top} y2={HEIGHT - PAD.bottom} stroke="var(--ink-2)" />}
            {line.length > 1 && <path d={path(line)} fill="none" stroke="var(--ink-2)" strokeWidth="1.5" strokeDasharray="6 4" />}
            <path d={path(weights)} fill="none" stroke="var(--chart)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
            {[last, ...(picked && picked !== last ? [picked] : [])].map((point) => (
              <circle key={point.date} cx={x(point.date)} cy={y(point.kg)} r="5" fill="var(--chart)" stroke="var(--page)" strokeWidth="2" />
            ))}
            {!picked && <text className="value" x={x(last.date) + 10} y={y(last.kg) - 10}>{weightText(last.kg, t)}</text>}
          </svg>
        )}
        {picked && (
          <div
            className="tip"
            style={x(picked.date) > width / 2 ? { right: width - x(picked.date) + 10 } : { left: x(picked.date) + 10 }}
          >
            <strong>{weightText(picked.kg, t)} kg</strong>
            <span className="muted">
              {t("Minggu")}, {formatShort(picked.date, t)}
              {picked.target !== null && <><br />{t("Perkiraan {kg} kg", { kg: kg(picked.target) })}</>}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
