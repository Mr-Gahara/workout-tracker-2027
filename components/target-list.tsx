"use client";

import { useT } from "@/components/lang";
import { decimal, round2 } from "@/lib/i18n";
import { NUTRIENTS, type Target } from "@/lib/input";

type Props = { target: Target; /** Yang sudah masuk hari ini, kalau ada makan yang dicentang. */ total: number[] | null };

export function TargetList({ target, total }: Props) {
  const t = useT();
  const left = (i: number) => (total ? Math.max(0, round2(target[i] - total[i])) : 0);
  return (
    <>
      <dl className="figures targets">
        {NUTRIENTS.map(({ name, label, unit }, i) => (
          <div key={name}>
            <dt>{t(label)}</dt>
            <dd>{decimal(target[i], t)} <span>{t(unit)}</span></dd>
            {total && <dd className="in">{t("masuk {amount}", { amount: decimal(total[i], t) })}</dd>}
          </div>
        ))}
      </dl>
      {total && (
        <p>
          {left(0) <= 100 && left(1) <= 10
            ? t("Kalori dan protein hari ini sudah cukup.")
            : t("Masih kurang {kcal} kkal dan protein {protein} g.", { kcal: decimal(left(0), t), protein: decimal(left(1), t) })}{" "}
          <span className="small muted">{t("Serat dan air hanya dihitung dari isian manual.")}</span>
        </p>
      )}
    </>
  );
}
