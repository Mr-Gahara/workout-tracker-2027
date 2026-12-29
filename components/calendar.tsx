"use client";

import { useState } from "react";
import { useT } from "@/components/lang";
import {
  END, ITEM_LABEL, MONTH_NAMES, START, addDays, dateRange, fullDate, planFor, weekday,
} from "@/lib/plan";
import { SLOTS, dietTarget, isFasting, mealNames, mealsEaten, type Diet, type Meals } from "@/lib/diet";
import type { Intake } from "@/lib/input";
import { dayStatus, type Checks, type DayStatus } from "@/lib/stats";

const STATUS_LABEL: Record<DayStatus, string> = {
  lengkap: "Lengkap",
  sebagian: "Sebagian",
  bolong: "Bolong",
  "hari-ini": "Hari ini",
  nanti: "Belum tiba",
};

const MONTHS = Object.entries(Object.groupBy(dateRange(START, END), (date) => date.slice(0, 7)));

type Props = { checks: Checks; notes: Record<string, string>; intake: Intake | null; diet: Diet; meals: Meals; today: string };

export function Calendar({ checks, notes, intake, diet, meals, today }: Props) {
  const t = useT();
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <>
      <ul className="legend">
        {(["lengkap", "sebagian", "bolong", "hari-ini"] as const).map((status) => (
          <li key={status}>
            <span className={`day ${status}`} aria-hidden="true">{status === "bolong" ? "1" : ""}</span>
            {t(STATUS_LABEL[status])}
          </li>
        ))}
      </ul>
      <div className="months">
        {MONTHS.map(([month, dates = []]) => (
          <section key={month}>
            <h3>{t(MONTH_NAMES[Number(month.slice(5)) - 1])} {month.slice(0, 4)}</h3>
            <div className="grid">
              {dates.map((date, i) => {
                const status = dayStatus(checks, date, today);
                return (
                  <button
                    key={date}
                    type="button"
                    className={`day ${status}`}
                    style={i === 0 ? { gridColumnStart: weekday(date) + 1 } : undefined}
                    aria-label={`${fullDate(date, t)}, ${t(STATUS_LABEL[status])}`}
                    aria-pressed={date === selected}
                    onClick={() => setSelected(date === selected ? null : date)}
                  >
                    {Number(date.slice(8))}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>
      {selected && (
        <Detail
          date={selected}
          status={dayStatus(checks, selected, today)}
          checked={checks[selected] ?? []}
          note={notes[selected]}
          intake={intake}
          diet={diet}
          eaten={meals[selected] ? mealsEaten(checks, meals, selected) : []}
          onMove={setSelected}
        />
      )}
    </>
  );
}

type DetailProps = {
  date: string;
  status: DayStatus;
  checked: string[];
  note?: string;
  intake: Intake | null;
  diet: Diet;
  eaten: number[];
  onMove: (date: string | null) => void;
};

function Detail({ date, status, checked, note, intake, diet, eaten, onMove }: DetailProps) {
  const t = useT();
  const plan = planFor(date)!;
  const target = intake && dietTarget(intake, diet, plan);
  return (
    <div className="detail" aria-live="polite">
      <div className="detail-head">
        <div>
          <strong>{fullDate(date, t)}</strong>
          <p className="small muted">{t(STATUS_LABEL[status])}{plan.rest && `, ${t("rest day")}`}</p>
        </div>
      </div>
      <ul>
        {plan.items.map((item) => (
          <li key={item}>
            {status !== "nanti" && (checked.includes(item) ? "✓ " : "– ")}
            {t(ITEM_LABEL[item])}
            {status !== "nanti" && <span className="muted"> {t(checked.includes(item) ? "sudah" : "belum")}</span>}
          </li>
        ))}
      </ul>
      {eaten.length > 0 && eaten.length < SLOTS.length && (
        <p className="small muted">
          {t("Makan yang terlewat: {names}", { names: SLOTS.filter((slot) => !eaten.includes(slot)).map((slot) => t(mealNames(isFasting(diet, date))[slot]).toLowerCase()).join(", ") })}
        </p>
      )}
      {target && (
        <p className="small muted">
          {t("Target {kcal} kkal, protein {protein} g, karbo {carbs} g, lemak {fat} g", { kcal: target[0], protein: target[1], carbs: target[2], fat: target[3] })}
        </p>
      )}
      {note && <p className="note">{note}</p>}
      <div className="pair">
        <button className="button plain" disabled={date === START} onClick={() => onMove(addDays(date, -1))}>{t("Sebelumnya")}</button>
        <button className="button plain" disabled={date === END} onClick={() => onMove(addDays(date, 1))}>{t("Berikutnya")}</button>
      </div>
      <button className="button plain" onClick={() => onMove(null)}>{t("Tutup")}</button>
    </div>
  );
}
